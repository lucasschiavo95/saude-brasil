#!/usr/bin/env python3
"""Monta os números de dengue, chikungunya, zika e de causas de óbito a partir dos arquivos oficiais."""

from __future__ import annotations

import csv
import json
import zipfile
from pathlib import Path

RAW = Path("/tmp/saude-raw")
RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "src" / "data" / "doencas.json"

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
    ("neoplasias", "Neoplasias", "C00–D48"),
    ("respiratorio", "Doenças do aparelho respiratório", "J00–J99"),
    ("externas", "Causas externas", "V01–Y98"),
    ("endocrinas", "Doenças endócrinas, nutricionais e metabólicas", "E00–E90"),
    ("infecciosas", "Doenças infecciosas e parasitárias", "A00–B99"),
    ("digestivo", "Doenças do aparelho digestivo", "K00–K93"),
    ("mal_definidas", "Sintomas e causas mal definidas", "R00–R99"),
    ("demais", "Demais causas", "outros capítulos"),
]

CONFIRMADOS = {"10", "11", "12"}
GRAVES = {"11", "12"}
CRITERIOS = {"1", "2"}
CHIKUNGUNYA = {"A92.0", "A920"}


def grupo_da_causa(causa: str) -> str:
    causa = (causa or "").strip().upper()
    if len(causa) < 3 or not causa[1:3].isdigit():
        return "demais"
    letra = causa[0]
    numero = int(causa[1:3])
    if letra in "AB":
        return "infecciosas"
    if letra == "C" or (letra == "D" and numero <= 48):
        return "neoplasias"
    if letra == "E":
        return "endocrinas"
    if letra == "I":
        return "circulatorio"
    if letra == "J":
        return "respiratorio"
    if letra == "K":
        return "digestivo"
    if letra == "R":
        return "mal_definidas"
    if letra in "VWXY":
        return "externas"
    return "demais"


def linhas_zip(caminho: Path, delimitador: str):
    with zipfile.ZipFile(caminho) as arquivo:
        nome = arquivo.namelist()[0]
        with arquivo.open(nome) as bruto:
            texto = (linha.decode("latin-1") for linha in bruto)
            leitor = csv.reader(texto, delimiter=delimitador)
            cabecalho = next(leitor)
            indice = {nome: posicao for posicao, nome in enumerate(cabecalho)}
            for linha in leitor:
                yield indice, linha


def campo(indice: dict[str, int], linha: list[str], nome: str) -> str:
    posicao = indice.get(nome)
    if posicao is None or posicao >= len(linha):
        return ""
    return linha[posicao].strip()


def vazio_causas() -> dict[str, int]:
    return {chave: 0 for chave, _, _ in GRUPOS}


def vazio_lugar() -> dict:
    return {
        "obitos_2024": 0,
        "obitos_2025": 0,
        "causas_2024": vazio_causas(),
        "causas_2025": vazio_causas(),
        "dengue_provaveis_2024": 0,
        "dengue_provaveis_2025": 0,
        "dengue_confirmados_2024": 0,
        "dengue_confirmados_2025": 0,
        "dengue_alarme_ou_grave_2024": 0,
        "dengue_alarme_ou_grave_2025": 0,
        "dengue_obitos_2024": 0,
        "dengue_obitos_2025": 0,
        "chikungunya_provaveis_2024": 0,
        "chikungunya_provaveis_2025": 0,
        "chikungunya_confirmados_2024": 0,
        "chikungunya_confirmados_2025": 0,
        "chikungunya_obitos_2024": 0,
        "chikungunya_obitos_2025": 0,
        "zika_provaveis_2024": 0,
        "zika_provaveis_2025": 0,
        "zika_confirmados_2024": 0,
        "zika_confirmados_2025": 0,
        "zika_obitos_2024": 0,
        "zika_obitos_2025": 0,
    }


def somar_causa(destino: dict, ano: int, grupo: str) -> None:
    destino[f"obitos_{ano}"] += 1
    destino[f"causas_{ano}"][grupo] += 1


