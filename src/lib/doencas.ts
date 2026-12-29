import doencasJson from "@/data/doencas.json";

export type GrupoCausa = {
  id: string;
  nome: string;
  cid: string;
};

export type IndicadoresSinan = {
  notificacoes_2024: number | null;
  notificacoes_2025: number | null;
  confirmados_2024: number | null;
  confirmados_2025: number | null;
  obitos_2024: number | null;
  obitos_2025: number | null;
  /** 2024 contado só até o último mês completo do arquivo de 2025. */
  notificacoes_2024_periodo?: number | null;
};

export type IndicadoresHivAids = {
  hiv_2023: number;
  hiv_2024: number;
  aids_2023: number;
  aids_2024: number;
  hiv_2023_periodo: number;
  hiv_2024_periodo: number;
  aids_2023_periodo: number;
  aids_2024_periodo: number;
};

export type DoencaSinan = {
  id: string;
  nome: string;
  arquivo: string;
  status_2024: "final" | "preliminar";
  status_2025: "final" | "preliminar";
  campo_confirmacao?: string;
  valor_confirmacao?: string;
  campo_obito?: string;
  valor_obito?: string;
  /** Último mês completo do arquivo de 2025, quando ele não cobre o ano todo. */
  mes_final_2025?: number;
  /** O campo registra óbito durante o tratamento, por qualquer causa. */
  obito_qualquer_causa?: boolean;
  /** Na região amazônica a doença é notificada em outro sistema. */
  sem_amazonia?: boolean;
};

export type LugarDoencas = {
  obitos_2024: number;
  obitos_2025: number;
  causas_2024: Record<string, number>;
  causas_2025: Record<string, number>;
  dengue_provaveis_2024: number;
  dengue_provaveis_2025: number;
  dengue_confirmados_2024: number;
  dengue_confirmados_2025: number;
  dengue_alarme_ou_grave_2024: number;
  dengue_alarme_ou_grave_2025: number;
  dengue_obitos_2024: number;
  dengue_obitos_2025: number;
  chikungunya_provaveis_2024: number;
  chikungunya_provaveis_2025: number;
  chikungunya_confirmados_2024: number;
  chikungunya_confirmados_2025: number;
  chikungunya_obitos_2024: number;
  chikungunya_obitos_2025: number;
  zika_provaveis_2024: number;
  zika_provaveis_2025: number;
  zika_confirmados_2024: number;
  zika_confirmados_2025: number;
  zika_obitos_2024: number;
  zika_obitos_2025: number;
  sinan: Record<string, IndicadoresSinan>;
  sinan_hiv_aids: IndicadoresHivAids;
};

export type CatalogoSinan = Pick<BaseDoencas, "sinan_doencas" | "sinan_extracao" | "sinan_hiv_aids_metadados">;

type BaseDoencas = {
  atualizacao_dengue: string;
  atualizacao_chikungunya: string;
  atualizacao_zika: string;
  sinan_extracao: string;
  sinan_doencas: DoencaSinan[];
  sinan_hiv_aids_metadados: {
    extracao: string;
    status_2023: "final" | "preliminar";
    status_2024: "final" | "preliminar";
    mes_final_2024: number;
    descricao: string;
  };
  descartados_2024: number;
  descartados_2025: number;
  grupos: GrupoCausa[];
  brasil: LugarDoencas;
  estados: Record<string, LugarDoencas>;
  municipios: Record<string, LugarDoencas>;
};

export const doencas = doencasJson as BaseDoencas;

export const catalogoSinan: CatalogoSinan = {
  sinan_doencas: doencas.sinan_doencas,
  sinan_extracao: doencas.sinan_extracao,
  sinan_hiv_aids_metadados: doencas.sinan_hiv_aids_metadados,
};

export function doencasDoEstado(sigla: string): LugarDoencas | undefined {
  return doencas.estados[sigla.toUpperCase()];
}

export function doencasDoMunicipio(id: string): LugarDoencas | undefined {
  return doencas.municipios[id];
}

export function causasOrdenadas(lugar: LugarDoencas, ano: 2024 | 2025): { grupo: GrupoCausa; obitos: number }[] {
  const causas = ano === 2025 ? lugar.causas_2025 : lugar.causas_2024;
  return doencas.grupos
    .map((grupo) => ({ grupo, obitos: causas[grupo.id] ?? 0 }))
    .sort((a, b) => b.obitos - a.obitos || a.grupo.nome.localeCompare(b.grupo.nome, "pt-BR"));
}
