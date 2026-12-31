"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Compartilhar } from "@/components/acoes";
import { EscolherLugar } from "@/components/escolher-lugar";
import { Link } from "@/components/link";
import { TabelaComparacao, taxaComparavel, type Referencias } from "@/components/tabela-comparacao";
import type { ItemBusca } from "@/lib/busca";
import type { LinhaComparacao } from "@/lib/comparacao";
import { decimal, diferencaNaTela } from "@/lib/formato";

const EXEMPLOS = [
  { a: "3550308", b: "3304557", rotulo: "São Paulo e Rio de Janeiro, as cidades" },
  { a: "2927408", b: "2611606", rotulo: "Salvador e Recife" },
  { a: "AM", b: "RS", rotulo: "Amazonas e Rio Grande do Sul" },
  { a: "MG", b: "BR", rotulo: "Minas Gerais e o Brasil" },
];

/** A lista dos campos sai das próprias linhas, para a página não levar os nomes duas vezes. */
function opcoesDe(linhas: Record<string, LinhaComparacao>): ItemBusca[] {
  return Object.values(linhas).map(({ chave, nome, populacao }) => {
    const cidade = /^(.*) \((..)\)$/.exec(nome);
    return cidade
      ? { id: chave, nome: cidade[1], uf: cidade[2], uf_nome: linhas[cidade[2]].nome, populacao, tipo: "municipio" }
      : { id: chave, nome, uf: chave, uf_nome: chave === "BR" ? "País" : "Estado", populacao, tipo: "estado" };
  });
}

function fraseDiferenca(a: LinhaComparacao, b: LinhaComparacao): string | null {
  if (!taxaComparavel(a) || !taxaComparavel(b) || a.tmi_2025 === null || b.tmi_2025 === null) return null;
  const delta = diferencaNaTela(a.tmi_2025, b.tmi_2025);
  const tamanho = decimal(delta, 1);
  if (delta === 0) {
    const quase = a.tmi_2025 === b.tmi_2025 ? "" : "praticamente ";
    return `${a.nome} e ${b.nome} tiveram ${quase}a mesma taxa registrada de mortalidade infantil em 2025: ${decimal(a.tmi_2025, 1)} por mil nascidos vivos.`;
  }
  const maior = a.tmi_2025 > b.tmi_2025 ? a : b;
  const menor = a.tmi_2025 > b.tmi_2025 ? b : a;
  return `Mortalidade infantil em 2025: ${maior.nome}, ${decimal(maior.tmi_2025, 1)}; ${menor.nome}, ${decimal(menor.tmi_2025, 1)}. A diferença, de ${tamanho} por mil nascidos vivos, descreve o registro de 2025 e não prova, sozinha, serviço melhor ou pior.`;
}

export function CompararLugares({
  linhas,
  referencias,
}: {
  linhas: Record<string, LinhaComparacao>;
  referencias: Referencias;
}) {
  const parametros = useSearchParams();
  // Link digitado à mão: aceita a sigla minúscula e ignora lugar que não existe ou repetido.
  const doLink = (campo: string) => {
    const chave = parametros.get(campo)?.toUpperCase() ?? "";
    return linhas[chave] ? chave : "";
  };
  const [a, setA] = useState(doLink("a"));
  const [b, setB] = useState(doLink("b") === doLink("a") ? "" : doLink("b"));
  const opcoes = useMemo(() => opcoesDe(linhas), [linhas]);

  const escolhidas = useMemo(() => [linhas[a], linhas[b]].filter(Boolean), [a, b, linhas]);
  const diferenca = escolhidas.length === 2 ? fraseDiferenca(escolhidas[0], escolhidas[1]) : null;

  function atualizar(proximaA: string, proximaB: string) {
    setA(proximaA);
    setB(proximaB);
    const consulta = new URLSearchParams();
    if (proximaA) consulta.set("a", proximaA);
    if (proximaB) consulta.set("b", proximaB);
    const texto = consulta.toString();
    const url = new URL(window.location.href);
    url.search = texto;
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  return (
    // Fora da tradução do navegador: ela troca os textos por cópias, e o número antigo ficaria na tela.
    <div translate="no" className="flex flex-col gap-6">
      <div className="grid gap-3 md:grid-cols-2">
        <EscolherLugar rotulo="Primeiro lugar" opcoes={opcoes} valor={a} exceto={b} onEscolher={(chave) => atualizar(chave, b)} />
        <EscolherLugar rotulo="Segundo lugar" opcoes={opcoes} valor={b} exceto={a} onEscolher={(chave) => atualizar(a, chave)} />
        {/* Avisa quem usa leitor de tela: a tabela muda longe do campo. */}
        <p role="status" className="sr-only">
          {escolhidas.length === 2 ? `Comparação de ${escolhidas[0].nome} com ${escolhidas[1].nome} pronta.` : ""}
        </p>
      </div>
      {escolhidas.length < 2 ? (
        <div className="rounded-xl bg-card px-4 py-6 ring-1 ring-foreground/10">
          <p>Escolha dois lugares para ver os números lado a lado, ou comece por um destes pares:</p>
          <ul className="mt-3 flex flex-wrap gap-2 text-sm">
            {EXEMPLOS.map((par) => (
              <li key={par.rotulo}>
                <Link
                  href={`/comparar?a=${par.a}&b=${par.b}`}
                  className="flex min-h-11 items-center rounded-lg bg-secondary px-4 font-medium text-secondary-foreground hover:bg-muted"
                >
                  {par.rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          {diferenca ? <p className="rounded-xl bg-accent px-4 py-3 text-sm">{diferenca}</p> : null}
          <TabelaComparacao linhas={escolhidas} referencias={referencias} acoes={<Compartilhar rotulo="Compartilhar esta comparação" />} />
        </>
      )}
      <p className="text-sm text-muted-foreground">
        O gasto da comparação é o das prefeituras, por habitante. No estado e no Brasil, ele soma as prefeituras que declararam. O gasto do governo estadual fica de fora, porque é outra conta.
      </p>
    </div>
  );
}
