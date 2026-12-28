#!/usr/bin/env python3
"""Confere se os JSON do painel fecham com as somas e com âncoras conhecidas."""

import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
painel = json.loads((RAIZ / "src" / "data" / "painel.json").read_text())
municipios = json.loads((RAIZ / "src" / "data" / "municipios.json").read_text())
brasil = painel["brasil"]
estados = painel["estados"]
erros = []


def conferir(condicao: bool, mensagem: str) -> None:
    if not condicao:
        erros.append(mensagem)


conferir(len(estados) == 27, f"esperava 27 estados, veio {len(estados)}")
conferir(len(municipios) == brasil["municipios"], "a contagem de municípios não bate com o Brasil")
conferir(len(municipios) >= 5570, f"poucos municípios: {len(municipios)}")

for campo in ("leitos_sus",):
    soma_mun = sum(m[campo] for m in municipios)
    soma_uf = sum(e[campo] for e in estados)
    conferir(soma_mun == soma_uf == brasil[campo], f"{campo}: municípios {soma_mun}, estados {soma_uf}, Brasil {brasil[campo]}")

for campo in ("nascidos_2024", "nascidos_2025", "obitos_infantis_2024", "obitos_infantis_2025", "obitos_menores5_2025"):
    soma_uf = sum(e[campo] for e in estados)
    soma_mun = sum(m[campo] for m in municipios)
    conferir(soma_uf == brasil[campo], f"{campo}: estados {soma_uf}, Brasil {brasil[campo]}")
    conferir(soma_mun <= brasil[campo], f"{campo}: municípios {soma_mun} acima do Brasil {brasil[campo]}")

oficiais = json.loads((RAIZ / "src" / "data" / "totais-oficiais.json").read_text())
conferir(len(oficiais["estados"]) == 27, "a conferência oficial não tem os 27 estados")
for campo in ("nascidos_2024", "nascidos_2025", "obitos_infantis_2024", "obitos_infantis_2025"):
    conferir(
        brasil[campo] == oficiais["brasil"][campo],
        f"{campo} do Brasil: painel {brasil[campo]}, arquivo oficial {oficiais['brasil'][campo]}",
    )
for estado in estados:
    oficial = oficiais["estados"].get(estado["sigla"])
    conferir(oficial is not None, f"falta o total oficial de {estado['sigla']}")
    if not oficial:
        continue
    for campo in ("nascidos_2024", "nascidos_2025", "obitos_infantis_2024", "obitos_infantis_2025"):
        conferir(
            estado[campo] == oficial[campo],
            f"{estado['sigla']} {campo}: painel {estado[campo]}, arquivo oficial {oficial[campo]}",
        )
    da_uf = [m for m in municipios if m["uf"] == estado["sigla"]]
    for campo in ("nascidos_2024", "nascidos_2025", "obitos_infantis_2024", "obitos_infantis_2025"):
        soma = sum(m[campo] for m in da_uf)
        conferir(soma <= estado[campo], f"{estado['sigla']} {campo}: municípios {soma} acima do estado {estado[campo]}")

conferir(brasil["obitos_infantis_2024"] == 29843, f"óbitos infantis de 2024: {brasil['obitos_infantis_2024']}")
conferir(brasil["nascidos_2024"] == 2389325, f"nascidos vivos de 2024: {brasil['nascidos_2024']}")
conferir(brasil["obitos_infantis_2025"] == 29950, f"óbitos infantis de 2025: {brasil['obitos_infantis_2025']}")
conferir(brasil["nascidos_2025"] == 2458390, f"nascidos vivos de 2025: {brasil['nascidos_2025']}")
conferir(brasil["obitos_neonatais_2025"] == 20413, f"óbitos neonatais de 2025: {brasil['obitos_neonatais_2025']}")
conferir(brasil["obitos_pos_neonatais_2025"] == 9537, f"óbitos pós-neonatais de 2025: {brasil['obitos_pos_neonatais_2025']}")
conferir(
    brasil["obitos_neonatais_2025"] + brasil["obitos_pos_neonatais_2025"] == brasil["obitos_infantis_2025"],
    "neonatal e pós-neonatal não fecham com os óbitos infantis",
)
conferir(brasil["cesareas_2025"] == 1511694, f"cesáreas de 2025: {brasil['cesareas_2025']}")

