#!/usr/bin/env python3
"""Monta as internações do SUS a partir dos arquivos reduzidos de AIH do SIH."""

from __future__ import annotations

import json
import tempfile
from multiprocessing import Pool
from pathlib import Path

from dbfread import DBF
from pyreaddbc import dbc2dbf

from territorio import municipio_de

RAW = Path("/tmp/saude-raw/sih")
RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "src" / "data" / "internacoes.json"

UF_POR_CODIGO = {
    "11": "RO",
    "12": "AC",
    "13": "AM",
    "14": "RR",
    "15": "PA",
    "16": "AP",
    "17": "TO",
    "21": "MA",
    "22": "PI",
    "23": "CE",
    "24": "RN",
    "25": "PB",
    "26": "PE",
    "27": "AL",
    "28": "SE",
    "29": "BA",
    "31": "MG",
    "32": "ES",
    "33": "RJ",
    "35": "SP",
    "41": "PR",
    "42": "SC",
    "43": "RS",
    "50": "MS",
    "51": "MT",
    "52": "GO",
    "53": "DF",
}

GRUPOS = [
    ("circulatorio", "Doenças do aparelho circulatório", "I00–I99"),
    ("neoplasias", "Câncer e outros tumores", "C00–D48"),
    ("respiratorio", "Doenças do aparelho respiratório", "J00–J99"),
    ("infecciosas", "Doenças infecciosas e parasitárias", "A00–B99"),
    ("endocrinas", "Doenças endócrinas, nutricionais e metabólicas", "E00–E90"),
    ("digestivo", "Doenças do aparelho digestivo", "K00–K93"),
    ("gravidez", "Gravidez, parto e puerpério", "O00–O99"),
    ("lesoes", "Lesões e envenenamentos", "S00–T98"),
    ("mentais", "Transtornos mentais e comportamentais", "F00–F99"),
    ("demais", "Demais causas", "outros capítulos"),
]


def grupo_do_diagnostico(codigo: str) -> str:
    codigo = (codigo or "").strip().upper()
    if len(codigo) < 3 or not codigo[1:3].isdigit():
        return "demais"
    letra = codigo[0]
    numero = int(codigo[1:3])
    if letra in "AB":
        return "infecciosas"
    if letra == "C" or (letra == "D" and numero <= 48):
        return "neoplasias"
    if letra == "E":
        return "endocrinas"
    if letra == "F":
        return "mentais"
    if letra == "I":
        return "circulatorio"
    if letra == "J":
        return "respiratorio"
    if letra == "K":
        return "digestivo"
    if letra == "O":
        return "gravidez"
    if letra in "ST":
        return "lesoes"
    return "demais"


def vazio() -> dict:
    return {
        "internacoes_2024": 0,
        "internacoes_2025": 0,
        "obitos_2024": 0,
        "obitos_2025": 0,
        "dias_2024": 0,
        "dias_2025": 0,
        "valor_2024": 0.0,
        "valor_2025": 0.0,
        "grupos_2024": {grupo: 0 for grupo, _, _ in GRUPOS},
        "grupos_2025": {grupo: 0 for grupo, _, _ in GRUPOS},
    }


def somar(destino: dict, ano: str, internacao: bool, obito: bool, dias: int, valor: float, grupo: str | None) -> None:
    destino[f"dias_{ano}"] += dias
    destino[f"valor_{ano}"] += valor
    if internacao:
        destino[f"internacoes_{ano}"] += 1
        if grupo:
            destino[f"grupos_{ano}"][grupo] += 1
        if obito:
            destino[f"obitos_{ano}"] += 1


def fechar(lugar: dict) -> dict:
    lugar["valor_2024"] = round(lugar["valor_2024"], 2)
    lugar["valor_2025"] = round(lugar["valor_2025"], 2)
    return lugar


def arquivos() -> list[Path]:
    nomes = []
    for ano in ("24", "25"):
        for mes in range(1, 13):
            for uf in sorted(set(UF_POR_CODIGO.values())):
                nomes.append(RAW / f"RD{uf}{ano}{mes:02d}.dbc")
    faltando = [caminho.name for caminho in nomes if not caminho.is_file() or caminho.stat().st_size == 0]
    if faltando:
        raise SystemExit(f"faltam arquivos do SIH: {', '.join(faltando[:8])}")
    return nomes


