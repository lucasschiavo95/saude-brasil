import { decimal } from "./formato";

/** Estado que registra arboviroses também fora do Sinan, desde 2020. */
export const UF_COM_ESUS = "ES";

export function avisoArboviroses(uf: string | undefined): string | null {
  return uf === UF_COM_ESUS
    ? "Número parcial: o Espírito Santo também registra dengue, chikungunya e zika no e-SUS, e esses casos não estão aqui."
    : null;
}

/** Boa Esperança do Norte (MT), instalada em 1º de janeiro de 2025 com áreas de Nova Ubiratã e de Sorriso. */
const MUNICIPIO_NOVO = "5101837";

/** Zero internação e zero óbito num ano inteiro é falta de registro com o código novo, e não saúde perfeita. */
export function avisoMunicipioNovo(id: string): string | null {
  return id === MUNICIPIO_NOVO
    ? "Município instalado em janeiro de 2025. As bases quase não têm registros com o código dele, então um zero aqui não quer dizer que nada aconteceu."
    : null;
}

/** Muita causa mal definida esconde as outras: a partir de 10% dos óbitos, com ao menos 50 no ano. */
export function avisoCausas(malDefinidas: number, obitos: number): string | null {
  const parte = obitos ? (malDefinidas / obitos) * 100 : 0;
  if (obitos < 50 || parte < 10) return null;
  return `${decimal(parte, 1)}% dos óbitos daqui têm causa mal definida. As outras causas aparecem menores do que são.`;
}
