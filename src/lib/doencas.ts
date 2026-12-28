import doencasJson from "@/data/doencas.json";

export type GrupoCausa = {
  id: string;
  nome: string;
  cid: string;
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
};

type BaseDoencas = {
  atualizacao_dengue: string;
  atualizacao_arboviroses: string;
  descartados_2024: number;
  descartados_2025: number;
  grupos: GrupoCausa[];
  brasil: LugarDoencas;
  estados: Record<string, LugarDoencas>;
  municipios: Record<string, LugarDoencas>;
};

export const doencas = doencasJson as BaseDoencas;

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
