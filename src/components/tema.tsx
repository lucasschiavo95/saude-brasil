"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";

/** Repete na página já aberta a escolha guardada, feita em outra aba ou antes de voltar. */
function aplicarSalvo() {
  try {
    const salvo = localStorage.getItem("tema");
    if (salvo) document.documentElement.classList.toggle("dark", salvo === "escuro");
  } catch {
    // Sem acesso à memória do navegador, vale o modo que já está na tela.
  }
}

function alternar() {
  const escuro = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("tema", escuro ? "escuro" : "claro");
  } catch {
    // Sem acesso à memória do navegador, a escolha vale só para esta página.
  }
}

/** O ícone e o nome seguem o modo pela própria folha de estilo: já saem certos antes do JavaScript. */
export function Tema() {
  useEffect(() => {
    window.addEventListener("storage", aplicarSalvo);
    window.addEventListener("pageshow", aplicarSalvo);
    return () => {
      window.removeEventListener("storage", aplicarSalvo);
      window.removeEventListener("pageshow", aplicarSalvo);
    };
  }, []);

  return (
    <button
      type="button"
      data-tema
      onClick={alternar}
      className="grid size-11 place-items-center rounded-lg border border-border bg-card text-foreground hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
    >
      <span className="dark:hidden" title="Modo noturno">
        <Moon aria-hidden className="size-5" />
        <span className="sr-only">Usar o modo noturno</span>
      </span>
      <span className="hidden dark:inline" title="Modo claro">
        <Sun aria-hidden className="size-5" />
        <span className="sr-only">Usar o modo claro</span>
      </span>
    </button>
  );
}
