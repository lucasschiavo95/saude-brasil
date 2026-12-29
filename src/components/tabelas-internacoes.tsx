"use client";

// Componente de cliente para o HTML exportado levar só os números, e não a árvore inteira de novo.
import { Fonte } from "@/components/fonte";
import { Link } from "@/components/link";
import type { GrupoInternacao, LugarInternacoes } from "@/lib/internacoes";
import { decimal, inteiro, reais } from "@/lib/formato";

function porDezMil(casos: number, populacao: number | null): number | null {
  if (!populacao) return null;
  return (casos / populacao) * 10000;
}

export type ResumoInternacoes = Pick<
  LugarInternacoes,
  "internacoes_2024" | "internacoes_2025" | "obitos_2025" | "valor_2025"
>;

export function TabelasInternacoes({
  lugar,
  permanencia,
  mortalidade,
  grupos,
  populacao,
  titulo,
  subtitulo = false,
}: {
  lugar: ResumoInternacoes;
  permanencia: number | null;
  mortalidade: number | null;
  grupos: { grupo: GrupoInternacao; internacoes: number }[];
  populacao: number | null;
  titulo: string;
  subtitulo?: boolean;
}) {
  const Titulo = subtitulo ? "h3" : "h2";
  const taxa = porDezMil(lugar.internacoes_2025, populacao);

  return (
    <section className="flex flex-col gap-4">
      <div>
        <Titulo className="font-heading text-2xl">{titulo}</Titulo>
        <p className="mt-2 text-sm text-muted-foreground">
          Internações do SUS pelo município de residência, na competência de processamento de 2025. A conta deixa de fora
          a AIH de continuação da longa permanência. Transferência e reinternação entram de novo.{" "}
          <Link href="/metodologia" className="underline underline-offset-2 hover:text-foreground">
            Como ler estas contas
          </Link>
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Internações em 2025</p>
          <p className="font-heading text-2xl">{inteiro(lugar.internacoes_2025)}</p>
          <p className="text-sm text-muted-foreground">
            {taxa === null ? "Sem população para a taxa" : `${decimal(taxa, 1)} por 10 mil habitantes`}
          </p>
        </div>
        <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Internações em 2024</p>
          <p className="font-heading text-2xl">{inteiro(lugar.internacoes_2024)}</p>
        </div>
        <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Média de permanência em 2025</p>
          <p className="font-heading text-2xl">{permanencia === null ? "—" : `${decimal(permanencia, 1)} dias`}</p>
        </div>
        <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Óbitos na internação em 2025</p>
          <p className="font-heading text-2xl">{inteiro(lugar.obitos_2025)}</p>
          <p className="text-sm text-muted-foreground">
            {mortalidade === null ? "Sem internação para a taxa" : `${decimal(mortalidade, 1)}% das internações`}
          </p>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Valor aprovado das AIH em 2025: {reais(lugar.valor_2025)}. Esse valor é a produção aprovada, e não o repasse
        efetivo ao hospital.
      </p>
      <Fonte itens={["sih", "populacao"]} />
      <ul className="flex flex-col gap-3 md:hidden">
        {grupos.map(({ grupo, internacoes: quantidade }) => {
          const taxaGrupo = porDezMil(quantidade, populacao);
          const parte = lugar.internacoes_2025 ? (quantidade / lugar.internacoes_2025) * 100 : null;
          return (
            <li key={grupo.id} className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
              <p className="font-medium">{grupo.nome}</p>
              <p className="text-sm text-muted-foreground">{grupo.cid}</p>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">Internações</dt>
                  <dd>{inteiro(quantidade)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Por 10 mil habitantes</dt>
                  <dd>{taxaGrupo === null ? "—" : decimal(taxaGrupo, 1)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Parte das internações</dt>
                  <dd>{parte === null ? "—" : `${decimal(parte, 1)}%`}</dd>
                </div>
              </dl>
            </li>
          );
        })}
      </ul>
      <div className="hidden overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10 md:block">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground">
            <tr className="border-b">
              <th className="px-4 py-3 font-medium">Diagnóstico principal em 2025</th>
              <th className="px-4 py-3 font-medium">Internações</th>
              <th className="px-4 py-3 font-medium">Por 10 mil habitantes</th>
              <th className="px-4 py-3 font-medium">Parte das internações</th>
            </tr>
          </thead>
          <tbody>
            {grupos.map(({ grupo, internacoes: quantidade }) => {
              const taxaGrupo = porDezMil(quantidade, populacao);
              const parte = lugar.internacoes_2025 ? (quantidade / lugar.internacoes_2025) * 100 : null;
              return (
                <tr key={grupo.id} className="border-b last:border-0">
                  <td className="px-4 py-3">
                    {grupo.nome}
                    <span className="mt-1 block text-muted-foreground">{grupo.cid}</span>
                  </td>
                  <td className="px-4 py-3">{inteiro(quantidade)}</td>
                  <td className="px-4 py-3">{taxaGrupo === null ? "—" : decimal(taxaGrupo, 1)}</td>
                  <td className="px-4 py-3">{parte === null ? "—" : `${decimal(parte, 1)}%`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">
        O diagnóstico é o principal da AIH. Em cidade pequena, poucas internações mudam muito a taxa. O painel não monta
        ranking nacional de municípios por internação.
      </p>
    </section>
  );
}
