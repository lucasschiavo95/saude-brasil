import { Moon, Sun } from "lucide-react";

/** Botão do modo claro ou noturno. O clique é tratado em lib/tema; o ícone e o nome seguem o modo pela folha de estilo. */
export function Tema() {
  return (
    <button
      type="button"
      data-tema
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
