import municipiosJson from "@/data/municipios.json";
import painelJson from "@/data/painel.json";
import type { IndiceCompacto } from "@/lib/busca";
import type { Estado, Municipio, Painel } from "@/lib/tipos";

export const painel = painelJson as Painel;
export const municipios = municipiosJson as Municipio[];

export function estadoPorSigla(sigla: string): Estado | undefined {
  return painel.estados.find((estado) => estado.sigla === sigla.toUpperCase());
}

export function municipioPorId(id: string): Municipio | undefined {
  return municipios.find((municipio) => municipio.id === id);
}

export function municipiosDaUf(sigla: string): Municipio[] {
  return municipios.filter((municipio) => municipio.uf === sigla.toUpperCase());
}

export const indiceBusca: IndiceCompacto = {
  estados: painel.estados.map((estado) => [estado.sigla, estado.nome, estado.populacao]),
  municipios: municipios.map((municipio) => [municipio.id, municipio.nome, municipio.uf, municipio.populacao]),
};
