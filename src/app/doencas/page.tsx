import Link from "next/link";
import { Fonte } from "@/components/fonte";
import { QuadroDoencas } from "@/components/quadro-doencas";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { painel } from "@/lib/dados";
import { doencas, doencasDoEstado } from "@/lib/doencas";
import { decimal, inteiro, porCemMil } from "@/lib/formato";

export default function DoencasPage() {
  const estados = painel.estados
    .map((estado) => {
      const lugar = doencasDoEstado(estado.sigla);
      return {
        estado,
        lugar,
        incidencia: lugar ? porCemMil(lugar.dengue_provaveis_2025, estado.populacao) : null,
      };
    })
    .sort((a, b) => (b.incidencia ?? -1) - (a.incidencia ?? -1));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-heading text-4xl tracking-tight">Doenças</h1>
        <div className="mt-3">
          <SeloPreliminar />
        </div>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Casos prováveis de dengue em 2024 e 2025, e as causas de morte registradas no SIM. Os arquivos de dengue foram
          atualizados em {doencas.atualizacao_dengue} e ainda podem ser revistos. A incidência usa os casos prováveis e a
          população do IBGE em 2025.
        </p>
        <div className="mt-2">
          <Fonte itens={["dengue", "sim", "populacao"]} />
        </div>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          No Espírito Santo, o arquivo aberto de dengue guarda só os casos do Sinan Online. Desde 2020, o estado registra
          arboviroses também no e-SUS Vigilância em Saúde.
        </p>
      </div>

      <QuadroDoencas lugar={doencas.brasil} populacao={painel.brasil.populacao} titulo="Brasil" />

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">Estados pela incidência de dengue em 2025</h2>
        <p className="text-sm text-muted-foreground">
          Casos prováveis por 100 mil habitantes. Taxa maior descreve o registro do ano e não prova, sozinha, falha do
          serviço.
        </p>
        <ul className="flex flex-col gap-3 md:hidden">
          {estados.map(({ estado, lugar, incidencia }) => (
            <li key={estado.sigla} className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
              <Link href={`/uf/${estado.sigla.toLowerCase()}`} className="font-medium hover:underline">
                {estado.nome}
              </Link>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">Casos prováveis</dt>
                  <dd>{inteiro(lugar?.dengue_provaveis_2025)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Por 100 mil habitantes</dt>
                  <dd>{decimal(incidencia, 1)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Óbitos por dengue</dt>
                  <dd>{inteiro(lugar?.dengue_obitos_2025)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Óbitos não fetais</dt>
                  <dd>{inteiro(lugar?.obitos_2025)}</dd>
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
                <th className="px-4 py-3 font-medium">Casos prováveis</th>
                <th className="px-4 py-3 font-medium">Por 100 mil habitantes</th>
                <th className="px-4 py-3 font-medium">Óbitos por dengue</th>
                <th className="px-4 py-3 font-medium">Óbitos não fetais</th>
              </tr>
            </thead>
            <tbody>
              {estados.map(({ estado, lugar, incidencia }) => (
                <tr key={estado.sigla} className="border-b last:border-0">
                  <td className="sticky left-0 bg-card px-4 py-3">
                    <Link href={`/uf/${estado.sigla.toLowerCase()}`} className="font-medium hover:underline">
                      {estado.nome}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{inteiro(lugar?.dengue_provaveis_2025)}</td>
                  <td className="px-4 py-3">{decimal(incidencia, 1)}</td>
                  <td className="px-4 py-3">{inteiro(lugar?.dengue_obitos_2025)}</td>
                  <td className="px-4 py-3">{inteiro(lugar?.obitos_2025)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