taxa = round(brasil["obitos_infantis_2025"] / brasil["nascidos_2025"] * 1000, 2)
conferir(brasil["tmi_2025"] == taxa, f"taxa do Brasil {brasil['tmi_2025']} != {taxa}")
taxa_neonatal = round(brasil["obitos_neonatais_2025"] / brasil["nascidos_2025"] * 1000, 2)
conferir(brasil["tmn_2025"] == taxa_neonatal, f"taxa neonatal do Brasil {brasil['tmn_2025']} != {taxa_neonatal}")
baixo_peso = round(brasil["baixo_peso_2025"] / brasil["peso_informado_2025"] * 100, 1)
conferir(brasil["baixo_peso_pct_2025"] == baixo_peso, f"baixo peso do Brasil {brasil['baixo_peso_pct_2025']} != {baixo_peso}")

for municipio in municipios:
    if municipio["obitos_neonatais_2025"] + municipio["obitos_pos_neonatais_2025"] != municipio["obitos_infantis_2025"]:
        conferir(False, f"{municipio['nome']} não fecha a faixa neonatal")
        break

rio = next(m for m in municipios if m["id"] == "3304557")
conferir(rio["nome"] == "Rio de Janeiro", "o código 3304557 deveria ser o Rio de Janeiro")
conferir(rio["nascidos_2025"] > 50000, "nascimentos do Rio de Janeiro abaixo do esperado")

rj = next(e for e in estados if e["sigla"] == "RJ")
conferir(rj["gasto_estado_2025"] == 10726347712.34, f"gasto do estado do RJ em 2025 veio {rj['gasto_estado_2025']}")
conferir(rio["gasto_2025"] == 7645003822.44, f"gasto da prefeitura do Rio em 2025 veio {rio['gasto_2025']}")

ripsa_2023 = next(p for p in brasil["ripsa_infantil"] if p["ano"] == 2023)
conferir(ripsa_2023["obitos"] == 32521, f"óbitos infantis estimados da Ripsa em 2023: {ripsa_2023['obitos']}")

conferir(brasil["populacao"] == 213421037, f"população do Brasil em 2025 veio {brasil['populacao']}")
conferir(all(m["uf"] for m in municipios), "município sem UF")

malha = json.loads((RAIZ / "src" / "data" / "malha-municipios.json").read_text())
poligonos = {item["id"] for caminhos in malha.values() for item in caminhos}
ids = {m["id"] for m in municipios}
conferir(len(malha) == 27, f"malha com {len(malha)} estados")
conferir(poligonos <= ids, "há polígono de município que não está no painel")
sem_poligono = sorted(ids - poligonos)
conferir(sem_poligono == ["5101837"], f"municípios sem contorno: {sem_poligono}")
campinas = next(m for m in municipios if m["id"] == "3509502")
conferir(campinas["obitos_infantis_2025"] == 133, f"óbitos infantis de Campinas: {campinas['obitos_infantis_2025']}")
conferir(campinas["nascidos_2025"] == 11662, f"nascidos vivos de Campinas: {campinas['nascidos_2025']}")

doencas = json.loads((RAIZ / "src" / "data" / "doencas.json").read_text())
totais_doencas = json.loads((RAIZ / "src" / "data" / "totais-doencas.json").read_text())
conferir(len(doencas["estados"]) == 27, "a base de doenças não tem os 27 estados")
conferir(len(doencas["municipios"]) == len(municipios), "a base de doenças não tem todos os municípios")
conferir(doencas["descartados_2024"] == 0 and doencas["descartados_2025"] == 0, "os arquivos de dengue trouxeram casos descartados")
for campo in (
    "obitos_2024",
    "obitos_2025",
    "dengue_provaveis_2024",
    "dengue_provaveis_2025",
    "dengue_confirmados_2025",
    "dengue_obitos_2025",
    "chikungunya_provaveis_2024",
    "chikungunya_provaveis_2025",
    "chikungunya_confirmados_2025",
    "chikungunya_obitos_2024",
    "chikungunya_obitos_2025",
    "zika_provaveis_2024",
    "zika_provaveis_2025",
    "zika_confirmados_2025",
    "zika_obitos_2025",
):
    conferir(
        doencas["brasil"][campo] == totais_doencas["brasil"][campo],
        f"{campo} do Brasil: painel {doencas['brasil'][campo]}, arquivo oficial {totais_doencas['brasil'][campo]}",
    )
