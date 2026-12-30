"use client";

// Componente de cliente para o HTML exportado levar só os números, e não a árvore inteira de novo.
import { BarrasPartes } from "@/components/barras-partes";
import { Fonte } from "@/components/fonte";
import { Link } from "@/components/link";
import { Situacao } from "@/components/situacao";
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
  nome,
  subtitulo = false,
}: {
  lugar: ResumoInternacoes;
  permanencia: number | null;
  mortalidade: number | null;
  grupos: { grupo: GrupoInternacao; internacoes: number }[];
  populacao: number | null;
  titulo: string;
  /** Nome do lugar na imagem e na tabela baixadas. */
  nome: string;
  subtitulo?: boolean;
}) {
  const Titulo = subtitulo ? "h3" : "h2";
  const taxa = porDezMil(lugar.internacoes_2025, populacao);

  return (
    <section className="flex flex-col gap-4">
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Titulo className="font-heading text-2xl">{titulo}</Titulo>
          <Situacao tipo="Preliminar" />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Internações aprovadas pelo SUS, contadas na cidade onde a pessoa mora. Quem foi transferido ou voltou a se internar
          conta de novo, então o número não é o de pessoas. O ano é o do processamento, que em geral acompanha o da alta.{" "}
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
        Valor aprovado das internações em 2025: {reais(lugar.valor_2025)}. É o valor da produção aprovada, e não o que foi
        de fato repassado ao hospital.
      </p>
      <Fonte itens={["sih", "populacao"]} />
      <div id="diagnosticos" className="flex scroll-mt-36 flex-col gap-3">
        <h3 className="font-heading text-xl">Principais motivos de internação em 2025</h3>
        <BarrasPartes
          titulo={`Principais motivos de internação no SUS em 2025, ${nome}`}
          fonte="SIH/SUS, Ministério da Saúde"
          ressalva="Conta internações, e não pessoas. Não inclui internação fora do SUS."
          partes={grupos.map(({ grupo, internacoes }) => ({ ...grupo, quantidade: internacoes }))}
          total={lugar.internacoes_2025}
          populacao={populacao}
          base={10000}
          textos={{
            grupo: "Diagnóstico principal",
            quantidade: "Internações",
            taxa: "Por 10 mil habitantes",
            parte: "Parte do total",
            vazio: "Nenhuma internação registrada em 2025.",
          }}
        />
      </div>
      <p className="text-sm text-muted-foreground">
        O motivo é o diagnóstico principal registrado na internação. Em cidade pequena, poucas internações mudam muito a taxa. O painel não monta
        ranking nacional de municípios por internação.
      </p>
    </section>
  );
}
