export type PontoRipsa = {
  ano: number;
  obitos: number;
  nascidos: number;
  taxa: number | null;
};

export type Estado = {
  codigo: number;
  sigla: string;
  nome: string;
  populacao: number | null;
  municipios: number;
  nascidos_2024: number;
  nascidos_2025: number;
  obitos_infantis_2024: number;
  obitos_infantis_2025: number;
  obitos_menores5_2025: number;
  tmi_2024: number | null;
  tmi_2025: number | null;
  tm5_2025: number | null;
  leitos_sus: number;
  leitos_existentes: number;
  leitos_sus_por_mil: number | null;
  aps_cobertura: number | null;
  aps_capacidade: number;
  gasto_estado_2025: number | null;
  gasto_estado_por_habitante_2025: number | null;
  gasto_prefeituras_2025: number | null;
  prefeituras_com_gasto: number;
  serie_gasto_estado: { ano: number; liquidada: number | null }[];
  ripsa_infantil: PontoRipsa[];
  ripsa_menores5: PontoRipsa[];
};

export type Municipio = {
  id: string;
  nome: string;
  uf: string;
  uf_nome: string;
  populacao: number | null;
  nascidos_2024: number;
  nascidos_2025: number;
  obitos_infantis_2024: number;
  obitos_infantis_2025: number;
  obitos_menores5_2024: number;
  obitos_menores5_2025: number;
  leitos_sus: number;
  leitos_existentes: number;
  aps_cobertura: number | null;
  aps_populacao: number | null;
  aps_capacidade: number | null;
  aps_esf: number | null;
  gasto_2024: number | null;
  gasto_2025: number | null;
  tmi_2024: number | null;
  tmi_2025: number | null;
  tm5_2025: number | null;
  leitos_sus_por_mil: number | null;
  gasto_por_habitante_2025: number | null;
};

export type Brasil = {
  populacao: number;
  municipios: number;
  nascidos_2024: number;
  nascidos_2025: number;
  obitos_infantis_2024: number;
  obitos_infantis_2025: number;
  obitos_menores5_2025: number;
  tmi_2024: number | null;
  tmi_2025: number | null;
  tm5_2025: number | null;
  leitos_sus: number;
  leitos_existentes: number;
  leitos_sus_por_mil: number | null;
  leitos_competencia: string;
  aps_competencia: string;
  aps_cobertura: number | null;
  gasto_estados_2025: number | null;
  gasto_prefeituras_2025: number | null;
  estados_com_gasto: number;
  prefeituras_com_gasto: number;
  ripsa_infantil: PontoRipsa[];
  ripsa_menores5: PontoRipsa[];
  obitos_sem_municipio_2025: number;
  nascidos_sem_municipio_2025: number;
};

export type Painel = {
  gerado_em: string;
  brasil: Brasil;
  estados: Estado[];
};
