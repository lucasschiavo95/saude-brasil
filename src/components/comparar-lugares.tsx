"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { EscolherLugar, type OpcaoLugar } from "@/components/escolher-lugar";
import { Link } from "@/components/link";
import { TabelaComparacao } from "@/components/tabela-comparacao";
import type { LinhaComparacao } from "@/lib/comparacao";
import { decimal } from "@/lib/formato";

const EXEMPLOS = [
  { a: "3550308", b: "3304557", rotulo: "São Paulo e Rio de Janeiro, as cidades" },
  { a: "2927408", b: "2611606", rotulo: "Salvador e Recife" },
  { a: "AM", b: "RS", rotulo: "Amazonas e Rio Grande do Sul" },
  { a: "MG", b: "BR", rotulo: "Minas Gerais e o Brasil" },
];

function taxaComparavel(linha: LinhaComparacao): boolean {
  if (!linha.nascidos_2025) return false;
  if (linha.chave.length === 7 && linha.nascidos_2025 < 300) return false;
  return linha.tmi_2025 !== null;
}

function fraseDiferenca(a: LinhaComparacao, b: LinhaComparacao): string | null {
  if (!taxaComparavel(a) || !taxaComparavel(b) || a.tmi_2025 === null || b.tmi_2025 === null) return null;
  const delta = Math.abs(a.tmi_2025 - b.tmi_2025);
  const tamanho = decimal(delta, 1);
  if (delta === 0) return `${a.nome} e ${b.nome} tiveram a mesma taxa registrada de mortalidade infantil em 2025.`;
  const maior = a.tmi_2025 > b.tmi_2025 ? a : b;
  const menor = a.tmi_2025 > b.tmi_2025 ? b : a;
  return `${maior.nome} ficou ${tamanho} por mil nascidos vivos acima de ${menor.nome}. A diferença descreve o registro de 2025 e não prova, sozinha, serviço melhor ou pior.`;
}

function baixarComparacao(linhas: LinhaComparacao[]) {
  const cabecalho = [
    "lugar",
    "nascidos_2025",
    "obitos_infantis_2025",
    "mortalidade_infantil_2025",
    "mortalidade_neonatal_2025",
    "baixo_peso_pct_2025",
    "cesareas_pct_2025",
    "mortalidade_menores5_2025",
    "leitos_sus_por_mil",
    "cobertura_aps",
    "gasto_prefeituras_por_habitante",
  ];
  const corpo = linhas.map((linha) => {
    const taxaOk = taxaComparavel(linha);
    return [
      linha.nome,
      linha.nascidos_2025,
      linha.obitos_infantis_2025,
      taxaOk ? linha.tmi_2025 : "",
      taxaOk ? linha.tmn_2025 : "",
      taxaOk ? linha.baixo_peso_pct_2025 : "",
      taxaOk ? linha.cesareas_pct_2025 : "",
      taxaOk ? linha.tm5_2025 : "",
      linha.leitos_sus_por_mil,
      linha.aps_cobertura,
      linha.gasto_municipal_por_habitante,
    ]
      .map((valor) => {
        const texto = valor === null || valor === undefined ? "" : String(valor);
        return /[",\n]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto;
      })
      .join(",");
  });
  const csv = `\uFEFF${cabecalho.join(",")}\n${corpo.join("\n")}\n`;
  const arquivo = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(arquivo);
  const link = document.createElement("a");
  link.href = url;
  link.download = "comparacao-saude-2025.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function CompararLugares({
  opcoes,
  linhas,
}: {
  opcoes: OpcaoLugar[];
  linhas: Record<string, LinhaComparacao>;
}) {
  const parametros = useSearchParams();
  const [a, setA] = useState(parametros.get("a") ?? "");
  const [b, setB] = useState(parametros.get("b") ?? "");

  const escolhidas = useMemo(() => [linhas[a], linhas[b]].filter(Boolean), [a, b, linhas]);
  const [avisoLink, setAvisoLink] = useState("");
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
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 md:grid-cols-2">
        <EscolherLugar rotulo="Primeiro lugar" opcoes={opcoes} valor={a} onEscolher={(chave) => atualizar(chave, b)} />
        <EscolherLugar rotulo="Segundo lugar" opcoes={opcoes} valor={b} onEscolher={(chave) => atualizar(a, chave)} />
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
          <TabelaComparacao linhas={escolhidas} />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              onClick={() => baixarComparacao(escolhidas)}
            >
              Baixar esta comparação
            </button>
            <button
              type="button"
              className="rounded-lg bg-card px-4 py-2 text-sm font-medium ring-1 ring-foreground/10"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(window.location.href);
                  setAvisoLink("Link copiado.");
                } catch {
                  setAvisoLink("Não foi possível copiar o link.");
                }
              }}
            >
              Copiar o link desta comparação
            </button>
            {avisoLink ? <p className="self-center text-sm text-muted-foreground">{avisoLink}</p> : null}
          </div>
        </>
      )}
      <p className="text-sm text-muted-foreground">
        O gasto da comparação é o das prefeituras, por habitante. No estado e no Brasil, ele soma as prefeituras que declararam. O gasto do governo estadual fica de fora, porque é outra conta.
      </p>
    </div>
  );
}
