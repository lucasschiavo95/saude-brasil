import { Suspense } from "react";
import { Fonte } from "@/components/fonte";
import { ListaMunicipios } from "@/components/lista-municipios";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { Link } from "@/components/link";
import { municipios, painel } from "@/lib/dados";
import { decimal, inteiro } from "@/lib/formato";
import { dadosParaExplorar } from "@/lib/explorar";
import { metadados } from "@/lib/metadados";

export const metadata = metadados("Municípios", "Mortalidade infantil, leitos, atenção primária e gasto com saúde em todos os municípios do país.");

export default function MunicipiosPage() {
  const ranking = municipios
    .filter((municipio) => municipio.nascidos_2025 >= 300 && municipio.tmi_2025 !== null)
    .sort((a, b) => (b.tmi_2025 ?? -1) - (a.tmi_2025 ?? -1) || a.nome.localeCompare(b.nome, "pt-BR"));
  const maiores = ranking.slice(0, 8);
  const menores = [...ranking].reverse().slice(0, 8);
  const semObito = ranking.filter((municipio) => municipio.obitos_infantis_2025 === 0).length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-4xl tracking-tight">Municípios</h1>
        <div className="mt-3">
          <SeloPreliminar />
        </div>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          {painel.brasil.municipios.toLocaleString("pt-BR")} municípios. A taxa de mortalidade infantil só entra no ranking
          quando houve pelo menos 300 nascidos vivos em 2025, porque em cidade pequena um único óbito muda muito o número.
          A lista mostra os óbitos e os nascimentos de cada cidade.
        </p>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/dados/municipios.csv" className="text-sm font-medium text-primary underline underline-offset-2">
            Baixar a tabela dos municípios
          </Link>
          <a href="#lista" className="text-sm font-medium text-primary underline underline-offset-2">
            Filtrar a lista de municípios
          </a>
        </p>
        <div className="mt-2">
          <Fonte itens={["sim", "sinasc", "leitos", "aps", "gasto", "populacao"]} />
        </div>
      </div>
      <section id="ranking" className="grid scroll-mt-36 gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          <h2 className="font-heading text-2xl">Maiores taxas no país</h2>
          <p className="text-sm text-muted-foreground">
            {inteiro(ranking.length)} municípios com pelo menos 300 nascidos vivos. Taxa maior não prova, sozinha, serviço pior.
          </p>
          <ol className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
            {maiores.map((municipio, indice) => (
              <li key={municipio.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <Link href={`/municipio/${municipio.id}`} className="min-w-0 font-medium wrap-anywhere hover:underline">
                  {indice + 1}. {municipio.nome} ({municipio.uf})
                </Link>
                <span>{decimal(municipio.tmi_2025, 1)} por mil</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <h2 className="font-heading text-2xl">Menores taxas no país</h2>
          <p className="text-sm text-muted-foreground">
            {semObito === 1
              ? "1 município do ranking não teve óbito infantil registrado em 2025."
              : `${inteiro(semObito)} municípios do ranking não tiveram óbito infantil registrado em 2025.`}
            {" "}
            Taxa zero em um único ano não prova serviço melhor.
          </p>
          <ol className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
            {menores.map((municipio) => (
              <li key={municipio.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <Link href={`/municipio/${municipio.id}`} className="min-w-0 font-medium wrap-anywhere hover:underline">
                  {municipio.nome} ({municipio.uf})
                </Link>
                <span>{decimal(municipio.tmi_2025, 1)} por mil</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Suspense fallback={<p className="text-muted-foreground">Carregando a lista.</p>}>
        <ListaMunicipios
          referencias={dadosParaExplorar.referencias}
          municipios={municipios.map((municipio) => ({
            id: municipio.id,
            nome: municipio.nome,
            uf: municipio.uf,
            populacao: municipio.populacao,
            nascidos_2025: municipio.nascidos_2025,
            obitos_infantis_2025: municipio.obitos_infantis_2025,
            obitos_neonatais_2025: municipio.obitos_neonatais_2025,
            tmi_2025: municipio.tmi_2025,
            tmn_2025: municipio.tmn_2025,
            leitos_sus_por_mil: municipio.leitos_sus_por_mil,
            aps_cobertura: municipio.aps_cobertura,
            gasto_por_habitante_2025: municipio.gasto_por_habitante_2025,
          }))}
        />
      </Suspense>
    </div>
  );
}
