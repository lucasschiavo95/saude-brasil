"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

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
      className="grid size-11 place-items-center rounded-lg border border-border bg-card text-foreground hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      aria-label={escuro ? "Usar o modo claro" : "Usar o modo noturno"}
      title={escuro ? "Modo claro" : "Modo noturno"}
    >
      {escuro ? <Sun aria-hidden className="size-5" /> : <Moon aria-hidden className="size-5" />}
    </button>
  );
}
