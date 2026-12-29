#!/usr/bin/env python3
"""Agrega casos de HIV e aids por ano de diagnóstico e residência."""

from __future__ import annotations

import argparse
import json
import tempfile
from datetime import date
from pathlib import Path

from dbfread import DBF
from pyreaddbc import dbc2dbf

from territorio import municipio_de

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "src" / "data" / "doencas.json"
ANOS = (2023, 2024)
# Último mês completo do arquivo de 2024. "_periodo" conta, nos dois anos, só o que foi
# diagnosticado e notificado entre janeiro e esse mês, para a comparação valer.
MES_FINAL_2024 = 6
UF_POR_CODIGO = {
    "11": "RO", "12": "AC", "13": "AM", "14": "RR", "15": "PA", "16": "AP", "17": "TO",
    "21": "MA", "22": "PI", "23": "CE", "24": "RN", "25": "PB", "26": "PE", "27": "AL",
    "28": "SE", "29": "BA", "31": "MG", "32": "ES", "33": "RJ", "35": "SP", "41": "PR",
    "42": "SC", "43": "RS", "50": "MS", "51": "MT", "52": "GO", "53": "DF",
}
MESES = (
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
)


def data_em_portugues() -> str:
    hoje = date.today()
    return f"{hoje.day} de {MESES[hoje.month - 1]} de {hoje.year}"


def texto(valor: object) -> str:
    if valor is None:
        return ""
    if isinstance(valor, bytes):
        return valor.decode("latin-1", errors="replace").strip()
    return str(valor).strip()


def inicializar(lugar: dict) -> None:
    lugar["sinan_hiv_aids"] = {
        "hiv_2023": 0,
        "hiv_2024": 0,
        "hiv_2023_periodo": 0,
        "hiv_2024_periodo": 0,
        "aids_2023": 0,
        "aids_2024": 0,
        "aids_2023_periodo": 0,
        "aids_2024_periodo": 0,
    }


def agregar_arquivo(caminho: Path, tipo: str, ano_diagnostico: int, lugares: dict, por_seis: dict) -> int:
    total = 0
    with tempfile.TemporaryDirectory() as pasta:
        dbf = Path(pasta) / "sinan.dbf"
        dbc2dbf(str(caminho), str(dbf))
        for registro in DBF(str(dbf), encoding="latin-1", raw=True):
            if not texto(registro.get("DT_DIAG")).startswith(str(ano_diagnostico)):
                continue
            # A base nacional de aids também reúne casos identificados no SIM e
            # no Siscel/Siclom. Para a série SINAN, entram somente ORIGEM == 1.
            if tipo == "aids" and texto(registro.get("ORIGEM")) != "1":
                continue

            codigo = texto(registro.get("ID_MN_RESI"))
            uf = UF_POR_CODIGO.get(codigo[:2])
            chaves = [f"{tipo}_{ano_diagnostico}"]
            limite = f"{ano_diagnostico}{MES_FINAL_2024:02d}"
            if texto(registro.get("DT_DIAG"))[:6] <= limite and texto(registro.get("DT_NOTIFIC"))[:6] <= limite:
                chaves.append(f"{tipo}_{ano_diagnostico}_periodo")
            municipio = municipio_de(codigo, uf, por_seis)
            for chave in chaves:
                lugares["brasil"]["sinan_hiv_aids"][chave] += 1
                if uf:
                    lugares["estados"][uf]["sinan_hiv_aids"][chave] += 1
                if municipio:
                    lugares["municipios"][municipio]["sinan_hiv_aids"][chave] += 1
            total += 1
    return total


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("raw", nargs="?", default="/tmp/saude-raw", help="pasta com os arquivos DBC do SINAN")
    parser.add_argument("--extracao", help="data da extração dos arquivos; padrão: hoje")
    args = parser.parse_args()
    raw = Path(args.raw)

    dados = json.loads(SAIDA.read_text(encoding="utf-8"))
    municipios_ibge = json.loads((RAIZ / "src" / "data" / "municipios.json").read_text(encoding="utf-8"))
    por_seis = {item["id"][:6]: item["id"] for item in municipios_ibge}
    lugares = {
        "brasil": dados["brasil"],
        "estados": dados["estados"],
        "municipios": dados["municipios"],
    }
    for lugar in [lugares["brasil"], *lugares["estados"].values(), *lugares["municipios"].values()]:
        inicializar(lugar)

    resultados = {}
    for tipo, prefixos in (("hiv", ("HIVA", "HIVC")), ("aids", ("AIDA", "AIDC"))):
        resultados[tipo] = {}
        for ano in ANOS:
            resultados[tipo][str(ano)] = 0
            # As fichas podem ser incluídas depois do ano do diagnóstico. Ler os
            # arquivos 2023 e 2024 permite capturar notificações tardias de 2023.
            arquivos_de_notificacao = (2023, 2024) if ano == 2023 else (2024,)
            for prefixo in prefixos:
                for ano_arquivo in arquivos_de_notificacao:
                    caminho = raw / f"{prefixo}BR{str(ano_arquivo)[-2:]}.dbc"
                    if not caminho.is_file() or caminho.stat().st_size == 0:
                        raise SystemExit(f"falta o arquivo do SINAN: {caminho}")
                    resultados[tipo][str(ano)] += agregar_arquivo(
                        caminho, tipo, ano, lugares, por_seis
                    )

    dados["sinan_hiv_aids_metadados"] = {
        "extracao": args.extracao or data_em_portugues(),
        "status_2023": "preliminar",
        "status_2024": "preliminar",
        "mes_final_2024": MES_FINAL_2024,
        "descricao": (
            "Casos por ano de diagnóstico e município de residência. HIV soma as fichas adultas e infantis; "
            "aids considera apenas ORIGEM 1 (SINAN), excluindo registros provenientes do SIM e Siscel/Siclom."
        ),
    }
    SAIDA.write_text(json.dumps(dados, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(json.dumps(resultados, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
