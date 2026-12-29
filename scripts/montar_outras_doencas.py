#!/usr/bin/env python3
"""Agrega notificações do SINAN por município de residência e ano."""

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
UF_POR_CODIGO = {
    "11": "RO", "12": "AC", "13": "AM", "14": "RR", "15": "PA", "16": "AP", "17": "TO",
    "21": "MA", "22": "PI", "23": "CE", "24": "RN", "25": "PB", "26": "PE", "27": "AL",
    "28": "SE", "29": "BA", "31": "MG", "32": "ES", "33": "RJ", "35": "SP", "41": "PR",
    "42": "SC", "43": "RS", "50": "MS", "51": "MT", "52": "GO", "53": "DF",
}

# Nestes estados a malária é notificada no Sivep-Malária, e não no Sinan. O pouco que
# aparece no Sinan não descreve a doença ali, então o painel mostra "sem dado".
AMAZONIA_SIVEP = {"AC", "AM", "AP", "MA", "MT", "PA", "RO", "RR", "TO"}

# mes_final_2025: último mês completo do arquivo de 2025. Só entram as fichas até esse
# mês, e 2024 ganha a contagem do mesmo período para a comparação.
DOENCAS = [
    {"id": "tuberculose", "nome": "Tuberculose", "arquivo": "TUBE", "status_2024": "preliminar", "status_2025": "preliminar", "campo_obito": "SITUA_ENCE", "valor_obito": "3"},
    {"id": "hanseniase", "nome": "Hanseníase", "arquivo": "HANS", "status_2024": "preliminar", "status_2025": "preliminar", "campo_obito": "TPALTA_N", "valor_obito": "6", "obito_qualquer_causa": True},
    {"id": "malaria", "nome": "Malária", "arquivo": "MALA", "status_2024": "preliminar", "status_2025": "preliminar", "campo_confirmacao": "CLASSI_FIN", "valor_confirmacao": "1", "sem_amazonia": True},
    {"id": "meningite", "nome": "Meningite", "arquivo": "MENI", "status_2024": "preliminar", "status_2025": "preliminar", "campo_confirmacao": "CLASSI_FIN", "valor_confirmacao": "1", "campo_obito": "EVOLUCAO", "valor_obito": "2"},
    {"id": "coqueluche", "nome": "Coqueluche", "arquivo": "COQU", "status_2024": "preliminar", "status_2025": "preliminar", "campo_confirmacao": "CLASSI_FIN", "valor_confirmacao": "1", "campo_obito": "EVOLUCAO", "valor_obito": "2"},
    {"id": "sifilis_adquirida", "nome": "Sífilis adquirida", "arquivo": "SIFA", "mes_final_2025": 6, "status_2024": "preliminar", "status_2025": "preliminar", "campo_confirmacao": "CLASSI_FIN", "valor_confirmacao": "1", "campo_obito": "EVOLUCAO", "valor_obito": "2"},
    {"id": "sifilis_congenita", "nome": "Sífilis congênita", "arquivo": "SIFC", "mes_final_2025": 6, "status_2024": "preliminar", "status_2025": "preliminar", "campo_obito": "EVOLUCAO", "valor_obito": "2"},
    {"id": "sifilis_gestacional", "nome": "Sífilis em gestantes", "arquivo": "SIFG", "mes_final_2025": 6, "status_2024": "preliminar", "status_2025": "preliminar"},
    {"id": "leptospirose", "nome": "Leptospirose", "arquivo": "LEPT", "status_2024": "final", "status_2025": "preliminar", "campo_confirmacao": "CLASSI_FIN", "valor_confirmacao": "1", "campo_obito": "EVOLUCAO", "valor_obito": "2"},
]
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


def sem_dado(doenca: dict, uf: str | None) -> bool:
    return bool(doenca.get("sem_amazonia")) and uf in AMAZONIA_SIVEP


def vazio(doenca: dict) -> dict:
    return {
        "notificacoes_2024": 0,
        "notificacoes_2025": 0,
        "confirmados_2024": 0 if doenca.get("campo_confirmacao") else None,
        "confirmados_2025": 0 if doenca.get("campo_confirmacao") else None,
        "obitos_2024": 0 if doenca.get("campo_obito") else None,
        "obitos_2025": 0 if doenca.get("campo_obito") else None,
        **({"notificacoes_2024_periodo": 0} if doenca.get("mes_final_2025") else {}),
    }


