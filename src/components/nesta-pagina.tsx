"use client";

// Componente de cliente para o HTML exportado levar só os números, e não a árvore inteira de novo.
/** Atalhos para as partes de uma página longa. No celular, rolam para o lado em uma linha só. */
export function NestaPagina({ itens }: { itens: { id: string; rotulo: string }[] }) {
  return (
    <nav aria-label="Nesta página" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 text-sm">
      {itens.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className="flex min-h-11 shrink-0 items-center rounded-lg bg-card px-4 ring-1 ring-foreground/10 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {item.rotulo}
        </a>
      ))}
    </nav>
  );
}
