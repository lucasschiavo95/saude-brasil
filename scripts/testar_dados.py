#!/usr/bin/env python3
"""Confere se os JSON do painel fecham com as somas e com âncoras conhecidas."""

import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
painel = json.loads((RAIZ / "src" / "data" / "painel.json").read_text(encoding="utf-8"))
municipios = json.loads((RAIZ / "src" / "data" / "municipios.json").read_text(encoding="utf-8"))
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

oficiais = json.loads((RAIZ / "src" / "data" / "totais-oficiais.json").read_text(encoding="utf-8"))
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

malha = json.loads((RAIZ / "src" / "data" / "malha-municipios.json").read_text(encoding="utf-8"))
poligonos = {item["id"] for caminhos in malha.values() for item in caminhos}
ids = {m["id"] for m in municipios}
conferir(len(malha) == 27, f"malha com {len(malha)} estados")
conferir(poligonos <= ids, "há polígono de município que não está no painel")
sem_poligono = sorted(ids - poligonos)
conferir(sem_poligono == ["5101837"], f"municípios sem contorno: {sem_poligono}")
campinas = next(m for m in municipios if m["id"] == "3509502")
conferir(campinas["obitos_infantis_2025"] == 133, f"óbitos infantis de Campinas: {campinas['obitos_infantis_2025']}")
conferir(campinas["nascidos_2025"] == 11662, f"nascidos vivos de Campinas: {campinas['nascidos_2025']}")

doencas = json.loads((RAIZ / "src" / "data" / "doencas.json").read_text(encoding="utf-8"))
totais_doencas = json.loads((RAIZ / "src" / "data" / "totais-doencas.json").read_text(encoding="utf-8"))
conferir(len(doencas["estados"]) == 27, "a base de doenças não tem os 27 estados")
conferir(len(doencas["municipios"]) == len(municipios), "a base de doenças não tem todos os municípios")
conferir(doencas["descartados_2024"] == 0 and doencas["descartados_2025"] == 0, "os arquivos de dengue trouxeram casos descartados")
for campo in ("obitos_2024", "obitos_2025", "dengue_provaveis_2024", "dengue_provaveis_2025", "dengue_confirmados_2025", "dengue_obitos_2025"):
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
    conferir(sum(lugar["causas_2025"].values()) == lugar["obitos_2025"], f"{estado['sigla']} causas não fecham com os óbitos")
soma_uf_obitos = sum(doencas["estados"][e["sigla"]]["obitos_2025"] for e in estados)
soma_uf_dengue = sum(doencas["estados"][e["sigla"]]["dengue_provaveis_2025"] for e in estados)
conferir(soma_uf_obitos <= doencas["brasil"]["obitos_2025"], "óbitos dos estados acima do Brasil")
conferir(soma_uf_dengue <= doencas["brasil"]["dengue_provaveis_2025"], "dengue dos estados acima do Brasil")
soma_mun_dengue = sum(item["dengue_provaveis_2025"] for item in doencas["municipios"].values())
conferir(soma_mun_dengue <= doencas["brasil"]["dengue_provaveis_2025"], "dengue dos municípios acima do Brasil")
conferir(doencas["brasil"]["obitos_2025"] == 1537397, f"óbitos não fetais de 2025: {doencas['brasil']['obitos_2025']}")
conferir(doencas["brasil"]["causas_2025"]["circulatorio"] == 400307, "óbitos circulatórios de 2025 fora da contagem conferida")
conferir(doencas["brasil"]["dengue_provaveis_2025"] == 1643215, f"casos prováveis de dengue em 2025: {doencas['brasil']['dengue_provaveis_2025']}")
conferir(doencas["brasil"]["dengue_confirmados_2025"] == 1482273, f"casos confirmados de dengue em 2025: {doencas['brasil']['dengue_confirmados_2025']}")
campinas_doencas = doencas["municipios"]["3509502"]
conferir(campinas_doencas["dengue_provaveis_2025"] == 46176, f"dengue provável de Campinas: {campinas_doencas['dengue_provaveis_2025']}")
conferir(campinas_doencas["obitos_2025"] == 9288, f"óbitos não fetais de Campinas: {campinas_doencas['obitos_2025']}")

