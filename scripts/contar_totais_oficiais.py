#!/usr/bin/env python3
"""Conta de novo, nos arquivos do SIM e do Sinasc, os nascimentos e os óbitos infantis de cada estado."""

from __future__ import annotations

import csv
import json
import zipfile
from collections import defaultdict
from pathlib import Path

RAW = Path("/tmp/saude-raw")
SAIDA = Path(__file__).resolve().parent.parent / "src" / "data" / "totais-oficiais.json"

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


def linhas(caminho: Path):
    with zipfile.ZipFile(caminho) as arquivo:
        nome = arquivo.namelist()[0]
        with arquivo.open(nome) as bruto:
            texto = (linha.decode("latin-1") for linha in bruto)
            yield from csv.DictReader(texto, delimiter=";")


def infantil(idade: str) -> bool:
    idade = (idade or "").strip()
    if len(idade) != 3 or not idade.isdigit():
        return False
    return idade[0] in "0123" or idade == "400"


def contar_nascidos(ano: int) -> dict[str, int]:
    totais: dict[str, int] = defaultdict(int)
    for row in linhas(RAW / f"sinasc{ano}.zip"):
        codigo = (row.get("CODMUNRES") or "").strip()[:2]
        if codigo in UF:
            totais[UF[codigo]] += 1
    return totais


def contar_obitos(ano: int) -> dict[str, int]:
    totais: dict[str, int] = defaultdict(int)
    for row in linhas(RAW / f"sim{ano}.zip"):
        if (row.get("TIPOBITO") or "").strip() != "2":
            continue
        if not infantil(row.get("IDADE") or ""):
            continue
        codigo = (row.get("CODMUNRES") or "").strip()[:2]
        if codigo in UF:
            totais[UF[codigo]] += 1
    return totais


def main() -> None:
    estados = {sigla: {} for sigla in UF.values()}
    for ano in (2024, 2025):
        nascidos = contar_nascidos(ano)
        obitos = contar_obitos(ano)
        for sigla in estados:
            estados[sigla][f"nascidos_{ano}"] = nascidos.get(sigla, 0)
            estados[sigla][f"obitos_infantis_{ano}"] = obitos.get(sigla, 0)
        print(
            f"{ano}: {sum(nascidos.values())} nascidos vivos, {sum(obitos.values())} óbitos infantis",
            flush=True,
        )

    documento = {
        "fonte": "SIM e Sinasc, Ministério da Saúde, arquivos de 2024 e 2025 atualizados em 18 de dezembro de 2026",
        "regra": "Nascido vivo conta pelo município de residência da mãe. Óbito infantil conta óbito não fetal de menor de 1 ano, também pela residência.",
        "brasil": {
            f"{campo}_{ano}": sum(estado[f"{campo}_{ano}"] for estado in estados.values())
            for ano in (2024, 2025)
            for campo in ("nascidos", "obitos_infantis")
        },
        "estados": dict(sorted(estados.items())),
    }
    SAIDA.write_text(json.dumps(documento, ensure_ascii=False, indent=2) + "\n")
    print(f"gravado {SAIDA}", flush=True)


if __name__ == "__main__":
    main()
