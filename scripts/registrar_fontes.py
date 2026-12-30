#!/usr/bin/env python3
"""Registra a versão exata de cada arquivo de origem: tamanho, data na fonte e SHA-256.

Sem opção, lê a pasta preenchida por baixar.sh e grava docs/arquivos-de-origem.csv.
Com --conferir, pergunta a cada fonte se o arquivo mudou desde o registro, sem baixar nada.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

REGISTRO = Path(__file__).resolve().parent.parent / "docs" / "arquivos-de-origem.csv"
COLUNAS = ["arquivo", "bytes", "data_na_fonte", "sha256", "endereco"]


def sha256(caminho: Path) -> str:
    with caminho.open("rb") as arquivo:
        return hashlib.file_digest(arquivo, "sha256").hexdigest()


def data_utc(segundos: float) -> str:
    return datetime.fromtimestamp(segundos, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def registrar(pasta: Path) -> None:
    linhas = []
    for linha in sorted(set((pasta / "enderecos.tsv").read_text().splitlines())):
        nome, endereco = linha.split("\t")
        caminho = pasta / nome
        estado = caminho.stat()
        linhas.append([nome, estado.st_size, data_utc(estado.st_mtime), sha256(caminho), endereco])
    with REGISTRO.open("w", newline="") as saida:
        csv.writer(saida, lineterminator="\n").writerows([COLUNAS, *linhas])
    print(f"{len(linhas)} arquivos em {REGISTRO}")


def situacao(linha: dict[str, str]) -> str | None:
    pedido = urllib.request.Request(linha["endereco"], method="HEAD")
    try:
        with urllib.request.urlopen(pedido, timeout=30) as resposta:
            tamanho, data = resposta.headers["Content-Length"], resposta.headers["Last-Modified"]
    except OSError as erro:
        return f"{linha['arquivo']}: a fonte não respondeu ({erro})"
    na_fonte = data_utc(parsedate_to_datetime(data).timestamp())
    if (tamanho, na_fonte) == (linha["bytes"], linha["data_na_fonte"]):
        return None
    return f"{linha['arquivo']}: mudou na fonte em {na_fonte} ({linha['bytes']} → {tamanho} bytes)"


def conferir() -> int:
    with REGISTRO.open(newline="") as entrada:
        linhas = list(csv.DictReader(entrada))
    with ThreadPoolExecutor(12) as grupo:
        avisos = [aviso for aviso in grupo.map(situacao, linhas) if aviso]
    print("\n".join(avisos) if avisos else "Nenhum arquivo mudou.")
    print(f"{len(linhas) - len(avisos)} de {len(linhas)} iguais ao registro.")
    return 1 if avisos else 0


if __name__ == "__main__":
    opcoes = argparse.ArgumentParser(description=__doc__)
    opcoes.add_argument("pasta", nargs="?", default="/tmp/saude-raw", type=Path)
    opcoes.add_argument("--conferir", action="store_true", help="só compara com a fonte")
    escolha = opcoes.parse_args()
    raise SystemExit(conferir() if escolha.conferir else registrar(escolha.pasta))