hiv_aids_esperados = {
    "hiv_2023": 46495,
    "hiv_2024": 19928,
    "aids_2023": 18212,
    "aids_2024": 7161,
    "hiv_2023_periodo": 20691,
    "hiv_2024_periodo": 19928,
    "aids_2023_periodo": 7584,
    "aids_2024_periodo": 7161,
}
for campo, esperado in hiv_aids_esperados.items():
    total_brasil = doencas["brasil"]["sinan_hiv_aids"][campo]
    soma_ufs = sum(doencas["estados"][estado["sigla"]]["sinan_hiv_aids"][campo] for estado in estados)
    soma_municipios = sum(lugar["sinan_hiv_aids"][campo] for lugar in doencas["municipios"].values())
    conferir(total_brasil == esperado, f"{campo} no Brasil: {total_brasil}, esperado {esperado}")
    conferir(soma_ufs == total_brasil, f"{campo}: UFs {soma_ufs}, Brasil {total_brasil}")
    conferir(soma_municipios <= total_brasil, f"{campo}: munic\u00edpios {soma_municipios} acima do Brasil {total_brasil}")
conferir(doencas["sinan_hiv_aids_metadados"]["status_2023"] == "preliminar", "HIV/aids 2023 precisa estar marcado como preliminar")
conferir(doencas["sinan_hiv_aids_metadados"]["status_2024"] == "preliminar", "HIV/aids 2024 precisa estar marcado como preliminar")

arboviroses_esperadas = {
    "chikungunya_provaveis_2024": 264038,
    "chikungunya_confirmados_2024": 232047,
    "chikungunya_obitos_2024": 246,
    "chikungunya_provaveis_2025": 126699,
    "chikungunya_confirmados_2025": 110477,
    "chikungunya_obitos_2025": 130,
    "zika_provaveis_2024": 5114,
    "zika_confirmados_2024": 2068,
    "zika_obitos_2024": 0,
    "zika_provaveis_2025": 3665,
    "zika_confirmados_2025": 1875,
    "zika_obitos_2025": 1,
}
for campo, esperado in arboviroses_esperadas.items():
    total_brasil = doencas["brasil"][campo]
    soma_ufs = sum(lugar[campo] for lugar in doencas["estados"].values())
    soma_municipios = sum(lugar[campo] for lugar in doencas["municipios"].values())
    conferir(total_brasil == esperado, f"{campo}: Brasil {total_brasil}, esperado {esperado}")
    conferir(soma_ufs <= total_brasil, f"{campo}: UFs {soma_ufs} acima do Brasil {total_brasil}")
    conferir(soma_municipios <= total_brasil, f"{campo}: municípios {soma_municipios} acima do Brasil {total_brasil}")
conferir(doencas["estados"]["MG"]["chikungunya_provaveis_2024"] == 166775, "chikungunya provável de Minas Gerais em 2024")
conferir(doencas["estados"]["MT"]["chikungunya_provaveis_2025"] == 49275, "chikungunya provável de Mato Grosso em 2025")
conferir(
    sum(lugar["chikungunya_provaveis_2024"] for lugar in doencas["estados"].values()) == 264038,
    "chikungunya dos estados em 2024 diferente do Brasil",
)
conferir(
    sum(lugar["chikungunya_provaveis_2025"] for lugar in doencas["estados"].values()) == 126699,
    "chikungunya dos estados em 2025 diferente do Brasil",
)

