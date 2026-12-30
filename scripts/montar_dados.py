#!/usr/bin/env python3
"""Monta os JSON do painel a partir dos arquivos oficiais em /tmp/saude-raw."""

from __future__ import annotations

import csv
import json
import zipfile
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

from testar_integridade import UFS, equipes_repetidas

RAW = Path("/tmp/saude-raw")
SAIDA = Path(__file__).resolve().parent.parent / "src" / "data"

UF_POR_CODIGO = {
    11: ("RO", "Rondônia"),
    12: ("AC", "Acre"),
    13: ("AM", "Amazonas"),
    14: ("RR", "Roraima"),
    15: ("PA", "Pará"),
    16: ("AP", "Amapá"),
    17: ("TO", "Tocantins"),
    21: ("MA", "Maranhão"),
    22: ("PI", "Piauí"),
    23: ("CE", "Ceará"),
    24: ("RN", "Rio Grande do Norte"),
    25: ("PB", "Paraíba"),
    26: ("PE", "Pernambuco"),
    27: ("AL", "Alagoas"),
    28: ("SE", "Sergipe"),
    29: ("BA", "Bahia"),
    31: ("MG", "Minas Gerais"),
    32: ("ES", "Espírito Santo"),
    33: ("RJ", "Rio de Janeiro"),
    35: ("SP", "São Paulo"),
    41: ("PR", "Paraná"),
    42: ("SC", "Santa Catarina"),
    43: ("RS", "Rio Grande do Sul"),
    50: ("MS", "Mato Grosso do Sul"),
    51: ("MT", "Mato Grosso"),
    52: ("GO", "Goiás"),
    53: ("DF", "Distrito Federal"),
}


def uf_do_municipio(mun: dict) -> tuple[str, str, int]:
    bloco = mun.get("microrregiao") or mun.get("regiao-imediata") or {}
    uf = None
    if mun.get("microrregiao"):
        uf = mun["microrregiao"]["mesorregiao"]["UF"]
    elif mun.get("regiao-imediata"):
        uf = mun["regiao-imediata"]["regiao-intermediaria"]["UF"]
    if not uf:
        codigo = int(str(mun["id"])[:2])
        sigla, nome = UF_POR_CODIGO[codigo]
        return sigla, nome, codigo
    return uf["sigla"], uf["nome"], uf["id"]


def eh_infantil(idade: str) -> bool:
    idade = (idade or "").strip()
    if len(idade) != 3 or not idade.isdigit():
        return False
    return idade[0] in "0123" or idade == "400"


def eh_neonatal(idade: str) -> bool:
    idade = (idade or "").strip()
    if len(idade) != 3 or not idade.isdigit():
        return False
    if idade[0] in "01" or idade in {"100", "200"}:
        return True
    if idade[0] != "2":
        return False
    dias = int(idade[1:])
    return 1 <= dias <= 27


def eh_pos_neonatal(idade: str) -> bool:
    idade = (idade or "").strip()
    if len(idade) != 3 or not idade.isdigit():
        return False
    if idade[0] == "3" or idade == "300":
        return True
    if idade[0] != "2":
        return False
    return int(idade[1:]) >= 28


def eh_menor_de_cinco(idade: str) -> bool:
    if eh_infantil(idade):
        return True
    idade = (idade or "").strip()
    if len(idade) != 3 or not idade.isdigit() or idade[0] != "4":
        return False
    return 1 <= int(idade[1:]) <= 4


def linhas_zip(caminho: Path):
    with zipfile.ZipFile(caminho) as z:
        nome = z.namelist()[0]
        with z.open(nome) as arquivo:
            texto = (linha.decode("latin-1") for linha in arquivo)
            yield from csv.DictReader(texto, delimiter=";")


