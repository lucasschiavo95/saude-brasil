"use client";

// Componente de cliente para o HTML exportado levar só os números, e não a árvore inteira de novo.
import { Fonte } from "@/components/fonte";
import { Link } from "@/components/link";
import { Situacao } from "@/components/situacao";
import type { fontes as listaDeFontes } from "@/lib/fontes";

/** Número principal em destaque. A explicação da conta abre no próprio cartão. */
export function Indicador({
  titulo,
  valor,
  unidade,
  detalhe,
  comoLer,
  ancora,
  fontes,
  preliminar = false,
  destaque = false,
}: {
  titulo: string;
  valor: string;
  unidade?: string;
  detalhe: string;
  comoLer: string;
  /** Parte da página Como ler que explica esta conta. */
  ancora: string;
  fontes: (keyof typeof listaDeFontes)[];
  /** O arquivo da fonte ainda pode mudar. */
  preliminar?: boolean;
  destaque?: boolean;
}) {
  return (
    <div
      className={`flex flex-col rounded-xl p-4 ring-1 ${destaque ? "bg-primary text-primary-foreground ring-primary sm:col-span-2 sm:p-6 lg:row-span-2 [&_a]:text-primary-foreground [&_p]:text-primary-foreground" : "bg-card text-card-foreground ring-foreground/10"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <h3 className={destaque ? "text-lg font-medium" : "text-sm font-medium"}>{titulo}</h3>
        {preliminar ? <Situacao tipo="Preliminar" /> : null}
      </div>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
        <span className={`font-heading leading-none tracking-tight ${destaque ? "text-6xl sm:text-7xl" : "text-3xl"}`}>{valor}</span>
        {unidade ? <span className={destaque ? "text-lg" : "text-sm text-muted-foreground"}>{unidade}</span> : null}
      </p>
      <p className={`mt-3 ${destaque ? "" : "text-sm text-muted-foreground"}`}>{detalhe}</p>
      <details className={`mt-auto pt-3 text-sm ${destaque ? "" : "text-muted-foreground"}`}>
        <summary className="cursor-pointer font-medium underline underline-offset-2">Como ler este número</summary>
        <p className="mt-2">
          {comoLer}{" "}
          <Link href={`/metodologia#${ancora}`} className="underline underline-offset-2">
            Ver a conta completa
          </Link>
        </p>
        <div className="mt-2">
          <Fonte itens={fontes} />
        </div>
      </details>
    </div>
  );
}
