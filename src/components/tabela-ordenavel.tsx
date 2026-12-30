"use client";

import { useState } from "react";
import { Link } from "@/components/link";
import { formatar, type Formato } from "@/lib/indicadores";

export type ColunaOrdenavel = { id: string; nome: string; formato: Formato };
export type LinhaOrdenavel = { chave: string; nome: string; href?: string; valores: (number | null)[] };

/** Tabela de números: o título da coluna ordena, e a primeira coluna fica parada ao rolar para o lado. */
export function TabelaOrdenavel({
  primeira,
  legenda,
  colunas,
  linhas,
  ordenarPor,
}: {
  primeira: string;
  legenda: string;
  colunas: ColunaOrdenavel[];
  linhas: LinhaOrdenavel[];
  ordenarPor?: string;
}) {
  // -1 é a coluna do nome.
  const [ordem, setOrdem] = useState({ coluna: colunas.findIndex((coluna) => coluna.id === ordenarPor), crescente: !ordenarPor });

  const ordenadas = [...linhas].sort((a, b) => {
    const sinal = ordem.crescente ? 1 : -1;
    const porNome = a.nome.localeCompare(b.nome, "pt-BR");
    if (ordem.coluna < 0) return porNome * sinal;
    const valorA = a.valores[ordem.coluna];
    const valorB = b.valores[ordem.coluna];
    if (valorA === null || valorB === null) return Number(valorA === null) - Number(valorB === null) || porNome;
    return (valorA - valorB) * sinal || porNome;
  });

  function cabecalho(nome: string, coluna: number) {
    const ativa = ordem.coluna === coluna;
    return (
      <th
        key={nome}
        scope="col"
        aria-sort={ativa ? (ordem.crescente ? "ascending" : "descending") : undefined}
        className={`align-bottom font-medium ${coluna < 0 ? "sticky left-0 bg-card text-left" : "text-right"}`}
      >
        <button
          type="button"
          className={`min-h-11 w-full px-3 py-2 hover:text-foreground hover:underline sm:px-4 ${coluna < 0 ? "text-left" : "text-right"} ${ativa ? "text-foreground" : ""}`}
          onClick={() => setOrdem({ coluna, crescente: ativa ? !ordem.crescente : coluna < 0 })}
        >
          {nome}
          <span aria-hidden className="ml-1 inline-block w-3">
            {ativa ? (ordem.crescente ? "↑" : "↓") : ""}
          </span>
        </button>
      </th>
    );
  }

  return (
    <div>
      <p aria-hidden className="mb-2 text-sm text-muted-foreground lg:hidden">
        Se a tabela não couber na tela, arraste para o lado.
      </p>
      <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10" tabIndex={0} role="region" aria-label={legenda}>
        <table className="w-full text-sm">
          <caption className="sr-only">{legenda}. Toque no título de uma coluna para ordenar.</caption>
          <thead className="text-muted-foreground">
            <tr className="border-b">
              {cabecalho(primeira, -1)}
              {colunas.map((coluna, indice) => cabecalho(coluna.nome, indice))}
            </tr>
          </thead>
          <tbody>
            {ordenadas.map((linha) => (
              <tr key={linha.chave} className="border-b last:border-0">
                <th scope="row" className="sticky left-0 bg-card px-3 py-2.5 text-left font-medium sm:px-4">
                  {linha.href ? (
                    <Link href={linha.href} className="hover:underline">
                      {linha.nome}
                    </Link>
                  ) : (
                    linha.nome
                  )}
                </th>
                {linha.valores.map((valor, indice) => (
                  <td key={colunas[indice].id} className="px-3 py-2.5 text-right whitespace-nowrap tabular-nums sm:px-4">
                    {formatar(valor, colunas[indice].formato)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