def juntar(destino: dict, origem: dict) -> None:
    for chave, valor in origem.items():
        if chave.startswith("grupos_"):
            for grupo, quantidade in valor.items():
                destino[chave][grupo] += quantidade
        else:
            destino[chave] += valor


def contar_arquivo(caminho: str) -> dict:
    municipios = json.loads((RAIZ / "src" / "data" / "municipios.json").read_text())
    por_seis = {item["id"][:6]: item["id"] for item in municipios}
    arquivo = Path(caminho)
    ano = "20" + arquivo.name[4:6]
    brasil = vazio()
    estados: dict[str, dict] = {}
    cidades: dict[str, dict] = {}
    sem_municipio = 0
    so_estado = 0

    with tempfile.TemporaryDirectory() as pasta:
        dbf = Path(pasta) / "aih.dbf"
        dbc2dbf(str(arquivo), str(dbf))
        for linha in DBF(str(dbf), encoding="latin-1"):
            ident = str(linha["IDENT"]).strip()
            internacao = ident != "5"
            obito = str(linha["MORTE"]).strip() == "1"
            dias = int(linha["DIAS_PERM"] or 0)
            valor = float(linha["VAL_TOT"] or 0)
            grupo = grupo_do_diagnostico(str(linha["DIAG_PRINC"])) if internacao else None
            somar(brasil, ano, internacao, obito, dias, valor, grupo)

            residencia = str(linha["MUNIC_RES"]).strip()
            sigla = UF_POR_CODIGO.get(residencia[:2])
            municipio = municipio_de(residencia, sigla, por_seis)
            if municipio:
                cidades.setdefault(municipio, vazio())
                estados.setdefault(sigla, vazio())
                somar(cidades[municipio], ano, internacao, obito, dias, valor, grupo)
                somar(estados[sigla], ano, internacao, obito, dias, valor, grupo)
            elif sigla:
                estados.setdefault(sigla, vazio())
                somar(estados[sigla], ano, internacao, obito, dias, valor, grupo)
                if internacao:
                    so_estado += 1
            elif internacao:
                sem_municipio += 1

    return {
        "ano": ano,
        "brasil": brasil,
        "estados": estados,
        "municipios": cidades,
        "sem_municipio": sem_municipio,
        "so_estado": so_estado,
    }


def main() -> None:
    municipios = json.loads((RAIZ / "src" / "data" / "municipios.json").read_text())
    por_seis = {item["id"][:6]: item["id"] for item in municipios}
    if len(por_seis) != len(municipios):
        raise SystemExit("há código de município repetido nos seis primeiros dígitos")

    brasil = vazio()
    estados = {sigla: vazio() for sigla in UF_POR_CODIGO.values()}
    cidades = {item["id"]: vazio() for item in municipios}
    sem_municipio = {"2024": 0, "2025": 0}
    so_estado = {"2024": 0, "2025": 0}

    caminhos = [str(caminho) for caminho in arquivos()]
    with Pool(processes=4) as pool:
        for parcial in pool.imap_unordered(contar_arquivo, caminhos, chunksize=1):
            ano = parcial["ano"]
            juntar(brasil, parcial["brasil"])
            for sigla, lugar in parcial["estados"].items():
                juntar(estados[sigla], lugar)
            for codigo, lugar in parcial["municipios"].items():
                juntar(cidades[codigo], lugar)
            sem_municipio[ano] += parcial["sem_municipio"]
            so_estado[ano] += parcial["so_estado"]

    saida = {
        "fonte": "SIH/SUS, arquivos reduzidos de AIH, competência de processamento de 2024 e de 2025",
        "grupos": [{"id": grupo, "nome": nome, "cid": cid} for grupo, nome, cid in GRUPOS],
        "sem_municipio_2024": sem_municipio["2024"],
        "sem_municipio_2025": sem_municipio["2025"],
        "so_estado_2024": so_estado["2024"],
        "so_estado_2025": so_estado["2025"],
        "brasil": fechar(brasil),
        "estados": {sigla: fechar(lugar) for sigla, lugar in estados.items()},
        "municipios": {codigo: fechar(lugar) for codigo, lugar in cidades.items()},
    }
    SAIDA.write_text(json.dumps(saida, ensure_ascii=False, separators=(",", ":")))
    print(
        f"internações 2025 {brasil['internacoes_2025']}, óbitos {brasil['obitos_2025']}, "
        f"sem município {sem_municipio['2025']}"
    )


if __name__ == "__main__":
    main()