conferir(
    doencas["brasil"]["causas_2025"]["circulatorio"] == totais_doencas["brasil"]["circulatorio_2025"],
    "os óbitos por doença circulatória não batem com a nova contagem",
)
soma_causas = sum(doencas["brasil"]["causas_2025"].values())
conferir(soma_causas == doencas["brasil"]["obitos_2025"], "as causas de 2025 não fecham com os óbitos não fetais")
conferir(doencas["brasil"]["dengue_confirmados_2025"] <= doencas["brasil"]["dengue_provaveis_2025"], "confirmados de dengue acima dos prováveis")
conferir(doencas["brasil"]["dengue_obitos_2025"] <= doencas["brasil"]["dengue_confirmados_2025"], "óbitos de dengue acima dos confirmados")
for estado in estados:
    lugar = doencas["estados"].get(estado["sigla"])
    oficial = totais_doencas["estados"].get(estado["sigla"])
    conferir(lugar is not None and oficial is not None, f"falta a doença de {estado['sigla']}")
    if not lugar or not oficial:
        continue
    conferir(lugar["obitos_2025"] == oficial["obitos_2025"], f"{estado['sigla']} óbitos não fetais: {lugar['obitos_2025']} != {oficial['obitos_2025']}")
    conferir(
        lugar["dengue_provaveis_2025"] == oficial["dengue_provaveis_2025"],
        f"{estado['sigla']} dengue provável: {lugar['dengue_provaveis_2025']} != {oficial['dengue_provaveis_2025']}",
    )
    conferir(
        lugar["chikungunya_provaveis_2025"] == oficial["chikungunya_provaveis_2025"],
        f"{estado['sigla']} chikungunya provável: {lugar['chikungunya_provaveis_2025']} != {oficial['chikungunya_provaveis_2025']}",
    )
    conferir(
        lugar["zika_provaveis_2025"] == oficial["zika_provaveis_2025"],
        f"{estado['sigla']} zika provável: {lugar['zika_provaveis_2025']} != {oficial['zika_provaveis_2025']}",
    )
    conferir(sum(lugar["causas_2025"].values()) == lugar["obitos_2025"], f"{estado['sigla']} causas não fecham com os óbitos")
soma_uf_obitos = sum(doencas["estados"][e["sigla"]]["obitos_2025"] for e in estados)
soma_uf_dengue = sum(doencas["estados"][e["sigla"]]["dengue_provaveis_2025"] for e in estados)
conferir(soma_uf_obitos <= doencas["brasil"]["obitos_2025"], "óbitos dos estados acima do Brasil")
conferir(soma_uf_dengue <= doencas["brasil"]["dengue_provaveis_2025"], "dengue dos estados acima do Brasil")
soma_mun_dengue = sum(item["dengue_provaveis_2025"] for item in doencas["municipios"].values())
conferir(soma_mun_dengue <= doencas["brasil"]["dengue_provaveis_2025"], "dengue dos municípios acima do Brasil")
soma_uf_chikungunya = sum(doencas["estados"][e["sigla"]]["chikungunya_provaveis_2025"] for e in estados)
soma_uf_zika = sum(doencas["estados"][e["sigla"]]["zika_provaveis_2025"] for e in estados)
soma_mun_chikungunya = sum(item["chikungunya_provaveis_2025"] for item in doencas["municipios"].values())
soma_mun_zika = sum(item["zika_provaveis_2025"] for item in doencas["municipios"].values())
conferir(soma_uf_chikungunya == doencas["brasil"]["chikungunya_provaveis_2025"], "chikungunya dos estados diferente do Brasil")
conferir(soma_uf_zika == 3662, f"zika dos estados: {soma_uf_zika}")
conferir(soma_mun_chikungunya == 126698, f"chikungunya dos municípios: {soma_mun_chikungunya}")
conferir(soma_mun_zika == 3662, f"zika dos municípios: {soma_mun_zika}")
conferir(doencas["brasil"]["obitos_2025"] == 1537397, f"óbitos não fetais de 2025: {doencas['brasil']['obitos_2025']}")
conferir(doencas["brasil"]["causas_2025"]["circulatorio"] == 400307, "óbitos circulatórios de 2025 fora da contagem conferida")
conferir(doencas["brasil"]["dengue_provaveis_2025"] == 1643215, f"casos prováveis de dengue em 2025: {doencas['brasil']['dengue_provaveis_2025']}")
conferir(doencas["brasil"]["dengue_confirmados_2025"] == 1482273, f"casos confirmados de dengue em 2025: {doencas['brasil']['dengue_confirmados_2025']}")
conferir(doencas["brasil"]["chikungunya_provaveis_2024"] == 264038, f"casos prováveis de chikungunya em 2024: {doencas['brasil']['chikungunya_provaveis_2024']}")
conferir(doencas["brasil"]["chikungunya_provaveis_2025"] == 126699, f"casos prováveis de chikungunya em 2025: {doencas['brasil']['chikungunya_provaveis_2025']}")
conferir(doencas["brasil"]["chikungunya_obitos_2024"] == 246, f"óbitos de chikungunya em 2024: {doencas['brasil']['chikungunya_obitos_2024']}")
conferir(doencas["brasil"]["chikungunya_obitos_2025"] == 130, f"óbitos de chikungunya em 2025: {doencas['brasil']['chikungunya_obitos_2025']}")
conferir(doencas["brasil"]["zika_provaveis_2025"] == 3665, f"casos prováveis de zika em 2025: {doencas['brasil']['zika_provaveis_2025']}")
conferir(doencas["brasil"]["zika_confirmados_2025"] <= doencas["brasil"]["zika_provaveis_2025"], "confirmados de zika acima dos prováveis")
conferir(doencas["brasil"]["chikungunya_confirmados_2025"] <= doencas["brasil"]["chikungunya_provaveis_2025"], "confirmados de chikungunya acima dos prováveis")
campinas_doencas = doencas["municipios"]["3509502"]
conferir(campinas_doencas["dengue_provaveis_2025"] == 46176, f"dengue provável de Campinas: {campinas_doencas['dengue_provaveis_2025']}")
conferir(campinas_doencas["chikungunya_provaveis_2025"] == 30, f"chikungunya provável de Campinas: {campinas_doencas['chikungunya_provaveis_2025']}")
conferir(campinas_doencas["obitos_2025"] == 9288, f"óbitos não fetais de Campinas: {campinas_doencas['obitos_2025']}")

