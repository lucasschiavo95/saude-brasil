import { Link } from "@/components/link";
import { Fonte } from "@/components/fonte";
import { QuadroInternacoes } from "@/components/quadro-internacoes";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { painel } from "@/lib/dados";
import { internacoes, internacoesDoEstado } from "@/lib/internacoes";
import { decimal, inteiro } from "@/lib/formato";

export default function InternacoesPage() {
  const estados = painel.estados
    .map((estado) => {
      const lugar = internacoesDoEstado(estado.sigla);
      const taxa = lugar && estado.populacao ? (lugar.internacoes_2025 / estado.populacao) * 10000 : null;
      return { estado, lugar, taxa };
    })
    .sort((a, b) => (b.taxa ?? -1) - (a.taxa ?? -1));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-heading text-4xl tracking-tight">Internações</h1>
        <div className="mt-3">
          <SeloPreliminar />
        </div>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Internações pagas pelo SUS em 2024 e 2025, pelo município de residência. O ano é o da competência de
          processamento da AIH. Os arquivos ainda podem ser revistos. A taxa usa a população do IBGE em 2025.
        </p>
        <div className="mt-2">
          <Fonte itens={["sih", "populacao"]} />
        </div>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          A conta cobre só o SUS. Internação em hospital particular, sem AIH, não entra. Uma pessoa internada duas vezes
          conta duas vezes.
        </p>
      </div>

      <QuadroInternacoes lugar={internacoes.brasil} populacao={painel.brasil.populacao} titulo="Brasil" />

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">Estados pela taxa de internação em 2025</h2>
        <p className="text-sm text-muted-foreground">
          Internações por 10 mil habitantes. Taxa maior descreve o registro do ano e não prova, sozinha, falha do serviço.
        </p>
        <ul className="flex flex-col gap-3 md:hidden">
          {estados.map(({ estado, lugar, taxa }) => (
            <li key={estado.sigla} className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
              <Link href={`/uf/${estado.sigla.toLowerCase()}`} className="font-medium hover:underline">
                {estado.nome}
              </Link>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">Internações</dt>
                  <dd>{inteiro(lugar?.internacoes_2025)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Por 10 mil habitantes</dt>
                  <dd>{decimal(taxa, 1)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Óbitos na internação</dt>
                  <dd>{inteiro(lugar?.obitos_2025)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Internações em 2024</dt>
                  <dd>{inteiro(lugar?.internacoes_2024)}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10 md:block">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th className="sticky left-0 bg-card px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Internações</th>
                <th className="px-4 py-3 font-medium">Por 10 mil habitantes</th>
                <th className="px-4 py-3 font-medium">Óbitos na internação</th>
                <th className="px-4 py-3 font-medium">Internações em 2024</th>
              </tr>
            </thead>
            <tbody>
              {estados.map(({ estado, lugar, taxa }) => (
                <tr key={estado.sigla} className="border-b last:border-0">
                  <td className="sticky left-0 bg-card px-4 py-3">
                    <Link href={`/uf/${estado.sigla.toLowerCase()}`} className="font-medium hover:underline">
                      {estado.nome}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{inteiro(lugar?.internacoes_2025)}</td>
                  <td className="px-4 py-3">{decimal(taxa, 1)}</td>
                  <td className="px-4 py-3">{inteiro(lugar?.obitos_2025)}</td>
                  <td className="px-4 py-3">{inteiro(lugar?.internacoes_2024)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