def contar_obitos(ano: int, municipios_validos: set[str]) -> tuple[dict, dict, dict, dict, int]:
    infantis: dict[str, int] = defaultdict(int)
    menores: dict[str, int] = defaultdict(int)
    infantis_uf: dict[str, int] = defaultdict(int)
    menores_uf: dict[str, int] = defaultdict(int)
    sem_municipio = 0
    for row in linhas_zip(RAW / f"sim{ano}.zip"):
        if row.get("TIPOBITO") != "2":
            continue
        mun = (row.get("CODMUNRES") or "").strip()
        idade = row.get("IDADE") or ""
        infantil = eh_infantil(idade)
        menor = eh_menor_de_cinco(idade)
        if mun in municipios_validos:
            if infantil:
                infantis[mun] += 1
            if menor:
                menores[mun] += 1
            continue
        if infantil or menor:
            sem_municipio += 1
            uf = mun[:2] if len(mun) >= 2 and mun[:2].isdigit() else ""
            if uf:
                if infantil:
                    infantis_uf[uf] += 1
                if menor:
                    menores_uf[uf] += 1
    return infantis, menores, infantis_uf, menores_uf, sem_municipio


def contar_faixa_infantil(municipios_validos: set[str]) -> tuple[dict, dict, dict, dict]:
    neonatal: dict[str, int] = defaultdict(int)
    pos: dict[str, int] = defaultdict(int)
    neonatal_uf: dict[str, int] = defaultdict(int)
    pos_uf: dict[str, int] = defaultdict(int)
    for row in linhas_zip(RAW / "sim2025.zip"):
        if row.get("TIPOBITO") != "2":
            continue
        idade = row.get("IDADE") or ""
        neo = eh_neonatal(idade)
        tarde = eh_pos_neonatal(idade)
        if not neo and not tarde:
            continue
        mun = (row.get("CODMUNRES") or "").strip()
        if mun in municipios_validos:
            if neo:
                neonatal[mun] += 1
            if tarde:
                pos[mun] += 1
            continue
        uf = mun[:2] if len(mun) >= 2 and mun[:2].isdigit() else ""
        if uf:
            if neo:
                neonatal_uf[uf] += 1
            if tarde:
                pos_uf[uf] += 1
    return neonatal, pos, neonatal_uf, pos_uf


def contar_perfil_nascidos(municipios_validos: set[str]) -> dict[str, dict[str, int]]:
    campos = (
        "peso_informado",
        "baixo_peso",
        "gestacao_informada",
        "prematuros",
        "consultas_informadas",
        "prenatal_7mais",
        "parto_informado",
        "cesareas",
    )
    por_mun: dict[str, dict[str, int]] = defaultdict(lambda: {campo: 0 for campo in campos})
    por_uf: dict[str, dict[str, int]] = defaultdict(lambda: {campo: 0 for campo in campos})

    def somar(alvo: dict[str, int], row: dict) -> None:
        peso = (row.get("PESO") or "").strip()
        if peso.isdigit() and int(peso) > 0:
            alvo["peso_informado"] += 1
            if int(peso) < 2500:
                alvo["baixo_peso"] += 1
        gestacao = (row.get("GESTACAO") or "").strip()
        if gestacao in {"1", "2", "3", "4", "5", "6"}:
            alvo["gestacao_informada"] += 1
            if gestacao in {"1", "2", "3", "4"}:
                alvo["prematuros"] += 1
        consultas = (row.get("CONSULTAS") or "").strip()
        if consultas in {"1", "2", "3", "4"}:
            alvo["consultas_informadas"] += 1
            if consultas == "4":
                alvo["prenatal_7mais"] += 1
        parto = (row.get("PARTO") or "").strip()
        if parto in {"1", "2"}:
            alvo["parto_informado"] += 1
            if parto == "2":
                alvo["cesareas"] += 1

    for row in linhas_zip(RAW / "sinasc2025.zip"):
        mun = (row.get("CODMUNRES") or "").strip()
        if mun in municipios_validos:
            somar(por_mun[mun], row)
            continue
        uf = mun[:2] if len(mun) >= 2 and mun[:2].isdigit() else ""
        if uf:
            somar(por_uf[uf], row)
    return {"mun": por_mun, "uf": por_uf}


def proporcao(num: int, den: int) -> float | None:
    if den <= 0:
        return None
    return round(num / den * 100, 1)


def contar_nascidos(ano: int, municipios_validos: set[str]) -> tuple[dict, dict, int]:
    nascidos: dict[str, int] = defaultdict(int)
    nascidos_uf: dict[str, int] = defaultdict(int)
    sem_municipio = 0
    for row in linhas_zip(RAW / f"sinasc{ano}.zip"):
        mun = (row.get("CODMUNRES") or "").strip()
        if mun in municipios_validos:
            nascidos[mun] += 1
            continue
        sem_municipio += 1
        uf = mun[:2] if len(mun) >= 2 and mun[:2].isdigit() else ""
        if uf:
            nascidos_uf[uf] += 1
    return nascidos, nascidos_uf, sem_municipio