internacoes = json.loads((RAIZ / "src" / "data" / "internacoes.json").read_text())
totais_internacoes = json.loads((RAIZ / "src" / "data" / "totais-internacoes.json").read_text())
conferir(len(internacoes["estados"]) == 27, "a base de internações não tem os 27 estados")
conferir(len(internacoes["municipios"]) == len(municipios), "a base de internações não tem todos os municípios")
for campo in ("internacoes_2024", "internacoes_2025", "obitos_2024", "obitos_2025"):
    conferir(
        internacoes["brasil"][campo] == totais_internacoes["brasil"][campo],
        f"{campo} do Brasil: painel {internacoes['brasil'][campo]}, nova contagem {totais_internacoes['brasil'][campo]}",
    )
conferir(sum(internacoes["brasil"]["grupos_2025"].values()) == internacoes["brasil"]["internacoes_2025"], "os diagnósticos de 2025 não fecham com as internações")
conferir(internacoes["brasil"]["obitos_2025"] <= internacoes["brasil"]["internacoes_2025"], "óbitos na internação acima das internações")
for estado in estados:
    lugar = internacoes["estados"].get(estado["sigla"])
    oficial = totais_internacoes["estados"].get(estado["sigla"])
    conferir(lugar is not None and oficial is not None, f"faltam as internações de {estado['sigla']}")
    if not lugar or not oficial:
        continue
    conferir(
        lugar["internacoes_2025"] == oficial["internacoes_2025"],
        f"{estado['sigla']} internações: {lugar['internacoes_2025']} != {oficial['internacoes_2025']}",
    )
    conferir(sum(lugar["grupos_2025"].values()) == lugar["internacoes_2025"], f"{estado['sigla']} diagnósticos não fecham com as internações")
soma_mun_internacoes = sum(item["internacoes_2025"] for item in internacoes["municipios"].values())
conferir(soma_mun_internacoes == internacoes["brasil"]["internacoes_2025"], "as internações dos municípios não fecham com o Brasil")
conferir(internacoes["brasil"]["internacoes_2025"] == 14513602, f"internações de 2025: {internacoes['brasil']['internacoes_2025']}")
conferir(internacoes["brasil"]["internacoes_2024"] == 14037828, f"internações de 2024: {internacoes['brasil']['internacoes_2024']}")
conferir(internacoes["brasil"]["obitos_2025"] == 629080, f"óbitos na internação em 2025: {internacoes['brasil']['obitos_2025']}")
conferir(internacoes["brasil"]["grupos_2025"]["circulatorio"] == 1421278, "internações circulatórias de 2025 fora da contagem conferida")
conferir(internacoes["estados"]["SP"]["internacoes_2025"] == 2881180, f"internações de São Paulo: {internacoes['estados']['SP']['internacoes_2025']}")
campinas_internacoes = internacoes["municipios"]["3509502"]
conferir(campinas_internacoes["internacoes_2025"] == 59911, f"internações de Campinas: {campinas_internacoes['internacoes_2025']}")
conferir(campinas_internacoes["obitos_2025"] == 3584, f"óbitos na internação em Campinas: {campinas_internacoes['obitos_2025']}")

if erros:
    print("Falhas:")
    for erro in erros:
        print("-", erro)
    sys.exit(1)

print(f"ok: {len(municipios)} municípios, mortalidade infantil 2025 {brasil['tmi_2025']} por mil")
