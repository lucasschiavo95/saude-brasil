#!/usr/bin/env python3
"""Confere a base inteira: ausências, repetições, somas, taxas e períodos de todos os lugares.

testar_dados.py compara com totais oficiais e números conhecidos. Este arquivo procura o erro
silencioso que uma atualização pode trazer, sem depender de um valor escrito à mão.
"""

from __future__ import annotations

import json
import re
import sys
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
UFS = {
    "11": "RO", "12": "AC", "13": "AM", "14": "RR", "15": "PA", "16": "AP", "17": "TO",
    "21": "MA", "22": "PI", "23": "CE", "24": "RN", "25": "PB", "26": "PE", "27": "AL",
    "28": "SE", "29": "BA", "31": "MG", "32": "ES", "33": "RJ", "35": "SP", "41": "PR",
    "42": "SC", "43": "RS", "50": "MS", "51": "MT", "52": "GO", "53": "DF",
}
MESES = (
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
)
# Campo que pode vir vazio, e em quantos municípios no máximo.
VAZIOS_ACEITOS = {
    "aps_cobertura": 5, "aps_populacao": 5, "aps_capacidade": 5, "aps_esf": 5,
    "gasto_2024": 120, "gasto_2025": 120, "gasto_por_habitante_2025": 120,
    "tmi_2024": 5, "tmi_2025": 5, "tm5_2025": 5, "tmn_2025": 5,
    "baixo_peso_pct_2025": 5, "prematuros_pct_2025": 5, "prenatal_7mais_pct_2025": 5, "cesareas_pct_2025": 5,
}
# taxa, numerador, denominador, fator, casas
TAXAS = (
    ("tmi_2024", "obitos_infantis_2024", "nascidos_2024", 1000, 2),
    ("tmi_2025", "obitos_infantis_2025", "nascidos_2025", 1000, 2),
    ("tmn_2025", "obitos_neonatais_2025", "nascidos_2025", 1000, 2),
    ("tm5_2025", "obitos_menores5_2025", "nascidos_2025", 1000, 2),
    ("baixo_peso_pct_2025", "baixo_peso_2025", "peso_informado_2025", 100, 1),
    ("prematuros_pct_2025", "prematuros_2025", "gestacao_informada_2025", 100, 1),
    ("prenatal_7mais_pct_2025", "prenatal_7mais_2025", "consultas_informadas_2025", 100, 1),
    ("cesareas_pct_2025", "cesareas_2025", "parto_informado_2025", 100, 1),
    ("leitos_sus_por_mil", "leitos_sus", "populacao", 1000, 2),
    ("aps_cobertura", "aps_capacidade", "aps_populacao", 100, 2),
    ("gasto_por_habitante_2025", "gasto_2025", "populacao", 1, 2),
    ("gasto_estado_por_habitante_2025", "gasto_estado_2025", "populacao", 1, 2),
)
# A parte nunca passa do todo.
PARTES = (
    ("obitos_neonatais_2025", "obitos_infantis_2025"), ("obitos_infantis_2025", "obitos_menores5_2025"),
    ("baixo_peso_2025", "peso_informado_2025"), ("peso_informado_2025", "nascidos_2025"),
    ("prematuros_2025", "gestacao_informada_2025"), ("gestacao_informada_2025", "nascidos_2025"),
    ("prenatal_7mais_2025", "consultas_informadas_2025"), ("consultas_informadas_2025", "nascidos_2025"),
    ("cesareas_2025", "parto_informado_2025"), ("parto_informado_2025", "nascidos_2025"),
    ("leitos_sus", "leitos_existentes"),
)


def folhas(objeto: dict, prefixo: str = ""):
    for chave, valor in objeto.items():
        if isinstance(valor, dict):
            yield from folhas(valor, f"{prefixo}{chave}.")
        else:
            yield prefixo + chave, valor


