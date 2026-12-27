import malha from "@/data/malha-municipios.json";

export type CaminhoMunicipio = {
  id: string;
  d: string;
};

export function caminhosDoEstado(codigo: number): CaminhoMunicipio[] {
  const porUf = malha as Record<string, CaminhoMunicipio[]>;
  return porUf[String(codigo)] ?? [];
}
