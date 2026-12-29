import type { ReactNode } from "react";

/** Bloco que abre no lugar. Usa <details>, então funciona sem JavaScript e na busca do navegador. */
export function Expandir({
  titulo,
  resumo,
  aberto,
  children,
}: {
  titulo: string;
  resumo?: string;
  aberto?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={aberto} className="group/expandir rounded-xl bg-card ring-1 ring-foreground/10">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-medium">{titulo}</span>
          {resumo ? <span className="block text-sm text-muted-foreground">{resumo}</span> : null}
        </span>
        <span aria-hidden className="text-xl leading-none text-primary group-open/expandir:rotate-45">
          +
        </span>
      </summary>
      <div className="flex flex-col gap-3 border-t px-4 py-4">{children}</div>
    </details>
  );
}
