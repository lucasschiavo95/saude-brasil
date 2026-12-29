import { municipios, municipiosDaUf, painel } from "@/lib/dados";
import { doEstado } from "@/lib/lugares";
import type { Estado, Municipio } from "@/lib/tipos";

export type LinhaComparacao = {
  chave: string;
  nome: string;
  href: string;
  populacao: number | null;
  nascidos_2025: number;
  obitos_infantis_2025: number;
  tmi_2025: number | null;
  tmn_2025: number | null;
  tm5_2025: number | null;
  baixo_peso_pct_2025: number | null;
  cesareas_pct_2025: number | null;
  leitos_sus_por_mil: number | null;
  aps_cobertura: number | null;
  gasto_municipal_por_habitante: number | null;
};

export function porHabitante(valor: number | null | undefined, populacao: number | null | undefined): number | null {
  if (valor === null || valor === undefined || !populacao) return null;
  return valor / populacao;
}

export function linhaMunicipio(municipio: Municipio): LinhaComparacao {
  return {
    chave: municipio.id,
    nome: `${municipio.nome} (${municipio.uf})`,
    href: `/municipio/${municipio.id}`,
    populacao: municipio.populacao,
    nascidos_2025: municipio.nascidos_2025,
    obitos_infantis_2025: municipio.obitos_infantis_2025,
    tmi_2025: municipio.tmi_2025,
    tmn_2025: municipio.tmn_2025,
    tm5_2025: municipio.tm5_2025,
    baixo_peso_pct_2025: municipio.baixo_peso_pct_2025,
    cesareas_pct_2025: municipio.cesareas_pct_2025,
    leitos_sus_por_mil: municipio.leitos_sus_por_mil,
    aps_cobertura: municipio.aps_cobertura,
    gasto_municipal_por_habitante: municipio.gasto_por_habitante_2025,
  };
}

export function linhaEstado(estado: Estado): LinhaComparacao {
  return {
    chave: estado.sigla,
    nome: estado.nome,
    href: `/uf/${estado.sigla.toLowerCase()}`,
    populacao: estado.populacao,
    nascidos_2025: estado.nascidos_2025,
    obitos_infantis_2025: estado.obitos_infantis_2025,
    tmi_2025: estado.tmi_2025,
    tmn_2025: estado.tmn_2025,
    tm5_2025: estado.tm5_2025,
    baixo_peso_pct_2025: estado.baixo_peso_pct_2025,
    cesareas_pct_2025: estado.cesareas_pct_2025,
    leitos_sus_por_mil: estado.leitos_sus_por_mil,
    aps_cobertura: estado.aps_cobertura,
    gasto_municipal_por_habitante: porHabitante(estado.gasto_prefeituras_2025, estado.populacao),
  };
}

export function linhaBrasil(): LinhaComparacao {
  const brasil = painel.brasil;
  return {
    chave: "BR",
    nome: "Brasil",
    href: "/",
    populacao: brasil.populacao,
    nascidos_2025: brasil.nascidos_2025,
    obitos_infantis_2025: brasil.obitos_infantis_2025,
    tmi_2025: brasil.tmi_2025,
    tmn_2025: brasil.tmn_2025,
    tm5_2025: brasil.tm5_2025,
    baixo_peso_pct_2025: brasil.baixo_peso_pct_2025,
    cesareas_pct_2025: brasil.cesareas_pct_2025,
    leitos_sus_por_mil: brasil.leitos_sus_por_mil,
    aps_cobertura: brasil.aps_cobertura,
    gasto_municipal_por_habitante: porHabitante(brasil.gasto_prefeituras_2025, brasil.populacao),
  };
}

export function posicaoNoEstado(municipio: Municipio): { posicao: number; total: number } | null {
  if (municipio.nascidos_2025 < 300 || municipio.tmi_2025 === null) return null;
  const ranking = municipiosDaUf(municipio.uf)
    .filter((item) => item.nascidos_2025 >= 300 && item.tmi_2025 !== null)
    .sort((a, b) => (b.tmi_2025 ?? -1) - (a.tmi_2025 ?? -1) || a.nome.localeCompare(b.nome, "pt-BR"));
  const indice = ranking.findIndex((item) => item.id === municipio.id);
  if (indice < 0) return null;
  return { posicao: indice + 1, total: ranking.length };
}

export function frasePosicao(municipio: Municipio, estado: Estado | undefined): string | null {
  const posicao = posicaoNoEstado(municipio);
  if (!posicao || !estado) return null;
  return `Entre os municípios ${doEstado(estado.sigla, estado.nome)} com pelo menos 300 nascidos vivos, esta taxa é a ${posicao.posicao}ª maior de ${posicao.total}.`;
}

export function cidadesParecidas(municipio: Municipio, limite = 5): Municipio[] {
  if (!municipio.populacao) return [];
  return municipiosDaUf(municipio.uf)
    .filter((item) => item.id !== municipio.id && item.populacao)
    .sort((a, b) => Math.abs((a.populacao ?? 0) - municipio.populacao!) - Math.abs((b.populacao ?? 0) - municipio.populacao!))
    .slice(0, limite);
}

export function lugarPorChave(chave: string): LinhaComparacao | null {
  const limpa = chave.trim();
  if (!limpa) return null;
  if (limpa.toUpperCase() === "BR") return linhaBrasil();
  const estado = painel.estados.find((item) => item.sigla === limpa.toUpperCase());
  if (estado) return linhaEstado(estado);
  const municipio = municipios.find((item) => item.id === limpa);
  return municipio ? linhaMunicipio(municipio) : null;
}