def ler_leitos() -> tuple[str, dict, dict]:
    with zipfile.ZipFile(RAW / "leitos2026.zip") as z:
        nomes = sorted(n for n in z.namelist() if n.endswith(".csv"))
        # o arquivo mais recente pelo nome do mês não ordena; usa a competência dentro do CSV
        melhor_nome = None
        melhor_comp = ""
        for nome in nomes:
            with z.open(nome) as arquivo:
                cabeca = arquivo.readline()
                primeira = arquivo.readline().decode("latin-1")
            comp = primeira.split(";")[0].strip().strip('"')
            if comp > melhor_comp:
                melhor_comp = comp
                melhor_nome = nome
        sus: dict[str, int] = defaultdict(int)
        existentes: dict[str, int] = defaultdict(int)
        with z.open(melhor_nome) as arquivo:
            texto = (linha.decode("latin-1") for linha in arquivo)
            for row in csv.DictReader(texto, delimiter=";"):
                mun = (row.get("IBGE") or "").strip()
                if len(mun) != 6:
                    continue
                sus[mun] += int(row.get("QTDE_SUS") or 0)
                existentes[mun] += int(row.get("QTDE_EXISTENTE") or 0)
    return melhor_comp, sus, existentes


def taxa(num: int, den: int) -> float | None:
    if den <= 0:
        return None
    return round(num / den * 1000, 2)


def por_mil(num: int, pop: int) -> float | None:
    if pop <= 0:
        return None
    return round(num / pop * 1000, 2)


def ler_ripsa(caminho: Path) -> list[dict]:
    with zipfile.ZipFile(caminho) as z:
        texto = z.read(z.namelist()[0]).decode("utf-8")
    linhas = []
    for row in csv.DictReader(texto.splitlines()):
        obitos = float(row["Numerador - Obitos infantis estimados"] if "Obitos infantis" in "".join(row) else row[list(row)[3]])
        # colunas mudam de nome entre os dois arquivos; pega pela posição estável
        valores = list(row.values())
        nascidos = float(valores[4])
        if nascidos <= 0:
            continue
        linhas.append(
            {
                "ano": int(valores[1]),
                "uf_codigo": int(valores[2]),
                "obitos": float(valores[3]),
                "nascidos": nascidos,
            }
        )
    return linhas


def serie_ripsa(linhas: list[dict]) -> dict:
    por_uf: dict[int, list] = defaultdict(list)
    brasil: dict[int, dict] = defaultdict(lambda: {"obitos": 0.0, "nascidos": 0.0})
    for linha in linhas:
        taxa_ano = round(linha["obitos"] / linha["nascidos"] * 1000, 2)
        por_uf[linha["uf_codigo"]].append(
            {
                "ano": linha["ano"],
                "obitos": round(linha["obitos"]),
                "nascidos": round(linha["nascidos"]),
                "taxa": taxa_ano,
            }
        )
        brasil[linha["ano"]]["obitos"] += linha["obitos"]
        brasil[linha["ano"]]["nascidos"] += linha["nascidos"]
    serie_br = []
    for ano in sorted(brasil):
        item = brasil[ano]
        serie_br.append(
            {
                "ano": ano,
                "obitos": round(item["obitos"]),
                "nascidos": round(item["nascidos"]),
                "taxa": round(item["obitos"] / item["nascidos"] * 1000, 2),
            }
        )
    for codigo in por_uf:
        por_uf[codigo].sort(key=lambda x: x["ano"])
    return {"brasil": serie_br, "ufs": por_uf}


def populacao_sidra(caminho: Path) -> dict[str, int]:
    dados = json.loads(caminho.read_text())
    saida = {}
    for serie in dados[0]["resultados"][0]["series"]:
        valor = serie["serie"].get("2025")
        if valor not in (None, "", "...", "-"):
            saida[serie["localidade"]["id"]] = int(valor)
    return saida


def gasto_valor(bloco: dict | None) -> float | None:
    if not bloco or bloco.get("liquidada") is None:
        return None
    return round(float(bloco["liquidada"]), 2)