sinan_esperados = {
    "tuberculose": {"notificacoes_2024": 113118, "notificacoes_2025": 114657, "obitos_2024": 5128, "obitos_2025": 4891},
    "hanseniase": {"notificacoes_2024": 29596, "notificacoes_2025": 31244, "obitos_2024": 467, "obitos_2025": 463},
    "malaria": {"notificacoes_2024": 2114, "notificacoes_2025": 1970, "confirmados_2024": 512, "confirmados_2025": 439},
    "meningite": {"notificacoes_2024": 25471, "notificacoes_2025": 26964, "confirmados_2024": 14132, "confirmados_2025": 13727, "obitos_2024": 1769, "obitos_2025": 1681},
    "coqueluche": {"notificacoes_2024": 25970, "notificacoes_2025": 14997, "confirmados_2024": 7217, "confirmados_2025": 3235, "obitos_2024": 27, "obitos_2025": 15},
    "sifilis_adquirida": {"notificacoes_2024": 259565, "notificacoes_2024_periodo": 126179, "notificacoes_2025": 129403, "confirmados_2024": 222328, "confirmados_2025": 113058, "obitos_2024": 158, "obitos_2025": 78},
    "sifilis_congenita": {"notificacoes_2024": 24631, "notificacoes_2024_periodo": 12650, "notificacoes_2025": 12302, "obitos_2024": 310, "obitos_2025": 156},
    "sifilis_gestacional": {"notificacoes_2024": 89934, "notificacoes_2024_periodo": 42918, "notificacoes_2025": 47262},
    "leptospirose": {"notificacoes_2024": 27505, "notificacoes_2025": 18279, "confirmados_2024": 4185, "confirmados_2025": 3067, "obitos_2024": 367, "obitos_2025": 289},
}
config_sinan = {item["id"]: item for item in doencas["sinan_doencas"]}
conferir(set(config_sinan) == set(sinan_esperados), "a lista de indicadores SINAN não corresponde às doenças testadas")
conferir(config_sinan["hanseniase"]["campo_obito"] == "TPALTA_N", "campo de óbito da hanseníase incorreto")
conferir(config_sinan["hanseniase"]["valor_obito"] == "6", "óbito da hanseníase precisa usar o código 6 do SINAN")
conferir(config_sinan["hanseniase"].get("obito_qualquer_causa") is True, "óbito da hanseníase precisa avisar que é por qualquer causa")
for doenca in ("sifilis_adquirida", "sifilis_congenita", "sifilis_gestacional"):
    conferir(config_sinan[doenca].get("mes_final_2025") == 6, f"{doenca}: 2025 precisa parar em junho")
for sigla, lugar in doencas["estados"].items():
    amazonia = sigla in {"AC", "AM", "AP", "MA", "MT", "PA", "RO", "RR", "TO"}
    malaria = lugar["sinan"]["malaria"]["notificacoes_2025"]
    conferir((malaria is None) == amazonia, f"malária de {sigla}: o Sinan só vale fora da região amazônica")
for doenca, indicadores in sinan_esperados.items():
    total_nacional = doencas["brasil"]["sinan"][doenca]
    for campo, esperado in indicadores.items():
        total_brasil = total_nacional[campo]
        soma_ufs = sum(lugar["sinan"][doenca][campo] or 0 for lugar in doencas["estados"].values())
        soma_municipios = sum(lugar["sinan"][doenca][campo] or 0 for lugar in doencas["municipios"].values())
        conferir(total_brasil == esperado, f"SINAN {doenca} {campo}: Brasil {total_brasil}, esperado {esperado}")
        conferir(soma_ufs <= total_brasil, f"SINAN {doenca} {campo}: UFs acima do Brasil")
        conferir(soma_municipios <= total_brasil, f"SINAN {doenca} {campo}: municípios acima do Brasil")
    for ano in (2024, 2025):
        notificacoes = total_nacional[f"notificacoes_{ano}"]
        confirmados = total_nacional[f"confirmados_{ano}"]
        obitos = total_nacional[f"obitos_{ano}"]
        if confirmados is not None:
            conferir(confirmados <= notificacoes, f"SINAN {doenca} {ano}: confirmados acima das notificações")
        if obitos is not None:
            conferir(obitos <= notificacoes, f"SINAN {doenca} {ano}: óbitos acima das notificações")

internacoes = json.loads((RAIZ / "src" / "data" / "internacoes.json").read_text(encoding="utf-8"))
totais_internacoes = json.loads((RAIZ / "src" / "data" / "totais-internacoes.json").read_text(encoding="utf-8"))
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
