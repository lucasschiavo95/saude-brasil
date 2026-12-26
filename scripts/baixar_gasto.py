#!/usr/bin/env python3
"""Baixa a despesa liquidada em saúde (função 10) da DCA, Anexo I-E."""

import json
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

RAW = Path("/tmp/saude-raw")
API = "https://apidatalake.tesouro.gov.br/ords/siconfi/tt/dca"
ANOS_UF = list(range(2019, 2026))
ANOS_MUN = [2024, 2025]
UF_IDS = [11, 12, 13, 14, 15, 16, 17, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 35, 41, 42, 43, 50, 51, 52, 53]


def buscar(ente: int, ano: int) -> dict | None:
    url = f"{API}?an_exercicio={ano}&no_anexo=DCA-Anexo%20I-E&id_ente={ente}"
    ultimo = None
    for tentativa in range(5):
        try:
            with urllib.request.urlopen(url, timeout=60) as resp:
                dados = json.loads(resp.read().decode())
            items = dados.get("items") or []
            if not items:
                return None
            liquidada = None
            populacao = None
            for item in items:
                if item.get("conta") == "10 - Saúde" and item.get("coluna") == "Despesas Liquidadas":
                    liquidada = item.get("valor")
                    populacao = item.get("populacao")
                    break
            if liquidada is None:
                return {"ano": ano, "liquidada": None, "populacao": populacao, "sem_saude": True}
            return {"ano": ano, "liquidada": liquidada, "populacao": populacao}
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as erro:
            ultimo = erro
            time.sleep(1.5 * (tentativa + 1))
    raise RuntimeError(f"{ente} {ano}: {ultimo}")


def carregar(caminho: Path) -> dict:
    if caminho.exists():
        return json.loads(caminho.read_text())
    return {}


def main() -> None:
    municipios = json.loads((RAW / "municipios.json").read_text())
    ids_mun = [m["id"] for m in municipios]

    uf_path = RAW / "gasto_uf.json"
    mun_path = RAW / "gasto_mun.json"
    ufs = carregar(uf_path)
    muns = carregar(mun_path)

    pedidos_uf = [(uf, ano) for uf in UF_IDS for ano in ANOS_UF if str(ano) not in ufs.get(str(uf), {})]
    pedidos_mun = [(mid, ano) for ano in ANOS_MUN for mid in ids_mun if str(ano) not in muns.get(str(mid), {})]
    print(f"estados {len(pedidos_uf)} municipios {len(pedidos_mun)}", flush=True)

    def um(pedido):
        ente, ano = pedido
        try:
            return pedido, buscar(ente, ano), None
        except Exception as erro:  # noqa: BLE001
            return pedido, None, str(erro)

    feitos = 0
    with ThreadPoolExecutor(10) as pool:
        futuros = [pool.submit(um, p) for p in pedidos_uf + pedidos_mun]
        for fut in as_completed(futuros):
            (ente, ano), resultado, erro = fut.result()
            feitos += 1
            if erro:
                print(f"erro {ente} {ano}: {erro}", flush=True)
                continue
            destino = ufs if ente in UF_IDS else muns
            destino.setdefault(str(ente), {})[str(ano)] = resultado
            if feitos % 200 == 0:
                uf_path.write_text(json.dumps(ufs))
                mun_path.write_text(json.dumps(muns))
                print(f"{feitos}/{len(futuros)}", flush=True)

    uf_path.write_text(json.dumps(ufs))
    mun_path.write_text(json.dumps(muns))
    print(f"salvo ufs {sum(len(v) for v in ufs.values())} muns {sum(len(v) for v in muns.values())}", flush=True)


if __name__ == "__main__":
    main()