def ler_aps() -> list[dict]:
    """Para antes de montar a base se o arquivo da atenção primária vier com as equipes em dobro."""
    lista = json.loads((RAW / "aps202610.json").read_text())
    por_estado: dict[str, list[int]] = defaultdict(list)
    for item in lista:
        por_estado[UFS[str(item["coUfIbge"])]].append(item["qtEsf"] or 0)
    if aviso := equipes_repetidas(por_estado):
        raise SystemExit(aviso)
    return lista


def main() -> None:
    aps_lista = ler_aps()
    municipios_ibge = json.loads((RAW / "municipios.json").read_text())
    pop_mun = populacao_sidra(RAW / "pop2025.json")
    pop_uf = populacao_sidra(RAW / "pop2025_uf.json")
    pop_br = populacao_sidra(RAW / "pop2025_br.json")["1"]

    print("lendo óbitos e nascimentos", flush=True)
    validos = {str(mun["id"])[:6] for mun in municipios_ibge}
    mort = {}
    for ano in (2024, 2025):
        infantis, menores, infantis_uf, menores_uf, sem_o = contar_obitos(ano, validos)
        nascidos, nascidos_uf, sem_n = contar_nascidos(ano, validos)
        mort[ano] = {
            "infantis": infantis,
            "menores": menores,
            "nascidos": nascidos,
            "infantis_uf": infantis_uf,
            "menores_uf": menores_uf,
            "nascidos_uf": nascidos_uf,
            "sem_obito": sem_o,
            "sem_nasc": sem_n,
        }
        print(
            f"  {ano}: infantis {sum(infantis.values()) + sum(infantis_uf.values())} "
            f"menores5 {sum(menores.values()) + sum(menores_uf.values())} "
            f"nascidos {sum(nascidos.values()) + sum(nascidos_uf.values())}",
            flush=True,
        )

    print("lendo faixa neonatal e perfil dos nascimentos", flush=True)
    neonatal, pos_neonatal, neonatal_uf, pos_uf = contar_faixa_infantil(validos)
    perfil = contar_perfil_nascidos(validos)
    print(
        f"  neonatal {sum(neonatal.values()) + sum(neonatal_uf.values())} "
        f"pos {sum(pos_neonatal.values()) + sum(pos_uf.values())}",
        flush=True,
    )

    competencia_leitos, leitos_sus, leitos_exist = ler_leitos()
    print("leitos", competencia_leitos, sum(leitos_sus.values()), flush=True)

    aps = {str(item["coMunicipioIbge"]).zfill(6): item for item in aps_lista}

    ripsa_infantil = serie_ripsa(ler_ripsa(RAW / "tmi.zip"))
    ripsa_menores = serie_ripsa(ler_ripsa(RAW / "mm5.zip"))

    gasto_uf = json.loads((RAW / "gasto_uf.json").read_text()) if (RAW / "gasto_uf.json").exists() else {}
    gasto_mun = json.loads((RAW / "gasto_mun.json").read_text()) if (RAW / "gasto_mun.json").exists() else {}

    municipios = []
    por_uf: dict[str, list] = defaultdict(list)
    for mun in municipios_ibge:
        codigo7 = str(mun["id"])
        codigo6 = codigo7[:6]
        sigla, nome_uf, codigo_uf = uf_do_municipio(mun)
        pop = pop_mun.get(codigo7)
        item_aps = aps.get(codigo6)
        registro = {
            "id": codigo7,
            "nome": mun["nome"],
            "uf": sigla,
            "uf_nome": nome_uf,
            "populacao": pop,
            "nascidos_2024": mort[2024]["nascidos"].get(codigo6, 0),
            "nascidos_2025": mort[2025]["nascidos"].get(codigo6, 0),
            "obitos_infantis_2024": mort[2024]["infantis"].get(codigo6, 0),
            "obitos_infantis_2025": mort[2025]["infantis"].get(codigo6, 0),
            "obitos_menores5_2024": mort[2024]["menores"].get(codigo6, 0),
            "obitos_menores5_2025": mort[2025]["menores"].get(codigo6, 0),
            "leitos_sus": leitos_sus.get(codigo6, 0),
            "leitos_existentes": leitos_exist.get(codigo6, 0),
            "aps_cobertura": item_aps.get("qtCobertura") if item_aps else None,
            "aps_populacao": item_aps.get("qtPopulacao") if item_aps else None,
            "aps_capacidade": item_aps.get("qtCapacidadeEquipe") if item_aps else None,
            "aps_esf": item_aps.get("qtEsf") if item_aps else None,
            "gasto_2024": gasto_valor((gasto_mun.get(codigo7) or {}).get("2024")),
            "gasto_2025": gasto_valor((gasto_mun.get(codigo7) or {}).get("2025")),
            "obitos_neonatais_2025": neonatal.get(codigo6, 0),
            "obitos_pos_neonatais_2025": pos_neonatal.get(codigo6, 0),
        }
        detalhe = perfil["mun"].get(codigo6) or {}
        registro["baixo_peso_2025"] = detalhe.get("baixo_peso", 0)
        registro["peso_informado_2025"] = detalhe.get("peso_informado", 0)
        registro["prematuros_2025"] = detalhe.get("prematuros", 0)
        registro["gestacao_informada_2025"] = detalhe.get("gestacao_informada", 0)
        registro["prenatal_7mais_2025"] = detalhe.get("prenatal_7mais", 0)
        registro["consultas_informadas_2025"] = detalhe.get("consultas_informadas", 0)
        registro["cesareas_2025"] = detalhe.get("cesareas", 0)
        registro["parto_informado_2025"] = detalhe.get("parto_informado", 0)
        registro["tmi_2024"] = taxa(registro["obitos_infantis_2024"], registro["nascidos_2024"])
        registro["tmi_2025"] = taxa(registro["obitos_infantis_2025"], registro["nascidos_2025"])
        registro["tm5_2025"] = taxa(registro["obitos_menores5_2025"], registro["nascidos_2025"])
        registro["tmn_2025"] = taxa(registro["obitos_neonatais_2025"], registro["nascidos_2025"])
        registro["baixo_peso_pct_2025"] = proporcao(registro["baixo_peso_2025"], registro["peso_informado_2025"])
        registro["prematuros_pct_2025"] = proporcao(registro["prematuros_2025"], registro["gestacao_informada_2025"])
        registro["prenatal_7mais_pct_2025"] = proporcao(registro["prenatal_7mais_2025"], registro["consultas_informadas_2025"])
        registro["cesareas_pct_2025"] = proporcao(registro["cesareas_2025"], registro["parto_informado_2025"])
        registro["leitos_sus_por_mil"] = por_mil(registro["leitos_sus"], pop or 0)
        if registro["gasto_2025"] is not None and pop:
            registro["gasto_por_habitante_2025"] = round(registro["gasto_2025"] / pop, 2)
        else:
            registro["gasto_por_habitante_2025"] = None
        municipios.append(registro)
        por_uf[sigla].append(registro)

    municipios.sort(key=lambda m: (m["uf"], m["nome"]))

    estados = []
    for codigo, (sigla, nome) in UF_POR_CODIGO.items():
        filhos = por_uf[sigla]
        pop = pop_uf.get(str(codigo))
        uf = f"{codigo:02d}"
        nasc_2025 = sum(m["nascidos_2025"] for m in filhos) + mort[2025]["nascidos_uf"].get(uf, 0)
        nasc_2024 = sum(m["nascidos_2024"] for m in filhos) + mort[2024]["nascidos_uf"].get(uf, 0)
        inf_2025 = sum(m["obitos_infantis_2025"] for m in filhos) + mort[2025]["infantis_uf"].get(uf, 0)
        inf_2024 = sum(m["obitos_infantis_2024"] for m in filhos) + mort[2024]["infantis_uf"].get(uf, 0)
        m5_2025 = sum(m["obitos_menores5_2025"] for m in filhos) + mort[2025]["menores_uf"].get(uf, 0)
        neo_2025 = sum(m["obitos_neonatais_2025"] for m in filhos) + neonatal_uf.get(uf, 0)
        pos_2025 = sum(m["obitos_pos_neonatais_2025"] for m in filhos) + pos_uf.get(uf, 0)
        extra_uf = perfil["uf"].get(uf) or {}
        baixo = sum(m["baixo_peso_2025"] for m in filhos) + extra_uf.get("baixo_peso", 0)
        peso_ok = sum(m["peso_informado_2025"] for m in filhos) + extra_uf.get("peso_informado", 0)
        prematuros = sum(m["prematuros_2025"] for m in filhos) + extra_uf.get("prematuros", 0)
        gestacao_ok = sum(m["gestacao_informada_2025"] for m in filhos) + extra_uf.get("gestacao_informada", 0)
        prenatal = sum(m["prenatal_7mais_2025"] for m in filhos) + extra_uf.get("prenatal_7mais", 0)
        consultas_ok = sum(m["consultas_informadas_2025"] for m in filhos) + extra_uf.get("consultas_informadas", 0)
        cesareas = sum(m["cesareas_2025"] for m in filhos) + extra_uf.get("cesareas", 0)
        parto_ok = sum(m["parto_informado_2025"] for m in filhos) + extra_uf.get("parto_informado", 0)
        sus = sum(m["leitos_sus"] for m in filhos)
        exist = sum(m["leitos_existentes"] for m in filhos)
        cap = sum(m["aps_capacidade"] or 0 for m in filhos)
        pop_aps = sum(m["aps_populacao"] or 0 for m in filhos)
        gastos_mun_2025 = [m["gasto_2025"] for m in filhos if m["gasto_2025"] is not None]
        serie_gasto = []
        for ano in range(2019, 2026):
            valor = gasto_valor((gasto_uf.get(str(codigo)) or {}).get(str(ano)))
            serie_gasto.append({"ano": ano, "liquidada": valor})
        gasto_estado_2025 = gasto_valor((gasto_uf.get(str(codigo)) or {}).get("2025"))
        estados.append(
            {
                "codigo": codigo,
                "sigla": sigla,
                "nome": nome,
                "populacao": pop,
                "municipios": len(filhos),
                "nascidos_2024": nasc_2024,
                "nascidos_2025": nasc_2025,
                "obitos_infantis_2024": inf_2024,
                "obitos_infantis_2025": inf_2025,
                "obitos_menores5_2025": m5_2025,
                "tmi_2024": taxa(inf_2024, nasc_2024),
                "tmi_2025": taxa(inf_2025, nasc_2025),
                "tm5_2025": taxa(m5_2025, nasc_2025),
                "obitos_neonatais_2025": neo_2025,
                "obitos_pos_neonatais_2025": pos_2025,
                "tmn_2025": taxa(neo_2025, nasc_2025),
                "baixo_peso_2025": baixo,
                "peso_informado_2025": peso_ok,
                "baixo_peso_pct_2025": proporcao(baixo, peso_ok),
                "prematuros_2025": prematuros,
                "gestacao_informada_2025": gestacao_ok,
                "prematuros_pct_2025": proporcao(prematuros, gestacao_ok),
                "prenatal_7mais_2025": prenatal,
                "consultas_informadas_2025": consultas_ok,
                "prenatal_7mais_pct_2025": proporcao(prenatal, consultas_ok),
                "cesareas_2025": cesareas,
                "parto_informado_2025": parto_ok,
                "cesareas_pct_2025": proporcao(cesareas, parto_ok),
                "leitos_sus": sus,
                "leitos_existentes": exist,
                "leitos_sus_por_mil": por_mil(sus, pop or 0),
                "aps_cobertura": round(cap / pop_aps * 100, 2) if pop_aps else None,
                "aps_capacidade": cap,
                "gasto_estado_2025": gasto_estado_2025,
                "gasto_estado_por_habitante_2025": round(gasto_estado_2025 / pop, 2) if gasto_estado_2025 and pop else None,
                "gasto_prefeituras_2025": round(sum(gastos_mun_2025), 2) if gastos_mun_2025 else None,
                "prefeituras_com_gasto": len(gastos_mun_2025),
                "serie_gasto_estado": serie_gasto,
                "ripsa_infantil": ripsa_infantil["ufs"].get(codigo, []),
                "ripsa_menores5": ripsa_menores["ufs"].get(codigo, []),
            }
        )

    nasc_br_2025 = sum(e["nascidos_2025"] for e in estados)
    nasc_br_2024 = sum(e["nascidos_2024"] for e in estados)
    inf_br_2025 = sum(e["obitos_infantis_2025"] for e in estados)
    inf_br_2024 = sum(e["obitos_infantis_2024"] for e in estados)
    m5_br_2025 = sum(e["obitos_menores5_2025"] for e in estados)
    sus_br = sum(e["leitos_sus"] for e in estados)
    cap_br = sum(e["aps_capacidade"] or 0 for e in estados)
    pop_aps_br = sum(m["aps_populacao"] or 0 for m in municipios)
    gastos_estado = [e["gasto_estado_2025"] for e in estados if e["gasto_estado_2025"] is not None]
    gastos_pref = [m["gasto_2025"] for m in municipios if m["gasto_2025"] is not None]

    brasil = {
        "populacao": pop_br,
        "municipios": len(municipios),
        "nascidos_2024": nasc_br_2024,
        "nascidos_2025": nasc_br_2025,
        "obitos_infantis_2024": inf_br_2024,
        "obitos_infantis_2025": inf_br_2025,
        "obitos_menores5_2025": m5_br_2025,
        "tmi_2024": taxa(inf_br_2024, nasc_br_2024),
        "tmi_2025": taxa(inf_br_2025, nasc_br_2025),
        "tm5_2025": taxa(m5_br_2025, nasc_br_2025),
        "obitos_neonatais_2025": sum(e["obitos_neonatais_2025"] for e in estados),
        "obitos_pos_neonatais_2025": sum(e["obitos_pos_neonatais_2025"] for e in estados),
        "tmn_2025": taxa(sum(e["obitos_neonatais_2025"] for e in estados), nasc_br_2025),
        "baixo_peso_2025": sum(e["baixo_peso_2025"] for e in estados),
        "peso_informado_2025": sum(e["peso_informado_2025"] for e in estados),
        "baixo_peso_pct_2025": proporcao(sum(e["baixo_peso_2025"] for e in estados), sum(e["peso_informado_2025"] for e in estados)),
        "prematuros_2025": sum(e["prematuros_2025"] for e in estados),
        "gestacao_informada_2025": sum(e["gestacao_informada_2025"] for e in estados),
        "prematuros_pct_2025": proporcao(sum(e["prematuros_2025"] for e in estados), sum(e["gestacao_informada_2025"] for e in estados)),
        "prenatal_7mais_2025": sum(e["prenatal_7mais_2025"] for e in estados),
        "consultas_informadas_2025": sum(e["consultas_informadas_2025"] for e in estados),
        "prenatal_7mais_pct_2025": proporcao(sum(e["prenatal_7mais_2025"] for e in estados), sum(e["consultas_informadas_2025"] for e in estados)),
        "cesareas_2025": sum(e["cesareas_2025"] for e in estados),
        "parto_informado_2025": sum(e["parto_informado_2025"] for e in estados),
        "cesareas_pct_2025": proporcao(sum(e["cesareas_2025"] for e in estados), sum(e["parto_informado_2025"] for e in estados)),
        "leitos_sus": sus_br,
        "leitos_existentes": sum(e["leitos_existentes"] for e in estados),
        "leitos_sus_por_mil": por_mil(sus_br, pop_br),
        "leitos_competencia": competencia_leitos,
        "aps_competencia": "10/2026",
        "aps_cobertura": round(cap_br / pop_aps_br * 100, 2) if pop_aps_br else None,
        "gasto_estados_2025": round(sum(gastos_estado), 2) if gastos_estado else None,
        "gasto_prefeituras_2025": round(sum(gastos_pref), 2) if gastos_pref else None,
        "estados_com_gasto": len(gastos_estado),
        "prefeituras_com_gasto": len(gastos_pref),
        "ripsa_infantil": ripsa_infantil["brasil"],
        "ripsa_menores5": ripsa_menores["brasil"],
        "obitos_sem_municipio_2025": mort[2025]["sem_obito"],
        "nascidos_sem_municipio_2025": mort[2025]["sem_nasc"],
    }

    SAIDA.mkdir(parents=True, exist_ok=True)
    painel = {
        "gerado_em": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "brasil": brasil,
        "estados": estados,
    }
    (SAIDA / "painel.json").write_text(json.dumps(painel, ensure_ascii=False, separators=(",", ":")))
    (SAIDA / "municipios.json").write_text(json.dumps(municipios, ensure_ascii=False, separators=(",", ":")))
    print(f"municipios {len(municipios)} estados {len(estados)} tmi 2025 {brasil['tmi_2025']}", flush=True)


if __name__ == "__main__":
    main()