def carregar() -> dict:
    ler = lambda nome: json.loads((RAIZ / "src" / "data" / nome).read_text(encoding="utf-8"))
    return {
        "painel": ler("painel.json"),
        "municipios": ler("municipios.json"),
        "doencas": ler("doencas.json"),
        "internacoes": ler("internacoes.json"),
        "fontes": (RAIZ / "src" / "lib" / "fontes.ts").read_text(encoding="utf-8"),
        "leiame": (RAIZ / "README.md").read_text(encoding="utf-8"),
    }


def lugares(bases: dict):
    yield "Brasil", bases["painel"]["brasil"]
    for estado in bases["painel"]["estados"]:
        yield estado["sigla"], estado
    for municipio in bases["municipios"]:
        yield f"{municipio['nome']} ({municipio['uf']})", municipio


def cadastro(bases: dict):
    """Lugares repetidos, faltando ou no estado errado."""
    municipios = bases["municipios"]
    ids = [m["id"] for m in municipios]
    siglas = [e["sigla"] for e in bases["painel"]["estados"]]
    if len(ids) != len(set(ids)):
        yield "há código de município repetido"
    if len(municipios) != len({(m["uf"], m["nome"]) for m in municipios}):
        yield "há município com o mesmo nome no mesmo estado"
    if sorted(siglas) != sorted(UFS.values()):
        yield "a lista de estados não tem as 27 siglas, uma vez cada"
    for municipio in municipios:
        if not re.fullmatch(r"\d{7}", municipio["id"]) or UFS.get(municipio["id"][:2]) != municipio["uf"]:
            yield f"{municipio['nome']}: o código {municipio['id']} não é de {municipio['uf']}"
    for nome in ("doencas", "internacoes"):
        if set(bases[nome]["municipios"]) != set(ids):
            yield f"{nome}: a lista de municípios não é a mesma do painel"
        if set(bases[nome]["estados"]) != set(siglas):
            yield f"{nome}: a lista de estados não é a mesma do painel"


def ausencias(bases: dict):
    """Campo que sumiu, veio vazio ou veio negativo."""
    campos = set(bases["municipios"][0])
    vazios: dict[str, int] = {}
    for nome, lugar in lugares(bases):
        for campo, valor in lugar.items():
            if isinstance(valor, float) and valor != valor:
                yield f"{nome}: {campo} não é um número"
            elif isinstance(valor, (int, float)) and valor < 0:
                yield f"{nome}: {campo} negativo"
        if not lugar.get("populacao"):
            yield f"{nome}: sem população"
    for municipio in bases["municipios"]:
        if set(municipio) != campos:
            yield f"{municipio['nome']}: campos diferentes dos outros municípios"
        for campo, valor in municipio.items():
            if valor is None:
                vazios[campo] = vazios.get(campo, 0) + 1
    for campo, quantos in vazios.items():
        if quantos > VAZIOS_ACEITOS.get(campo, 0):
            yield f"{campo}: vazio em {quantos} municípios; o aceito é {VAZIOS_ACEITOS.get(campo, 0)}"
    for nome in ("doencas", "internacoes"):
        base = bases[nome]
        modelo = {campo for campo, _ in folhas(base["brasil"])}
        for grupo in ("estados", "municipios"):
            for chave, lugar in base[grupo].items():
                itens = dict(folhas(lugar))
                if set(itens) != modelo:
                    yield f"{nome} {chave}: campos diferentes dos do Brasil"
                if any(valor is not None and valor < 0 for valor in itens.values()):
                    yield f"{nome} {chave}: número negativo"


