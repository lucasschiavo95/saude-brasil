import municipiosJson from "@/data/municipios.json";
import painelJson from "@/data/painel.json";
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

export const indiceBusca = [
  ...painel.estados.map((estado) => ({
    id: `uf-${estado.sigla}`,
    nome: estado.nome,
    uf: estado.sigla,
    uf_nome: "Estado",
    populacao: estado.populacao,
    href: `/uf/${estado.sigla.toLowerCase()}`,
    tipo: "estado" as const,
  })),
  ...municipios.map((municipio) => ({
    id: municipio.id,
    nome: municipio.nome,
    uf: municipio.uf,
    uf_nome: municipio.uf_nome,
    populacao: municipio.populacao,
    href: `/municipio/${municipio.id}`,
    tipo: "municipio" as const,
  })),
];
