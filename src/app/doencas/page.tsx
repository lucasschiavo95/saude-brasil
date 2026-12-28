import { Link } from "@/components/link";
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
        dengue: lugar ? porCemMil(lugar.dengue_provaveis_2025, estado.populacao) : null,
        chikungunya: lugar ? porCemMil(lugar.chikungunya_provaveis_2025, estado.populacao) : null,
        zika: lugar ? porCemMil(lugar.zika_provaveis_2025, estado.populacao) : null,
      };
    })
    .sort((a, b) => (b.dengue ?? -1) - (a.dengue ?? -1));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-heading text-4xl tracking-tight">Doenças</h1>
        <div className="mt-3">
          <SeloPreliminar />
        </div>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Casos prováveis, confirmações e óbitos por dengue, chikungunya e zika; notificações de tuberculose, hanseníase,
          malária, meningite, coqueluche, sífilis, leptospirose, HIV e aids; e causas de morte registradas no SIM. As bases de dengue
          foram atualizadas em {doencas.atualizacao_dengue}; as de chikungunya, em {doencas.atualizacao_chikungunya}; e as
          de zika, em {doencas.atualizacao_zika}. Os demais arquivos do SINAN foram coletados em {doencas.sinan_extracao}.
        </p>
        <div className="mt-2">
          <Fonte itens={["dengue", "chikungunya", "zika", "sinan", "sim", "populacao"]} />
        </div>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          No Espírito Santo, desde 2020, as arboviroses também são registradas no e-SUS Vigilância em Saúde. Os arquivos
          do Sinan usados aqui não incluem esses registros.
        </p>
      </div>

      <QuadroDoencas lugar={doencas.brasil} populacao={painel.brasil.populacao} titulo="Brasil, 2025" />

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">Estados: arboviroses em 2025</h2>
        <p className="text-sm text-muted-foreground">
          Casos prováveis por 100 mil habitantes. A tabela fica ordenada pela incidência de dengue; ela descreve os
          registros do ano e não prova, sozinha, falha do serviço.
        </p>
        <ul className="flex flex-col gap-3 md:hidden">
          {estados.map(({ estado, lugar, dengue, chikungunya, zika }) => (
            <li key={estado.sigla} className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
              <Link href={`/uf/${estado.sigla.toLowerCase()}`} className="font-medium hover:underline">
                {estado.nome}
              </Link>
              <dl className="mt-3 grid gap-3 sm:grid-cols-3">
                {[
                  { nome: "Dengue", casos: lugar?.dengue_provaveis_2025, incidencia: dengue },
                  { nome: "Chikungunya", casos: lugar?.chikungunya_provaveis_2025, incidencia: chikungunya },
                  { nome: "Zika", casos: lugar?.zika_provaveis_2025, incidencia: zika },
                ].map((item) => (
                  <div key={item.nome} className="rounded-lg bg-muted/50 px-3 py-2 text-sm">
                    <dt className="font-medium">{item.nome}</dt>
                    <dd>{inteiro(item.casos)} casos prováveis</dd>
                    <dd className="text-muted-foreground">{decimal(item.incidencia, 1)} por 100 mil</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10 md:block">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th className="sticky left-0 bg-card px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Dengue · casos</th>
                <th className="px-4 py-3 font-medium">Dengue · por 100 mil</th>
                <th className="px-4 py-3 font-medium">Chikungunya · casos</th>
                <th className="px-4 py-3 font-medium">Chikungunya · por 100 mil</th>
                <th className="px-4 py-3 font-medium">Zika · casos</th>
                <th className="px-4 py-3 font-medium">Zika · por 100 mil</th>
              </tr>
            </thead>
            <tbody>
              {estados.map(({ estado, lugar, dengue, chikungunya, zika }) => (
                <tr key={estado.sigla} className="border-b last:border-0">
                  <td className="sticky left-0 bg-card px-4 py-3">
                    <Link href={`/uf/${estado.sigla.toLowerCase()}`} className="font-medium hover:underline">
                      {estado.nome}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{inteiro(lugar?.dengue_provaveis_2025)}</td>
                  <td className="px-4 py-3">{decimal(dengue, 1)}</td>
                  <td className="px-4 py-3">{inteiro(lugar?.chikungunya_provaveis_2025)}</td>
                  <td className="px-4 py-3">{decimal(chikungunya, 1)}</td>
                  <td className="px-4 py-3">{inteiro(lugar?.zika_provaveis_2025)}</td>
                  <td className="px-4 py-3">{decimal(zika, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Fonte itens={["dengue", "chikungunya", "zika", "populacao"]} />
      </section>
    </div>
  );
}
