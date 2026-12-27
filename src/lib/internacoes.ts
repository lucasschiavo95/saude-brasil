import internacoesJson from "@/data/internacoes.json";

export type GrupoInternacao = {
  id: string;
  nome: string;
  cid: string;
};

export type LugarInternacoes = {
  internacoes_2024: number;
  internacoes_2025: number;
  obitos_2024: number;
  obitos_2025: number;
  dias_2024: number;
  dias_2025: number;
  valor_2024: number;
  valor_2025: number;
  grupos_2024: Record<string, number>;
  grupos_2025: Record<string, number>;
};

type BaseInternacoes = {
  fonte: string;
  grupos: GrupoInternacao[];
  sem_municipio_2024: number;
  sem_municipio_2025: number;
  so_estado_2024: number;
  so_estado_2025: number;
  brasil: LugarInternacoes;
  estados: Record<string, LugarInternacoes>;
  municipios: Record<string, LugarInternacoes>;
};

export const internacoes = internacoesJson as BaseInternacoes;

export function internacoesDoEstado(sigla: string): LugarInternacoes | undefined {
  return internacoes.estados[sigla.toUpperCase()];
}

export function internacoesDoMunicipio(id: string): LugarInternacoes | undefined {
  return internacoes.municipios[id];
}

export function gruposDeInternacao(lugar: LugarInternacoes, ano: 2024 | 2025) {
  const grupos = ano === 2025 ? lugar.grupos_2025 : lugar.grupos_2024;
  return internacoes.grupos
    .map((grupo) => ({ grupo, internacoes: grupos[grupo.id] ?? 0 }))
    .sort((a, b) => b.internacoes - a.internacoes);
}

export function mediaDePermanencia(lugar: LugarInternacoes, ano: 2024 | 2025): number | null {
  const total = ano === 2025 ? lugar.internacoes_2025 : lugar.internacoes_2024;
  const dias = ano === 2025 ? lugar.dias_2025 : lugar.dias_2024;
  if (!total) return null;
  return dias / total;
}

export function mortalidadeHospitalar(lugar: LugarInternacoes, ano: 2024 | 2025): number | null {
  const total = ano === 2025 ? lugar.internacoes_2025 : lugar.internacoes_2024;
  const obitos = ano === 2025 ? lugar.obitos_2025 : lugar.obitos_2024;
  if (!total) return null;
  return (obitos / total) * 100;
}