def comparar_somas(nome: str, brasil: dict, estados: dict, municipios: dict):
    """Município ≤ estado ≤ Brasil em todo campo, com pouca sobra sem município."""
    somas: dict[str, dict[str, float]] = {sigla: {} for sigla in estados}
    for codigo, lugar in municipios.items():
        soma = somas[UFS[codigo[:2]]]
        for campo, valor in lugar.items():
            soma[campo] = soma.get(campo, 0) + (valor or 0)
    for sigla, estado in estados.items():
        for campo, valor in estado.items():
            if valor is None or campo not in somas[sigla]:
                continue
            sobra = valor - somas[sigla][campo]
            if sobra < -0.01:
                yield f"{nome} {sigla} {campo}: a soma dos municípios passa do estado em {-sobra:.0f}"
            # Há registro que chega só com o estado: no máximo 3,7% num campo, nas bases de 2024 e 2025.
            elif sobra > max(20, valor * 0.05):
                yield f"{nome} {sigla} {campo}: {sobra:.0f} registros sem município, mais de 5%"
            elif sigla == "DF" and sobra > 0.01:
                yield f"{nome} DF {campo}: Brasília e o Distrito Federal são o mesmo lugar e diferem em {sobra:.0f}"
    for campo, valor in brasil.items():
        partes = [estado.get(campo) for estado in estados.values()]
        if valor is None or all(parte is None for parte in partes):
            continue
        sobra = valor - sum(parte or 0 for parte in partes)
        # Malária: os registros sem estado pesam mais, porque nove estados ficam de fora.
        limite = 0.08 if ".malaria." in campo else 0.001
        if sobra < -0.01:
            yield f"{nome} {campo}: a soma dos estados passa do Brasil em {-sobra:.0f}"
        elif sobra > max(5, valor * limite):
            yield f"{nome} {campo}: {sobra:.0f} registros do Brasil sem estado"


def somas(bases: dict):
    taxas = {taxa for taxa, *_ in TAXAS}

    def contagens(lugar: dict) -> dict:
        return {
            campo: valor for campo, valor in lugar.items()
            if campo not in taxas and campo != "codigo" and isinstance(valor, (int, float))
        }

    painel = bases["painel"]
    estados = {e["sigla"]: contagens(e) for e in painel["estados"]}
    municipios = {m["id"]: contagens(m) for m in bases["municipios"]}
    for estado in estados.values():
        estado.pop("municipios", None)
    brasil = contagens(painel["brasil"])
    brasil.pop("municipios", None)
    yield from comparar_somas("painel", brasil, estados, municipios)
    prefeituras = sum(m["gasto_2025"] or 0 for m in bases["municipios"])
    if abs(prefeituras - painel["brasil"]["gasto_prefeituras_2025"]) > 1:
        yield "o gasto das prefeituras não fecha com o Brasil"
    for nome in ("doencas", "internacoes"):
        base = bases[nome]
        yield from comparar_somas(
            nome,
            dict(folhas(base["brasil"])),
            {sigla: dict(folhas(lugar)) for sigla, lugar in base["estados"].items()},
            {codigo: dict(folhas(lugar)) for codigo, lugar in base["municipios"].items()},
        )


def taxas(bases: dict):
    """Refaz cada taxa a partir do numerador e do denominador guardados."""
    for nome, lugar in lugares(bases):
        for taxa, numerador, denominador, fator, casas in TAXAS:
            if not {taxa, numerador, denominador} <= set(lugar):
                continue
            base, conta = lugar[denominador], lugar[numerador]
            if not base or conta is None:
                if lugar[taxa] is not None:
                    yield f"{nome}: {taxa} sem denominador"
            elif lugar[taxa] is None:
                yield f"{nome}: falta {taxa}"
            # A atenção primária vem do Ministério com a segunda casa cortada, e não arredondada.
            elif abs(conta / base * fator - lugar[taxa]) > 10**-casas * 1.01:
                yield f"{nome}: {taxa} é {lugar[taxa]}, e a conta dá {conta / base * fator:.{casas}f}"
        for parte, todo in PARTES:
            if (lugar[parte] or 0) > (lugar[todo] or 0):
                yield f"{nome}: {parte} passa de {todo}"


