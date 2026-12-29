import { decimal } from "./formato";

/** Estado que registra arboviroses também fora do Sinan, desde 2020. */
export const UF_COM_ESUS = "ES";

export function avisoArboviroses(uf: string | undefined): string | null {
  return uf === UF_COM_ESUS
    ? "Número parcial: o Espírito Santo também registra dengue, chikungunya e zika no e-SUS, e esses casos não estão aqui."
    : null;
}

/** Muita causa mal definida esconde as outras: a partir de 10% dos óbitos, com ao menos 50 no ano. */
export function avisoCausas(malDefinidas: number, obitos: number): string | null {
  const parte = obitos ? (malDefinidas / obitos) * 100 : 0;
  if (obitos < 50 || parte < 10) return null;
  return `${decimal(parte, 1)}% dos óbitos daqui têm causa mal definida. As outras causas aparecem menores do que são.`;
}
