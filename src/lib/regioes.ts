import type { Regiao } from "@/lib/indicadores";
import type { Estado } from "@/lib/tipos";

const UFS_POR_REGIAO: { nome: Regiao; ufs: readonly string[] }[] = [
  { nome: "Norte", ufs: ["RO", "AC", "AM", "RR", "PA", "AP", "TO"] },
  { nome: "Nordeste", ufs: ["MA", "PI", "CE", "RN", "PB", "PE", "AL", "SE", "BA"] },
  { nome: "Sudeste", ufs: ["MG", "ES", "RJ", "SP"] },
  { nome: "Sul", ufs: ["PR", "SC", "RS"] },
  { nome: "Centro-Oeste", ufs: ["MS", "MT", "GO", "DF"] },
];

export function regiaoDaUf(sigla: string): Regiao {
  const regiao = UFS_POR_REGIAO.find((item) => item.ufs.includes(sigla));
  if (!regiao) throw new Error(`Estado sem região: ${sigla}`);
  return regiao.nome;
}

export type ResumoRegiao = {
  nome: string;
  nascidos_2025: number;
  obitos_infantis_2025: number;
  obitos_neonatais_2025: number;
  tmi_2025: number | null;
  tmn_2025: number | null;
  baixo_peso_pct_2025: number | null;
  cesareas_pct_2025: number | null;
};

function taxa(obitos: number, nascidos: number): number | null {
  if (nascidos <= 0) return null;
  return Math.round((obitos / nascidos) * 1000 * 100) / 100;
}

function proporcao(parte: number, total: number): number | null {
  if (total <= 0) return null;
  return Math.round((parte / total) * 1000) / 10;
}

export function resumoRegioes(estados: Estado[]): ResumoRegiao[] {
  return UFS_POR_REGIAO.map((regiao) => {
    const filhos = estados.filter((estado) => regiao.ufs.includes(estado.sigla));
    const nascidos = filhos.reduce((soma, estado) => soma + estado.nascidos_2025, 0);
    const infantis = filhos.reduce((soma, estado) => soma + estado.obitos_infantis_2025, 0);
    const neonatais = filhos.reduce((soma, estado) => soma + estado.obitos_neonatais_2025, 0);
    const baixo = filhos.reduce((soma, estado) => soma + estado.baixo_peso_2025, 0);
    const peso = filhos.reduce((soma, estado) => soma + estado.peso_informado_2025, 0);
    const cesareas = filhos.reduce((soma, estado) => soma + estado.cesareas_2025, 0);
    const partos = filhos.reduce((soma, estado) => soma + estado.parto_informado_2025, 0);
    return {
      nome: regiao.nome,
      nascidos_2025: nascidos,
      obitos_infantis_2025: infantis,
      obitos_neonatais_2025: neonatais,
      tmi_2025: taxa(infantis, nascidos),
      tmn_2025: taxa(neonatais, nascidos),
      baixo_peso_pct_2025: proporcao(baixo, peso),
      cesareas_pct_2025: proporcao(cesareas, partos),
    };
  });
}
