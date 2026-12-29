import { Link } from "@/components/link";

export type Pergunta = { pergunta: string; resposta: string; detalhe: string; href: string };

/** Perguntas comuns já respondidas; o toque leva ao gráfico ou à tabela de onde saiu a resposta. */
export function Perguntas({ itens }: { itens: Pergunta[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {itens.map((item) => (
        <li key={item.pergunta}>
          <Link
            href={item.href}
            className="group flex h-full flex-col rounded-xl bg-card p-4 ring-1 ring-foreground/10 hover:ring-2 hover:ring-primary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span className="text-muted-foreground">{item.pergunta}</span>
            <span className="font-heading mt-1 text-2xl leading-tight text-primary group-hover:underline">{item.resposta}</span>
            <span className="mt-1 text-sm text-muted-foreground">{item.detalhe}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
