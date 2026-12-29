/** Estados que levam artigo: “municípios do Amazonas”, “internações na Bahia”. Os outros usam “de” e “em”. */
const ARTIGO: Record<string, "a" | "o"> = {
  AC: "o", AM: "o", AP: "o", BA: "a", CE: "o", DF: "o", ES: "o", MA: "o", PA: "o", PB: "a", PI: "o", PR: "o",
  RJ: "o", RN: "o", RS: "o", TO: "o",
};

export function doEstado(sigla: string, nome: string): string {
  return ARTIGO[sigla] ? `d${ARTIGO[sigla]} ${nome}` : `de ${nome}`;
}

export function noEstado(sigla: string, nome: string): string {
  return ARTIGO[sigla] ? `n${ARTIGO[sigla]} ${nome}` : `em ${nome}`;
}

/** Entre as cidades, o Rio de Janeiro é o caso em que “em” soa errado. */
export function naCidade(id: string, nome: string): string {
  return id === "3304557" ? `no ${nome}` : `em ${nome}`;
}
