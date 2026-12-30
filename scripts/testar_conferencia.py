#!/usr/bin/env python3
"""Estraga uma cópia da base, um erro por vez, e exige que testar_integridade.py perceba."""

from __future__ import annotations

import copy
import pickle
import sys
from multiprocessing import Pool

from testar_integridade import carregar, conferir


def cidade(bases: dict, codigo: str) -> dict:
    return next(m for m in bases["municipios"] if m["id"] == codigo)


def repetir(b): b["municipios"].append(copy.deepcopy(b["municipios"][0]))
def sumir(b): b["municipios"].pop()
def trocar_estado(b): cidade(b, "3509502")["uf"] = "RJ"
def esvaziar(b): cidade(b, "3509502")["nascidos_2025"] = None
def perder_gasto(b):
    for municipio in b["municipios"][:300]:
        municipio["gasto_2025"] = municipio["gasto_por_habitante_2025"] = None
def negativo(b): cidade(b, "3509502")["leitos_sus"] = -1
def taxa_velha(b): cidade(b, "3509502")["tmi_2025"] += 0.5
def populacao_velha(b): cidade(b, "3509502")["populacao"] -= 90000
def taxa_estado(b): b["painel"]["estados"][5]["leitos_sus_por_mil"] += 0.1
def municipio_maior(b): b["doencas"]["municipios"]["3509502"]["dengue_provaveis_2025"] += 900000
def brasil_menor(b): b["doencas"]["brasil"]["dengue_provaveis_2025"] -= 100
def brasilia(b): b["doencas"]["municipios"]["5300108"]["dengue_provaveis_2024"] -= 13585
def causas(b): b["doencas"]["estados"]["SP"]["causas_2025"]["circulatorio"] -= 1
def confirmados(b): b["doencas"]["municipios"]["3509502"]["sinan"]["tuberculose"]["confirmados_2025"] = 10**7
def meio_ano(b):
    sinan = b["doencas"]["brasil"]["sinan"]["tuberculose"]
    sinan["notificacoes_2025"] = sinan["notificacoes_2024"] // 2
def data_velha(b): b["doencas"]["atualizacao_dengue"] = "1 de março de 2026"
def data_futura(b): b["painel"]["gerado_em"] = "2999-01-01"
def equipes_em_dobro(b):
    for lugar in (*b["municipios"], *b["painel"]["estados"], b["painel"]["brasil"]):
        for campo in ("aps_esf", "aps_capacidade", "aps_cobertura"):
            if lugar.get(campo):
                lugar[campo] = round(lugar[campo] * 2, 2)
def equipes_em_dobro_num_estado(b):
    for municipio in b["municipios"]:
        if municipio["uf"] == "RR" and municipio["aps_esf"]:
            municipio["aps_esf"] *= 2
def ano_faltando(b): b["painel"]["brasil"]["ripsa_infantil"].pop(3)


ERROS = (
    repetir, sumir, trocar_estado, esvaziar, perder_gasto, negativo, taxa_velha, populacao_velha, taxa_estado,
    municipio_maior, brasil_menor, brasilia, causas, confirmados, meio_ano, data_velha, data_futura, ano_faltando,
    equipes_em_dobro, equipes_em_dobro_num_estado,
)


def percebe(tarefa: tuple[int, bytes]) -> bool:
    posicao, certa = tarefa
    bases = pickle.loads(certa)
    ERROS[posicao](bases)
    return bool(conferir(bases))


def main() -> None:
    certa = carregar()
    if conferir(certa):
        sys.exit("a base original já tem problema; rode scripts/testar_integridade.py")
    guardada = pickle.dumps(certa)
    with Pool(4) as processos:
        percebidos = processos.map(percebe, [(posicao, guardada) for posicao in range(len(ERROS))], chunksize=1)
    passaram = [erro.__name__ for erro, percebido in zip(ERROS, percebidos) if not percebido]
    if passaram:
        sys.exit("a conferência não percebeu: " + ", ".join(passaram))
    print(f"ok: a conferência percebeu os {len(ERROS)} erros plantados")


if __name__ == "__main__":
    main()
