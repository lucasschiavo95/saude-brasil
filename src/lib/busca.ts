import { semAcento } from "./formato";

export type ItemBusca = {
  id: string;
  nome: string;
  uf: string;
  uf_nome: string;
  populacao: number | null;
  href?: string;
  tipo?: "municipio" | "estado";
};

/** Lista enxuta que o navegador baixa só quando alguém usa a busca. */
export type IndiceCompacto = {
  estados: [sigla: string, nome: string, populacao: number | null][];
  municipios: [id: string, nome: string, uf: string, populacao: number | null][];
};

export function expandirIndice(indice: IndiceCompacto): ItemBusca[] {
  const nomes = new Map(indice.estados.map(([sigla, nome]) => [sigla, nome]));
  return [
    ...indice.estados.map(([sigla, nome, populacao]) => ({
      id: `uf-${sigla}`,
      nome,
      uf: sigla,
      uf_nome: "Estado",
      populacao,
      href: `/uf/${sigla.toLowerCase()}`,
      tipo: "estado" as const,
    })),
    ...indice.municipios.map(([id, nome, uf, populacao]) => ({
      id,
      nome,
      uf,
      uf_nome: nomes.get(uf) ?? uf,
      populacao,
      href: `/municipio/${id}`,
      tipo: "municipio" as const,
    })),
  ];
}

function pontos(nome: string, busca: string): number {
  if (nome === busca) return 0;
  if (nome.startsWith(busca)) return 1;
  if (nome.includes(busca)) return 2;
  return 9;
}

export function buscarMunicipios(itens: ItemBusca[], termo: string, limite = 8): ItemBusca[] {
  const busca = semAcento(termo.trim());
  if (busca.length < 2) return [];

  return itens
    .map((item) => {
      const nome = semAcento(item.nome);
      const estado = semAcento(item.uf_nome);
      const comUf = `${nome} ${item.uf.toLowerCase()}`;
      let nota = pontos(nome, busca);
      if (item.tipo === "estado" && (nome === busca || item.uf.toLowerCase() === busca)) nota = 0;
      if (nota === 9 && (comUf.includes(busca) || estado === busca || item.uf.toLowerCase() === busca)) {
        nota = 3;
      }
      return { item, nota };
    })
    .filter((linha) => linha.nota < 9)
    .sort((a, b) => {
      if (a.nota !== b.nota) return a.nota - b.nota;
      if (a.item.tipo !== b.item.tipo) return a.item.tipo === "estado" ? -1 : 1;
      return (b.item.populacao ?? 0) - (a.item.populacao ?? 0);
    })
    .slice(0, limite)
    .map((linha) => linha.item);
}
