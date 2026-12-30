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

/** "Olho d'Água", "olho dagua" e "OLHO D AGUA" têm de se encontrar; hífen, barra e vírgula contam como espaço.
 * Y vale I, e Z vale S: muita gente escreve "Parati" e "São Luís do Paraitinga", e o nome oficial é Paraty e São Luiz. */
export function normalizar(texto: string): string {
  return semAcento(texto)
    .replace(/['’´`]/g, "")
    .replaceAll("y", "i")
    .replaceAll("z", "s")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** "rio janeiro" tem de achar Rio de Janeiro, e "são josé campos", São José dos Campos. */
function semLigacao(texto: string): string {
  return texto.replace(/\b(d[aeo]|d[ao]s) /g, "");
}

type Chaves = { nome: string; junto: string; semLigacao: string; uf: string; estado: string };
const chaves = new WeakMap<ItemBusca, Chaves>();

function chavesDe(item: ItemBusca): Chaves {
  let guardada = chaves.get(item);
  if (!guardada) {
    const nome = normalizar(item.nome);
    guardada = { nome, junto: nome.replaceAll(" ", ""), semLigacao: semLigacao(nome), uf: item.uf.toLowerCase(), estado: normalizar(item.uf_nome) };
    chaves.set(item, guardada);
  }
  return guardada;
}

const FORA = 9;

function pontos(item: ItemBusca, busca: string): number {
  const { nome, junto, semLigacao: curto, uf, estado } = chavesDe(item);
  if (nome === busca || (item.tipo === "estado" && uf === busca)) return 0;
  // "una ba" é Una, e não Itabuna, que também tem essas letras em seguida.
  if (`${nome} ${uf}` === busca || `${nome} ${estado}` === busca) return 0;
  if (nome.startsWith(busca)) return 1;
  // A sigla vem antes do nome que só tem essas letras no meio: "rj" é do Rio de Janeiro, e não São Borja.
  if (uf === busca || estado === busca) return 2;
  if (nome.includes(busca)) return 3;
  if (`${nome} ${uf}`.includes(busca) || `${nome} ${estado}`.includes(busca)) return 4;
  // "santa rita mg": começo do nome e a sigla.
  if (busca.endsWith(` ${uf}`) && nome.startsWith(busca.slice(0, -3))) return 4;
  if (junto.includes(busca.replaceAll(" ", ""))) return 5;
  return busca.includes(" ") && curto.includes(semLigacao(busca)) ? 6 : FORA;
}

function naOrdem(notas: { item: ItemBusca; nota: number }[], limite: number): ItemBusca[] {
  return notas
    .sort((a, b) => {
      if (a.nota !== b.nota) return a.nota - b.nota;
      if (a.item.tipo !== b.item.tipo) return a.item.tipo === "estado" ? -1 : 1;
      return (b.item.populacao ?? 0) - (a.item.populacao ?? 0);
    })
    .slice(0, limite)
    .map((linha) => linha.item);
}

export function buscarMunicipios(itens: ItemBusca[], termo: string, limite = 8): ItemBusca[] {
  const busca = normalizar(termo);
  if (busca.length < 2) return [];
  return naOrdem(itens.map((item) => ({ item, nota: pontos(item, busca) })).filter(({ nota }) => nota < FORA), limite);
}

/** Quantas letras trocar, pôr, tirar ou inverter para ir de um texto ao outro. */
function diferenca(a: string, b: string): number {
  let antes: number[] = [];
  let linha = Array.from({ length: b.length + 1 }, (_, coluna) => coluna);
  for (let i = 1; i <= a.length; i++) {
    const nova = [i];
    for (let j = 1; j <= b.length; j++) {
      const troca = linha[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      nova[j] = Math.min(linha[j] + 1, nova[j - 1] + 1, troca);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) nova[j] = Math.min(nova[j], antes[j - 2] + 1);
    }
    antes = linha;
    linha = nova;
  }
  return linha[b.length];
}

/** Para quem errou uma ou duas letras: "belo horisonte", "florianopilis". */
function buscarParecidos(itens: ItemBusca[], termo: string, limite = 5): ItemBusca[] {
  const busca = normalizar(termo);
  if (busca.length < 4) return [];
  const aceito = busca.length < 8 ? 1 : 2;
  return naOrdem(
    itens
      .filter((item) => Math.abs(chavesDe(item).nome.length - busca.length) <= aceito)
      .map((item) => ({ item, nota: diferenca(busca, chavesDe(item).nome) }))
      .filter(({ nota }) => nota <= aceito),
    limite,
  );
}

/** Resultado da busca; sem nenhum, os nomes parecidos. */
export function procurar(itens: ItemBusca[], termo: string): { lugares: ItemBusca[]; parecidos: boolean } {
  const lugares = buscarMunicipios(itens, termo);
  return lugares.length ? { lugares, parecidos: false } : { lugares: buscarParecidos(itens, termo), parecidos: true };
}
