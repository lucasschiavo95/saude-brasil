#!/usr/bin/env python3
"""Conta de novo, nos arquivos do SIH, as internações do Brasil e de cada estado."""

from __future__ import annotations

import json
import tempfile
from multiprocessing import Pool
from pathlib import Path

from dbfread import DBF
from pyreaddbc import dbc2dbf

RAW = Path("/tmp/saude-raw/sih")
SAIDA = Path(__file__).resolve().parent.parent / "src" / "data" / "totais-internacoes.json"

UF = {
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


def contar_arquivo(caminho: str) -> dict:
    arquivo = Path(caminho)
    ano = "20" + arquivo.name[4:6]
    brasil = {"internacoes": 0, "obitos": 0}
    estados = {sigla: {"internacoes": 0, "obitos": 0} for sigla in UF.values()}
    with tempfile.TemporaryDirectory() as pasta:
        dbf = Path(pasta) / "aih.dbf"
        dbc2dbf(str(arquivo), str(dbf))
        for linha in DBF(str(dbf), encoding="latin-1"):
            if str(linha["IDENT"]).strip() == "5":
                continue
            brasil["internacoes"] += 1
            obito = str(linha["MORTE"]).strip() == "1"
            if obito:
                brasil["obitos"] += 1
            sigla = UF.get(str(linha["MUNIC_RES"]).strip()[:2])
            if not sigla:
                continue
            estados[sigla]["internacoes"] += 1
            if obito:
                estados[sigla]["obitos"] += 1
    return {"ano": ano, "brasil": brasil, "estados": estados}


def main() -> None:
    brasil = {"internacoes_2024": 0, "internacoes_2025": 0, "obitos_2024": 0, "obitos_2025": 0}
    estados = {
        sigla: {"internacoes_2024": 0, "internacoes_2025": 0, "obitos_2024": 0, "obitos_2025": 0}
        for sigla in UF.values()
    }
    arquivos = sorted(RAW.glob("RD*.dbc"))
    esperados = 27 * 12 * 2
    if len(arquivos) != esperados:
        raise SystemExit(f"esperava {esperados} arquivos do SIH, achei {len(arquivos)}")

    with Pool(processes=4) as pool:
        for parcial in pool.imap_unordered(contar_arquivo, [str(caminho) for caminho in arquivos], chunksize=1):
            ano = parcial["ano"]
            brasil[f"internacoes_{ano}"] += parcial["brasil"]["internacoes"]
            brasil[f"obitos_{ano}"] += parcial["brasil"]["obitos"]
            for sigla, lugar in parcial["estados"].items():
                estados[sigla][f"internacoes_{ano}"] += lugar["internacoes"]
                estados[sigla][f"obitos_{ano}"] += lugar["obitos"]

    SAIDA.write_text(
        json.dumps({"brasil": brasil, "estados": estados}, ensure_ascii=False, indent=2) + "\n"
    )
    print(f"internações 2025 {brasil['internacoes_2025']}, óbitos {brasil['obitos_2025']}")


if __name__ == "__main__":
    main()
