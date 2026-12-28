#!/usr/bin/env python3
"""Conta de novo, nos arquivos oficiais, os totais de dengue, chikungunya, zika e de causas de óbito."""

from __future__ import annotations

import csv
import json
import zipfile
from pathlib import Path

RAW = Path("/tmp/saude-raw")
SAIDA = Path(__file__).resolve().parent.parent / "src" / "data" / "totais-doencas.json"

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


def linhas(caminho: Path, delimitador: str):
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


def circulatorio(causa: str) -> bool:
    causa = (causa or "").strip().upper()
    return len(causa) >= 1 and causa[0] == "I"


def main() -> None:
    brasil = {
        "obitos_2024": 0,
        "obitos_2025": 0,
        "circulatorio_2025": 0,
        "dengue_provaveis_2024": 0,
        "dengue_provaveis_2025": 0,
        "dengue_confirmados_2024": 0,
        "dengue_confirmados_2025": 0,
        "dengue_obitos_2025": 0,
        "chikungunya_provaveis_2024": 0,
        "chikungunya_provaveis_2025": 0,
        "chikungunya_confirmados_2025": 0,
        "chikungunya_obitos_2024": 0,
        "chikungunya_obitos_2025": 0,
        "zika_provaveis_2024": 0,
        "zika_provaveis_2025": 0,
        "zika_confirmados_2025": 0,
        "zika_obitos_2025": 0,
    }
    estados = {
        sigla: {
            "obitos_2025": 0,
            "dengue_provaveis_2025": 0,
            "dengue_confirmados_2025": 0,
            "chikungunya_provaveis_2025": 0,
            "zika_provaveis_2025": 0,
        }
        for sigla in UF.values()
    }

    for ano in (2024, 2025):
        for indice, linha in linhas(RAW / f"sim{ano}.zip", ";"):
            if campo(indice, linha, "TIPOBITO") != "2":
                continue
            brasil[f"obitos_{ano}"] += 1
            if ano == 2025 and circulatorio(campo(indice, linha, "CAUSABAS")):
                brasil["circulatorio_2025"] += 1
            codigo = campo(indice, linha, "CODMUNRES")[:2]
            if ano == 2025 and codigo in UF:
                estados[UF[codigo]]["obitos_2025"] += 1

    for ano in (2024, 2025):
        for indice, linha in linhas(RAW / f"dengue{ano}.zip", ","):
            if campo(indice, linha, "ID_AGRAVO") != "A90":
                continue
            classe = campo(indice, linha, "CLASSI_FIN")
            if classe == "5":
                continue
            brasil[f"dengue_provaveis_{ano}"] += 1
            codigo = campo(indice, linha, "ID_MN_RESI")[:2]
            uf = UF.get(codigo) or UF.get(campo(indice, linha, "SG_UF"))
            if ano == 2025 and uf:
                estados[uf]["dengue_provaveis_2025"] += 1
            if classe not in {"10", "11", "12"}:
                continue
            brasil[f"dengue_confirmados_{ano}"] += 1
            if ano == 2025 and uf:
                estados[uf]["dengue_confirmados_2025"] += 1
            criterio = campo(indice, linha, "CRITERIO")
            evolucao = campo(indice, linha, "EVOLUCAO")
            if ano == 2025 and criterio in {"1", "2"} and evolucao == "2":
                brasil["dengue_obitos_2025"] += 1

    for ano in (2024, 2025):
        for indice, linha in linhas(RAW / f"chik{ano}.zip", ","):
            if campo(indice, linha, "ID_AGRAVO") not in {"A92.0", "A920"}:
                continue
            classe = campo(indice, linha, "CLASSI_FIN")
            if classe == "5":
                continue
            brasil[f"chikungunya_provaveis_{ano}"] += 1
            codigo = campo(indice, linha, "ID_MN_RESI")[:2]
            uf = UF.get(codigo) or UF.get(campo(indice, linha, "SG_UF"))
            if ano == 2025 and uf:
                estados[uf]["chikungunya_provaveis_2025"] += 1
            if classe != "13":
                continue
            if ano == 2025:
                brasil["chikungunya_confirmados_2025"] += 1
            criterio = campo(indice, linha, "CRITERIO")
            evolucao = campo(indice, linha, "EVOLUCAO")
            if criterio in {"1", "2"} and evolucao == "2":
                brasil[f"chikungunya_obitos_{ano}"] += 1

    for ano in (2024, 2025):
        for indice, linha in linhas(RAW / f"zika{ano}.zip", ","):
            classe = campo(indice, linha, "CLASSI_FIN")
            if classe == "2":
                continue
            brasil[f"zika_provaveis_{ano}"] += 1
            codigo = campo(indice, linha, "ID_MN_RESI")[:2]
            uf = UF.get(codigo) or UF.get(campo(indice, linha, "SG_UF"))
            if ano == 2025 and uf:
                estados[uf]["zika_provaveis_2025"] += 1
            if classe != "1":
                continue
            if ano == 2025:
                brasil["zika_confirmados_2025"] += 1
            criterio = campo(indice, linha, "CRITERIO")
            evolucao = campo(indice, linha, "EVOLUCAO")
            if ano == 2025 and criterio in {"1", "2"} and evolucao == "2":
                brasil["zika_obitos_2025"] += 1

    SAIDA.write_text(json.dumps({"brasil": brasil, "estados": estados}, ensure_ascii=False, indent=2) + "\n")
    print(brasil)


if __name__ == "__main__":
    main()
