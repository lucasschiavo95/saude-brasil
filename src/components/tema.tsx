"use client";

import { useSyncExternalStore } from "react";

const ouvintes = new Set<() => void>();

function avisar() {
  for (const ouvinte of ouvintes) ouvinte();
}

function subscribe(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

function temaEscuro() {
  return document.documentElement.classList.contains("dark");
}

function temaNoServidor() {
  return false;
}

export function Tema() {
  const escuro = useSyncExternalStore(subscribe, temaEscuro, temaNoServidor);

  function alternar() {
    const proximo = !temaEscuro();
    document.documentElement.classList.toggle("dark", proximo);
    localStorage.setItem("tema", proximo ? "escuro" : "claro");
    avisar();
  }

  return (
    <button
      type="button"
      onClick={alternar}
      className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground hover:bg-muted"
      aria-pressed={escuro}
    >
      {escuro ? "Modo claro" : "Modo noturno"}
    </button>
  );
}