def partes(bases: dict):
    """Grupos que têm de fechar com o total, em cada lugar."""
    for grupo in ("brasil", "estados", "municipios"):
        doencas, internacoes = bases["doencas"][grupo], bases["internacoes"][grupo]
        chaves = ["Brasil"] if grupo == "brasil" else list(doencas)
        for chave in chaves:
            lugar = doencas if grupo == "brasil" else doencas[chave]
            internacao = internacoes if grupo == "brasil" else internacoes[chave]
            for ano in (2024, 2025):
                if sum(lugar[f"causas_{ano}"].values()) != lugar[f"obitos_{ano}"]:
                    yield f"{chave}: as causas de morte de {ano} não fecham com os óbitos"
                if sum(internacao[f"grupos_{ano}"].values()) != internacao[f"internacoes_{ano}"]:
                    yield f"{chave}: os diagnósticos de {ano} não fecham com as internações"
                if internacao[f"obitos_{ano}"] > internacao[f"internacoes_{ano}"]:
                    yield f"{chave}: mais óbitos do que internações em {ano}"
                for doenca in ("dengue", "chikungunya", "zika"):
                    if lugar[f"{doenca}_confirmados_{ano}"] > lugar[f"{doenca}_provaveis_{ano}"]:
                        yield f"{chave}: {doenca} com mais confirmados do que prováveis em {ano}"
                for doenca, numeros in lugar["sinan"].items():
                    total = numeros[f"notificacoes_{ano}"]
                    for campo in (f"confirmados_{ano}", f"obitos_{ano}"):
                        if total is not None and (numeros[campo] or 0) > total:
                            yield f"{chave}: {doenca} com {campo} acima das notificações"
            for doenca, numeros in lugar["sinan"].items():
                if (numeros.get("notificacoes_2024_periodo") or 0) > (numeros["notificacoes_2024"] or 0):
                    yield f"{chave}: {doenca} com o período de 2024 maior do que o ano"
            hiv = lugar["sinan_hiv_aids"]
            for campo in ("hiv_2023", "hiv_2024", "aids_2023", "aids_2024"):
                if hiv[f"{campo}_periodo"] > hiv[campo]:
                    yield f"{chave}: {campo} com o período maior do que o ano"


def arquivo_incompleto(bases: dict):
    """Um arquivo que ainda não cobre o ano aparece como queda grande e geral de um ano para o outro."""
    painel, doencas, internacoes = bases["painel"], bases["doencas"], bases["internacoes"]
    for estado in painel["estados"]:
        sigla = estado["sigla"]
        for nome, antes, depois in (
            ("nascidos vivos", estado["nascidos_2024"], estado["nascidos_2025"]),
            ("óbitos", doencas["estados"][sigla]["obitos_2024"], doencas["estados"][sigla]["obitos_2025"]),
            ("internações", internacoes["estados"][sigla]["internacoes_2024"], internacoes["estados"][sigla]["internacoes_2025"]),
        ):
            if not 0.8 <= depois / antes <= 1.25:
                yield f"{sigla}: {nome} foram de {antes} para {depois}; confira se o arquivo cobre o ano todo"
    config = {doenca["id"]: doenca for doenca in doencas["sinan_doencas"]}
    for doenca, numeros in doencas["brasil"]["sinan"].items():
        parcial = config[doenca].get("mes_final_2025")
        antes = numeros["notificacoes_2024_periodo" if parcial else "notificacoes_2024"]
        # Doença que vem em surtos, como a coqueluche, varia mais. Abaixo da metade, é o arquivo.
        if numeros["notificacoes_2025"] < antes * 0.55:
            yield f"{doenca}: 2025 tem {numeros['notificacoes_2025']} notificações, e 2024 tinha {antes}; o arquivo cobre o ano?"
        if parcial and not 1 <= parcial <= 11:
            yield f"{doenca}: mes_final_2025 inválido"


def equipes_repetidas(por_estado: dict[str, list[int]]) -> str | None:
    """Se o arquivo conta cada equipe duas vezes, nenhuma cidade fica com número ímpar de equipes.

    Aconteceu na fonte em dezembro de 2026, com a competência de outubro.
    """
    suspeitos = [
        sigla for sigla, equipes in sorted(por_estado.items())
        if len(equipes) >= 15 and not any(quantidade % 2 for quantidade in equipes)
    ]
    if suspeitos:
        return (
            f"atenção primária: nenhuma cidade com número ímpar de equipes em {', '.join(suspeitos)}; "
            "a fonte parece contar cada equipe duas vezes. Compare com o mês anterior antes de usar"
        )
    return None


