#!/usr/bin/env python3
"""Prepara a exportação do Next.js para navegação estática no GitHub Pages."""

import os
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "out"
URL_ROOT = re.compile(r'(?:href|src)="(/[^\"]*)"')


def main() -> None:
    if not SAIDA.is_dir():
        raise SystemExit(f"a exportação do Next.js não foi encontrada: {SAIDA}")
    base_path = os.environ.get("PAGES_BASE_PATH", "").rstrip("/")
    if not base_path.startswith("/"):
        raise SystemExit("PAGES_BASE_PATH precisa começar com '/'")

    payloads = list(SAIDA.rglob("*.txt"))
    for payload in payloads:
        payload.unlink()

    (SAIDA / ".nojekyll").touch()
    prefixo = f"{base_path}/"
    links_invalidos = []
    for html in SAIDA.rglob("*.html"):
        conteudo = html.read_text(encoding="utf-8", errors="replace")
        for url in URL_ROOT.findall(conteudo):
            if url.startswith("//") or url.startswith(prefixo) or url == base_path:
                continue
            links_invalidos.append((html.relative_to(SAIDA), url))
            if len(links_invalidos) == 10:
                break
        if len(links_invalidos) == 10:
            break
    if links_invalidos:
        exemplos = ", ".join(f"{arquivo}: {url}" for arquivo, url in links_invalidos)
        raise SystemExit(f"links sem o prefixo {base_path}: {exemplos}")

    tamanho = sum(caminho.stat().st_size for caminho in SAIDA.rglob("*") if caminho.is_file())
    if tamanho > 1024**3:
        raise SystemExit(f"site exportado acima do limite do GitHub Pages: {tamanho:,} bytes")
    print(f"Pages: {len(payloads)} payloads de navegação removidos; site exportado com {tamanho:,} bytes")


if __name__ == "__main__":
    main()