def main() -> None:
    municipios = json.loads((RAIZ / "src" / "data" / "municipios.json").read_text())
    por_seis = {item["id"][:6]: item["id"] for item in municipios}
    brasil = vazio_lugar()
    estados = {sigla: vazio_lugar() for sigla in UF_POR_CODIGO.values()}
    cidades = {item["id"]: vazio_lugar() for item in municipios}
    descartados = {2024: 0, 2025: 0}

    for ano in (2024, 2025):
        for indice, linha in linhas_zip(RAW / f"sim{ano}.zip", ";"):
            if campo(indice, linha, "TIPOBITO") != "2":
                continue
            grupo = grupo_da_causa(campo(indice, linha, "CAUSABAS"))
            somar_causa(brasil, ano, grupo)
            codigo = campo(indice, linha, "CODMUNRES")
            uf = UF_POR_CODIGO.get(codigo[:2])
            if uf:
                somar_causa(estados[uf], ano, grupo)
            municipio = por_seis.get(codigo[:6])
            if municipio:
                somar_causa(cidades[municipio], ano, grupo)

    for ano in (2024, 2025):
        for indice, linha in linhas_zip(RAW / f"dengue{ano}.zip", ","):
            if campo(indice, linha, "ID_AGRAVO") != "A90":
                continue
            classe = campo(indice, linha, "CLASSI_FIN")
            if classe == "5":
                descartados[ano] += 1
                continue
            criterio = campo(indice, linha, "CRITERIO")
            evolucao = campo(indice, linha, "EVOLUCAO")
            confirmado = classe in CONFIRMADOS
            grave = classe in GRAVES and criterio in CRITERIOS
            obito = confirmado and criterio in CRITERIOS and evolucao == "2"

            def somar(destino: dict) -> None:
                destino[f"dengue_provaveis_{ano}"] += 1
                if confirmado:
                    destino[f"dengue_confirmados_{ano}"] += 1
                if grave:
                    destino[f"dengue_alarme_ou_grave_{ano}"] += 1
                if obito:
                    destino[f"dengue_obitos_{ano}"] += 1

            somar(brasil)
            codigo = campo(indice, linha, "ID_MN_RESI")
            uf = UF_POR_CODIGO.get(codigo[:2]) or UF_POR_CODIGO.get(campo(indice, linha, "SG_UF"))
            if uf:
                somar(estados[uf])
            municipio = por_seis.get(codigo[:6])
            if municipio:
                somar(cidades[municipio])

    descartados_chikungunya = {2024: 0, 2025: 0}
    descartados_zika = {2024: 0, 2025: 0}

    for ano in (2024, 2025):
        for indice, linha in linhas_zip(RAW / f"chik{ano}.zip", ","):
            if campo(indice, linha, "ID_AGRAVO") not in CHIKUNGUNYA:
                continue
            classe = campo(indice, linha, "CLASSI_FIN")
            if classe == "5":
                descartados_chikungunya[ano] += 1
                continue
            criterio = campo(indice, linha, "CRITERIO")
            evolucao = campo(indice, linha, "EVOLUCAO")
            confirmado = classe == "13"
            obito = confirmado and criterio in CRITERIOS and evolucao == "2"

            def somar_chikungunya(destino: dict) -> None:
                destino[f"chikungunya_provaveis_{ano}"] += 1
                if confirmado:
                    destino[f"chikungunya_confirmados_{ano}"] += 1
                if obito:
                    destino[f"chikungunya_obitos_{ano}"] += 1

            somar_chikungunya(brasil)
            codigo = campo(indice, linha, "ID_MN_RESI")
            uf = UF_POR_CODIGO.get(codigo[:2]) or UF_POR_CODIGO.get(campo(indice, linha, "SG_UF"))
            if uf:
                somar_chikungunya(estados[uf])
            municipio = por_seis.get(codigo[:6])
            if municipio:
                somar_chikungunya(cidades[municipio])

    for ano in (2024, 2025):
        for indice, linha in linhas_zip(RAW / f"zika{ano}.zip", ","):
            classe = campo(indice, linha, "CLASSI_FIN")
            if classe == "2":
                descartados_zika[ano] += 1
                continue
            criterio = campo(indice, linha, "CRITERIO")
            evolucao = campo(indice, linha, "EVOLUCAO")
            confirmado = classe == "1"
            obito = confirmado and criterio in CRITERIOS and evolucao == "2"

            def somar_zika(destino: dict) -> None:
                destino[f"zika_provaveis_{ano}"] += 1
                if confirmado:
                    destino[f"zika_confirmados_{ano}"] += 1
                if obito:
                    destino[f"zika_obitos_{ano}"] += 1

            somar_zika(brasil)
            codigo = campo(indice, linha, "ID_MN_RESI")
            uf = UF_POR_CODIGO.get(codigo[:2]) or UF_POR_CODIGO.get(campo(indice, linha, "SG_UF"))
            if uf:
                somar_zika(estados[uf])
            municipio = por_seis.get(codigo[:6])
            if municipio:
                somar_zika(cidades[municipio])

    saida = {
        "atualizacao_dengue": "26 de dezembro de 2026",
        "atualizacao_arboviroses": "26 de dezembro de 2026",
        "descartados_2024": descartados[2024],
        "descartados_2025": descartados[2025],
        "descartados_chikungunya_2024": descartados_chikungunya[2024],
        "descartados_chikungunya_2025": descartados_chikungunya[2025],
        "descartados_zika_2024": descartados_zika[2024],
        "descartados_zika_2025": descartados_zika[2025],
        "grupos": [{"id": chave, "nome": nome, "cid": cid} for chave, nome, cid in GRUPOS],
        "brasil": brasil,
        "estados": estados,
        "municipios": cidades,
    }
    SAIDA.write_text(json.dumps(saida, ensure_ascii=False, separators=(",", ":")))
    print(
        "dengue 2025 prováveis",
        brasil["dengue_provaveis_2025"],
        "confirmados",
        brasil["dengue_confirmados_2025"],
        "óbitos",
        brasil["dengue_obitos_2025"],
        "chikungunya prováveis",
        brasil["chikungunya_provaveis_2025"],
        "óbitos",
        brasil["chikungunya_obitos_2025"],
        "zika prováveis",
        brasil["zika_provaveis_2025"],
        "óbitos SIM 2025",
        brasil["obitos_2025"],
        "descartados",
        descartados[2025],
    )


if __name__ == "__main__":
    main()
