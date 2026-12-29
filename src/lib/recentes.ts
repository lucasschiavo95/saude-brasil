import type { ItemBusca } from "./busca";

const CHAVE = "buscas-recentes";
const LIMITE = 5;

/** Põe o lugar no começo, sem repetir, e guarda só os últimos. */
export function comRecente(lista: ItemBusca[], item: ItemBusca): ItemBusca[] {
  return [item, ...lista.filter((outro) => outro.id !== item.id)].slice(0, LIMITE);
}

/** O que está guardado pode ter sido alterado: só entra o que tem a forma de um lugar do painel. */
export function lerRecentes(texto: string | null): ItemBusca[] {
  try {
    const lista: unknown = JSON.parse(texto ?? "[]");
    if (!Array.isArray(lista)) return [];
    return lista
      .filter(
        (item): item is ItemBusca =>
          typeof item?.id === "string" &&
          typeof item.nome === "string" &&
          typeof item.uf === "string" &&
          typeof item.uf_nome === "string" &&
          /^\/(uf\/[a-z]{2}|municipio\/\d{7})$/.test(item.href),
      )
      .slice(0, LIMITE);
  } catch {
    return [];
  }
}

// O navegador pode bloquear o armazenamento; a busca segue sem o histórico.
export function recentes(): ItemBusca[] {
  try {
    return lerRecentes(localStorage.getItem(CHAVE));
  } catch {
    return [];
  }
}

export function guardarRecente(item: ItemBusca) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(comRecente(recentes(), item)));
  } catch {}
}

export function apagarRecentes() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {}
}
