#!/usr/bin/env python3
"""Acrescenta chikungunya e zika aos agregados de arboviroses do painel."""

from __future__ import annotations

import argparse
import io
import json
import zipfile
from pathlib import Path

from territorio import municipio_de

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


def registros_json_zip(caminho: Path):
    """Lê um array JSON em blocos, sem manter todos os registros na memória."""
    with zipfile.ZipFile(caminho) as arquivo:
        with arquivo.open(arquivo.namelist()[0]) as bruto:
            texto = io.TextIOWrapper(bruto, encoding="utf-8")
            decodificador = json.JSONDecoder()
            buffer = ""
            inicio = 0
            abriu_array = False

            while True:
                while inicio < len(buffer) and buffer[inicio] in " \t\r\n,":
                    inicio += 1
                if abriu_array and inicio < len(buffer) and buffer[inicio] == "]":
                    return

                if abriu_array and inicio < len(buffer):
                    try:
                        registro, fim = decodificador.raw_decode(buffer, inicio)
                    except json.JSONDecodeError:
                        pass
                    else:
                        yield registro
                        inicio = fim
                        continue

                if not abriu_array:
                    if inicio == len(buffer):
                        trecho = texto.read(1 << 20)
                        if not trecho:
                            raise ValueError(f"JSON vazio: {caminho}")
                        buffer += trecho
                        continue
                    if buffer[inicio] != "[":
                        raise ValueError(f"esperava uma lista JSON em {caminho}")
                    inicio += 1
                    abriu_array = True
                    continue

                trecho = texto.read(1 << 20)
                if not trecho:
                    raise ValueError(f"JSON incompleto: {caminho}")
                if inicio > 0:
                    buffer = buffer[inicio:] + trecho
                    inicio = 0
                else:
                    buffer += trecho


def somar(lugar: dict, doenca: str, ano: int, confirmada: bool, evolucao: str) -> None:
    lugar[f"{doenca}_provaveis_{ano}"] += 1
    if confirmada:
        lugar[f"{doenca}_confirmados_{ano}"] += 1
        if evolucao == "2":
            lugar[f"{doenca}_obitos_{ano}"] += 1


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("raw", nargs="?", default="/tmp/saude-raw", help="pasta com os ZIPs do SINAN")
    raw = Path(parser.parse_args().raw)

    dados = json.loads(SAIDA.read_text(encoding="utf-8"))
    municipios = json.loads((RAIZ / "src" / "data" / "municipios.json").read_text(encoding="utf-8"))
    por_seis = {item["id"][:6]: item["id"] for item in municipios}
    lugares = [dados["brasil"], *dados["estados"].values(), *dados["municipios"].values()]
    for lugar in lugares:
        for doenca in ("chikungunya", "zika"):
            for ano in (2024, 2025):
                lugar[f"{doenca}_provaveis_{ano}"] = 0
                lugar[f"{doenca}_confirmados_{ano}"] = 0
                lugar[f"{doenca}_obitos_{ano}"] = 0

    totais = {}
    for doenca, descartada, codigos_confirmados in (
        ("chikungunya", "5", {"13"}),
        ("zika", "2", {"1"}),
    ):
        totais[doenca] = {}
        for ano in (2024, 2025):
            caminho = raw / f"{doenca}{ano}.json.zip"
            linhas = 0
            descartadas = 0
            for registro in registros_json_zip(caminho):
                linhas += 1
                classe = str(registro.get("CLASSI_FIN", "")).strip()
                if classe == descartada:
                    descartadas += 1
                    continue

                confirmada = classe in codigos_confirmados
                evolucao = str(registro.get("EVOLUCAO", "")).strip()
                somar(dados["brasil"], doenca, ano, confirmada, evolucao)

                codigo = str(registro.get("ID_MN_RESI", "")).strip()
                uf = UF_POR_CODIGO.get(codigo[:2]) or UF_POR_CODIGO.get(str(registro.get("SG_UF", "")).strip()[:2])
                if uf:
                    somar(dados["estados"][uf], doenca, ano, confirmada, evolucao)
                municipio = municipio_de(codigo, uf, por_seis)
                if municipio:
                    somar(dados["municipios"][municipio], doenca, ano, confirmada, evolucao)

            totais[doenca][ano] = {
                "registros": linhas,
                "descartados": descartadas,
                "provaveis": dados["brasil"][f"{doenca}_provaveis_{ano}"],
                "confirmados": dados["brasil"][f"{doenca}_confirmados_{ano}"],
                "obitos": dados["brasil"][f"{doenca}_obitos_{ano}"],
            }

    dados["atualizacao_chikungunya"] = "26 de dezembro de 2026"
    dados["atualizacao_zika"] = "26 de dezembro de 2026"
    SAIDA.write_text(json.dumps(dados, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(json.dumps(totais, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
