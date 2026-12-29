import { Link } from "@/components/link";
import { Fonte } from "@/components/fonte";
import { QuadroInternacoes } from "@/components/quadro-internacoes";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { TabelaOrdenavel } from "@/components/tabela-ordenavel";
import { painel } from "@/lib/dados";
import { internacoes, internacoesDoEstado } from "@/lib/internacoes";
import { metadados } from "@/lib/metadados";

export const metadata = metadados("Internações do SUS", "Quantas internações o SUS fez, por quais motivos e com qual taxa em cada estado.");

export default function InternacoesPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-heading text-4xl tracking-tight">Internações</h1>
        <div className="mt-3">
          <SeloPreliminar />
        </div>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Internações aprovadas pelo SUS em 2024 e 2025, em hospital público ou em hospital privado que atende pelo SUS.
          Internação particular ou por plano de saúde não entra. A conta é por onde a pessoa mora, e quem foi internado duas
          vezes conta duas vezes.
        </p>
        <details className="mt-3 max-w-2xl text-sm text-muted-foreground">
          <summary className="w-fit cursor-pointer py-2 font-medium text-foreground underline underline-offset-2">
            Fontes, datas e limites
          </summary>
          <div className="mt-2 flex flex-col gap-2">
            <p>
              O ano é o da competência de processamento da AIH, a autorização de internação do SUS. A taxa usa a população do
              IBGE em 2025.
            </p>
            <Fonte itens={["sih", "populacao"]} />
          </div>
        </details>
      </div>

      <QuadroInternacoes lugar={internacoes.brasil} populacao={painel.brasil.populacao} titulo="Brasil" nome="Brasil" />

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">Estados pela taxa de internação em 2025</h2>
        <p className="text-sm text-muted-foreground">
          Toque no título de uma coluna para ordenar. Taxa maior descreve o registro do ano e não prova, sozinha, falha do serviço.
        </p>
        <TabelaOrdenavel
          primeira="Estado"
          legenda="Internações do SUS nos 27 estados"
          ordenarPor="taxa"
          colunas={[
            { id: "taxa", nome: "Por 10 mil habitantes", formato: "decimal1" },
            { id: "2025", nome: "Internações em 2025", formato: "inteiro" },
            { id: "2024", nome: "Internações em 2024", formato: "inteiro" },
            { id: "obitos", nome: "Óbitos na internação em 2025", formato: "inteiro" },
          ]}
          linhas={painel.estados.map((estado) => {
            const lugar = internacoesDoEstado(estado.sigla);
            return {
              chave: estado.sigla,
              nome: estado.nome,
              href: `/uf/${estado.sigla.toLowerCase()}`,
              valores: [
                lugar && estado.populacao ? (lugar.internacoes_2025 / estado.populacao) * 10000 : null,
                lugar?.internacoes_2025 ?? null,
                lugar?.internacoes_2024 ?? null,
                lugar?.obitos_2025 ?? null,
              ],
            };
          })}
        />
        <Link href="/estados?indicador=internacoes" className="text-sm font-medium text-primary underline underline-offset-2">
          Ver em gráfico, com 2024 e por região
        </Link>
      </section>
    </div>
  );
}