def atencao_primaria(bases: dict):
    por_estado: dict[str, list[int]] = {}
    for municipio in bases["municipios"]:
        por_estado.setdefault(municipio["uf"], []).append(municipio["aps_esf"] or 0)
    if aviso := equipes_repetidas(por_estado):
        yield aviso
    # A cidade pequena passa muito de 100%. O país fica perto de 100% e muda pouco de um mês para outro.
    cobertura = bases["painel"]["brasil"]["aps_cobertura"]
    if not 80 <= cobertura <= 125:
        yield f"atenção primária: cobertura de {cobertura}% no Brasil, fora do esperado; confira a fonte"


def dia(texto: str) -> date | None:
    achado = re.fullmatch(r"(\d{1,2}) de (\S+) de (\d{4})", texto)
    return date(int(achado[3]), MESES.index(achado[2]) + 1, int(achado[1])) if achado and achado[2] in MESES else None


def periodos(bases: dict):
    """Datas de referência válidas e iguais nos dados, no site e no README."""
    doencas, painel = bases["doencas"], bases["painel"]
    no_site = dict(re.findall(r'export const (atualizacao\w+) = "([^"]+)"', bases["fontes"]))
    datas = {
        "dengue": doencas["atualizacao_dengue"],
        "chikungunya": doencas["atualizacao_chikungunya"],
        "zika": doencas["atualizacao_zika"],
        "Sinan": doencas["sinan_extracao"],
        "HIV e aids": doencas["sinan_hiv_aids_metadados"]["extracao"],
        "óbitos e nascimentos": no_site.get("atualizacaoVital2025", ""),
    }
    for nome, texto in datas.items():
        if dia(texto) is None:
            yield f"{nome}: data de referência inválida, “{texto}”"
        elif dia(texto) > date.today():
            yield f"{nome}: data de referência no futuro, {texto}"
        elif nome != "HIV e aids" and texto not in bases["leiame"]:
            yield f"{nome}: o README não traz a data {texto}"
    for constante, nome in (("atualizacaoDengue", "dengue"), ("atualizacaoChikungunya", "chikungunya"), ("atualizacaoZika", "zika")):
        if no_site.get(constante) != datas[nome]:
            yield f"{nome}: o site diz {no_site.get(constante)}, e os dados dizem {datas[nome]}"
    consulta = re.search(r"arquivos consultados em (\d+ de \S+ de \d{4})", bases["leiame"])
    if not consulta or consulta[1] != doencas["sinan_extracao"]:
        yield "a data de consulta do Sinan no README é diferente da dos dados"
    if date.fromisoformat(painel["gerado_em"]) > date.today():
        yield "a data em que a base foi montada está no futuro"
    if not re.fullmatch(r"20\d{2}(0[1-9]|1[0-2])", painel["brasil"]["leitos_competencia"]):
        yield "competência dos leitos inválida"
    if not re.fullmatch(r"(0[1-9]|1[0-2])/20\d{2}", painel["brasil"]["aps_competencia"]):
        yield "competência da atenção primária inválida"
    for lugar in (painel["brasil"], *painel["estados"]):
        nome = lugar.get("sigla", "Brasil")
        for serie in ("ripsa_infantil", "ripsa_menores5", "serie_gasto_estado"):
            anos = [ponto["ano"] for ponto in lugar.get(serie, [])]
            if anos and anos != list(range(anos[0], anos[0] + len(anos))):
                yield f"{nome}: a série {serie} tem ano faltando ou repetido"


CONFERENCIAS = (cadastro, ausencias, somas, taxas, partes, arquivo_incompleto, atencao_primaria, periodos)


def conferir(bases: dict) -> list[str]:
    # Lista de lugares errada derruba as contas seguintes; nesse caso, mostra só ela.
    return list(cadastro(bases)) or [erro for conferencia in CONFERENCIAS[1:] for erro in conferencia(bases)]


def main() -> None:
    bases = carregar()
    erros = conferir(bases)
    for erro in erros[:40]:
        print("-", erro)
    if erros:
        sys.exit(f"{len(erros)} problemas de integridade")
    print(f"ok: Brasil, {len(bases['painel']['estados'])} estados e {len(bases['municipios'])} municípios íntegros")


if __name__ == "__main__":
    main()