def inicializar(lugar: dict, uf: str | None) -> None:
    lugar["sinan"] = {
        doenca["id"]: {campo: None for campo in vazio(doenca)} if sem_dado(doenca, uf) else vazio(doenca)
        for doenca in DOENCAS
    }


def somar(lugar: dict, doenca: dict, ano: int, registro: dict) -> None:
    indicadores = lugar["sinan"][doenca["id"]]
    indicadores[f"notificacoes_{ano}"] += 1
    mes_final = doenca.get("mes_final_2025")
    if ano == 2024 and mes_final and texto(registro.get("DT_NOTIFIC"))[:6] <= f"2024{mes_final:02d}":
        indicadores["notificacoes_2024_periodo"] += 1
    campo_confirmacao = doenca.get("campo_confirmacao")
    if campo_confirmacao and texto(registro.get(campo_confirmacao)) == doenca["valor_confirmacao"]:
        indicadores[f"confirmados_{ano}"] += 1
    campo_obito = doenca.get("campo_obito")
    if campo_obito and texto(registro.get(campo_obito)) == doenca["valor_obito"]:
        indicadores[f"obitos_{ano}"] += 1


def agregar_arquivo(caminho: Path, doenca: dict, ano: int, brasil: dict, estados: dict, municipios: dict, por_seis: dict) -> dict:
    totais = {
        "notificacoes": 0,
        "confirmados": 0 if doenca.get("campo_confirmacao") else None,
        "obitos": 0 if doenca.get("campo_obito") else None,
    }
    with tempfile.TemporaryDirectory() as pasta:
        dbf = Path(pasta) / "sinan.dbf"
        dbc2dbf(str(caminho), str(dbf))
        for registro in DBF(str(dbf), encoding="latin-1", raw=True):
            if texto(registro.get("NDUPLIC_N")) == "2":
                continue
            mes_final = doenca.get("mes_final_2025")
            if ano == 2025 and mes_final and texto(registro.get("DT_NOTIFIC"))[:6] > f"2025{mes_final:02d}":
                continue
            codigo = texto(registro.get("ID_MN_RESI"))
            codigo_uf = texto(registro.get("SG_UF"))
            uf = UF_POR_CODIGO.get(codigo[:2]) or UF_POR_CODIGO.get(codigo_uf[:2])
            if sem_dado(doenca, uf):
                continue
            totais["notificacoes"] += 1
            campo_confirmacao = doenca.get("campo_confirmacao")
            if campo_confirmacao and texto(registro.get(campo_confirmacao)) == doenca["valor_confirmacao"]:
                totais["confirmados"] += 1
            campo_obito = doenca.get("campo_obito")
            if campo_obito and texto(registro.get(campo_obito)) == doenca["valor_obito"]:
                totais["obitos"] += 1

            municipio = municipio_de(codigo, uf, por_seis)
            somar(brasil, doenca, ano, registro)
            if uf:
                somar(estados[uf], doenca, ano, registro)
            if municipio:
                somar(municipios[municipio], doenca, ano, registro)
    return totais


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("raw", nargs="?", default="/tmp/saude-raw", help="pasta com os arquivos DBC do SINAN")
    parser.add_argument("--extracao", help="data da extração dos arquivos; padrão: hoje")
    args = parser.parse_args()
    raw = Path(args.raw)

    dados = json.loads(SAIDA.read_text(encoding="utf-8"))
    municipios_ibge = json.loads((RAIZ / "src" / "data" / "municipios.json").read_text(encoding="utf-8"))
    por_seis = {item["id"][:6]: item["id"] for item in municipios_ibge}
    inicializar(dados["brasil"], None)
    for sigla, lugar in dados["estados"].items():
        inicializar(lugar, sigla)
    for codigo, lugar in dados["municipios"].items():
        inicializar(lugar, UF_POR_CODIGO[codigo[:2]])

    resultados = {}
    for doenca in DOENCAS:
        resultados[doenca["id"]] = {}
        for ano in (2024, 2025):
            caminho = raw / f"{doenca['arquivo']}BR{str(ano)[-2:]}.dbc"
            if not caminho.is_file() or caminho.stat().st_size == 0:
                raise SystemExit(f"falta o arquivo do SINAN: {caminho}")
            resultados[doenca["id"]][str(ano)] = agregar_arquivo(
                caminho, doenca, ano, dados["brasil"], dados["estados"], dados["municipios"], por_seis
            )

    dados["sinan_doencas"] = DOENCAS
    dados["sinan_extracao"] = args.extracao or data_em_portugues()
    SAIDA.write_text(json.dumps(dados, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(json.dumps(resultados, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
