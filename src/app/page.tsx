import Link from "next/link";
import { Busca } from "@/components/busca";
import { Fonte } from "@/components/fonte";
import { Indicador } from "@/components/indicador";
import { PerfilNascimentos } from "@/components/perfil-nascimentos";
import { QuadroDoencas } from "@/components/quadro-doencas";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { Serie } from "@/components/serie";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { indiceBusca, municipios, painel } from "@/lib/dados";
import { doencas } from "@/lib/doencas";
import { atualizacaoVital2025 } from "@/lib/fontes";
import { resumoRegioes } from "@/lib/regioes";
import {
  competenciaLeitos,
  decimal,
  fraseVariacao,
  inteiro,
  leitosPorMilHabitantes,
  quantidade,
  reais,
  taxaPorMilNascidos,
  textoCoberturaAps,
} from "@/lib/formato";

export default function Home() {
  const { brasil, estados } = painel;
  const ranking = [...estados].sort((a, b) => (b.tmi_2025 ?? -1) - (a.tmi_2025 ?? -1));
  const mudanca = fraseVariacao(brasil.tmi_2025, brasil.tmi_2024, 2024);
  const ripsa = brasil.ripsa_infantil.at(-1);
  const regioes = resumoRegioes(estados);
  const estadosPorTaxa = [...estados].sort((a, b) => (b.tmi_2025 ?? -1) - (a.tmi_2025 ?? -1));
  const maiorEstado = estadosPorTaxa[0];
  const menorEstado = estadosPorTaxa.at(-1);
  const regioesPorTaxa = [...regioes].sort((a, b) => (b.tmi_2025 ?? -1) - (a.tmi_2025 ?? -1));
  const cidadesNoRanking = municipios.filter((municipio) => municipio.nascidos_2025 >= 300 && municipio.tmi_2025 !== null).length;

  return (
    <div className="flex flex-col gap-10">
      <section className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
        <div className="flex flex-col gap-4">
          <p className="text-sm font-medium tracking-wide text-primary uppercase">Brasil, estados e municípios</p>
          <h1 className="font-heading max-w-3xl text-4xl leading-tight tracking-tight sm:text-5xl">
            Como está a saúde onde você mora
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Mortalidade infantil, mortes nos primeiros 28 dias, perfil dos nascimentos, leitos do SUS, atenção primária e gasto público com saúde.
            Busque a cidade ou o estado, abra os números e compare dois lugares.
          </p>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Este painel é independente e não é um site do governo. Os números vêm de fontes oficiais abertas.
            Os arquivos de óbitos e nascimentos de 2025 foram atualizados em {atualizacaoVital2025}.
            Anos recentes ainda podem ser revistos pela fonte.{" "}
            <Link href="/metodologia" className="font-medium text-primary hover:underline">
              Como ler estes números
            </Link>
            {" · "}
            <Link href="/comparar" className="font-medium text-primary hover:underline">
              Comparar dois lugares
            </Link>
            {" · "}
            <Link href="/mapa" className="font-medium text-primary hover:underline">
              Ver o mapa
            </Link>
          </p>
        </div>
        <Busca itens={indiceBusca} />
      </section>

      {maiorEstado && menorEstado && regioesPorTaxa[0] && regioesPorTaxa.at(-1) ? (
        <section className="rounded-xl bg-card px-4 py-4 ring-1 ring-foreground/10">
          <h2 className="font-heading text-2xl">O que os registros de 2025 mostram</h2>
          <div className="mt-3">
            <SeloPreliminar />
          </div>
          <p className="mt-2 text-muted-foreground">
            A taxa registrada do Brasil foi {decimal(brasil.tmi_2024, 1)} por mil nascidos vivos em 2024 e {decimal(brasil.tmi_2025, 1)} em 2025.
            Entre os estados, a maior taxa foi a de {maiorEstado.nome}, {decimal(maiorEstado.tmi_2025, 1)}, e a menor foi a de {menorEstado.nome}, {decimal(menorEstado.tmi_2025, 1)}.
            Entre as regiões, a maior foi a {regioesPorTaxa[0].nome}, {decimal(regioesPorTaxa[0].tmi_2025, 1)}, e a menor foi a {regioesPorTaxa.at(-1)?.nome}, {decimal(regioesPorTaxa.at(-1)?.tmi_2025, 1)}.
            Esses números descrevem o registro do ano. Não provam, sozinhos, que um serviço é melhor ou pior.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {inteiro(cidadesNoRanking)} municípios tiveram pelo menos 300 nascidos vivos e entram no ranking nacional.
            {" "}
            <Link href="/municipios#ranking" className="font-medium text-primary hover:underline">
              Ver o ranking
            </Link>
          </p>
        </section>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Indicador
          titulo="Mortalidade infantil em 2025"
          valor={taxaPorMilNascidos(brasil.tmi_2025)}
          detalhe={`${quantidade(brasil.obitos_infantis_2025, "óbito", "óbitos")} de menores de 1 ano e ${inteiro(brasil.nascidos_2025)} nascidos vivos. ${mudanca ?? ""}`}
          fonte={<Fonte itens={["sim", "sinasc"]} />}
        />
        <Indicador
          titulo="Mortalidade neonatal em 2025"
          valor={taxaPorMilNascidos(brasil.tmn_2025)}
          detalhe={`${quantidade(brasil.obitos_neonatais_2025, "óbito", "óbitos")} nos primeiros 28 dias de vida. Depois desse prazo, até completar 1 ano, foram ${inteiro(brasil.obitos_pos_neonatais_2025)} óbitos.`}
          fonte={<Fonte itens={["sim", "sinasc"]} />}
        />
        <Indicador
          titulo="Menores de 5 anos em 2025"
          valor={taxaPorMilNascidos(brasil.tm5_2025)}
          detalhe={`${quantidade(brasil.obitos_menores5_2025, "óbito", "óbitos")} de crianças de 0 a 4 anos, por mil nascidos vivos.`}
          fonte={<Fonte itens={["sim", "sinasc"]} />}
        />
        <Indicador
          titulo="Leitos do SUS"
          valor={leitosPorMilHabitantes(brasil.leitos_sus_por_mil)}
          detalhe={`${inteiro(brasil.leitos_sus)} leitos SUS no país, em ${competenciaLeitos(brasil.leitos_competencia)}. A conta divide os leitos pela população.`}
          fonte={<Fonte itens={["leitos", "populacao"]} />}
        />
        <Indicador
          titulo="Atenção primária"
          valor={`${decimal(brasil.aps_cobertura, 1)}%`}
          detalhe={textoCoberturaAps(brasil.aps_competencia)}
          fonte={<Fonte itens={["aps"]} />}
        />
      </section>

      <PerfilNascimentos dados={brasil} />

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="font-heading text-2xl">As cinco regiões em 2025</h2>
          <p className="text-muted-foreground">
            A taxa de cada região soma os óbitos e os nascimentos dos estados. Não é a média das taxas estaduais.
          </p>
        </div>
        <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th className="sticky left-0 bg-card px-4 py-3 font-medium">Região</th>
                <th className="px-4 py-3 font-medium">Mortalidade infantil, por mil</th>
                <th className="px-4 py-3 font-medium">Mortalidade neonatal, por mil</th>
                <th className="px-4 py-3 font-medium">Baixo peso</th>
                <th className="px-4 py-3 font-medium">Cesáreas</th>
                <th className="px-4 py-3 font-medium">Nascidos vivos</th>
              </tr>
            </thead>
            <tbody>
              {regioes.map((regiao) => (
                <tr key={regiao.nome} className="border-b last:border-0">
                  <td className="sticky left-0 bg-card px-4 py-3 font-medium">{regiao.nome}</td>
                  <td className="px-4 py-3">{decimal(regiao.tmi_2025, 1)}</td>
                  <td className="px-4 py-3">{decimal(regiao.tmn_2025, 1)}</td>
                  <td className="px-4 py-3">{decimal(regiao.baixo_peso_pct_2025, 1)}%</td>
                  <td className="px-4 py-3">{decimal(regiao.cesareas_pct_2025, 1)}%</td>
                  <td className="px-4 py-3">{inteiro(regiao.nascidos_2025)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Fonte itens={["sim", "sinasc"]} />
      </section>

      <section className="grid items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Gasto com saúde em 2025</CardTitle>
            <CardDescription>
              Despesa liquidada na função Saúde. O gasto do estado e o da prefeitura são contas diferentes e não devem ser somados com o da União.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Governos estaduais</p>
              <p className="font-heading text-2xl">{reais(brasil.gasto_estados_2025)}</p>
              <p className="text-sm text-muted-foreground">{brasil.estados_com_gasto} de 27 declarações</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Prefeituras</p>
              <p className="font-heading text-2xl">{reais(brasil.gasto_prefeituras_2025)}</p>
              <p className="text-sm text-muted-foreground">
                {inteiro(brasil.prefeituras_com_gasto)} de {inteiro(brasil.municipios)} municípios
              </p>
            </div>
          </CardContent>
          <CardContent>
            <Fonte itens={["gasto"]} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Série oficial da Ripsa</CardTitle>
            <CardDescription>
              Taxa estimada de mortalidade infantil, com correção de sub-registro. A série vai até {ripsa?.ano ?? "o último ano publicado"} e não continua a taxa de 2025.
              {ripsa ? ` Em ${ripsa.ano}, a estimativa foi ${decimal(ripsa.taxa, 1)} por mil nascidos vivos.` : ""}
              {" "}
              A taxa registrada de 2025 é {decimal(brasil.tmi_2025, 1)} por mil nascidos vivos.
              {" "}
              <Link href="/metodologia" className="font-medium text-primary hover:underline">
                Entenda a diferença
              </Link>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Serie pontos={brasil.ripsa_infantil} rotulo="Brasil, óbitos de menores de 1 ano por mil nascidos vivos" />
            <div className="mt-3">
              <Fonte itens={["ripsa"]} />
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-heading text-2xl">Dengue e causas de morte</h2>
          <Link href="/doencas" className="text-sm font-medium text-primary hover:underline">
            Ver cada estado
          </Link>
        </div>
        <QuadroDoencas lugar={doencas.brasil} populacao={brasil.populacao} titulo="Brasil em 2025" />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl">Estados em 2025</h2>
            <p className="text-muted-foreground">Ordenados pela mortalidade infantil registrada, por mil nascidos vivos.</p>
          </div>
          <Link href="/estados" className="text-sm font-medium text-primary hover:underline">
            Ver tabela completa
          </Link>
        </div>
        <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th className="sticky left-0 bg-card px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Mortalidade infantil, por mil nascidos vivos</th>
                <th className="px-4 py-3 font-medium">Neonatal, por mil</th>
                <th className="px-4 py-3 font-medium">Leitos SUS / mil hab.</th>
                <th className="px-4 py-3 font-medium">Atenção primária</th>
              </tr>
            </thead>
            <tbody>
              {ranking.slice(0, 8).map((estado) => (
                <tr key={estado.sigla} className="border-b last:border-0">
                  <td className="sticky left-0 bg-card px-4 py-3">
                    <Link href={`/uf/${estado.sigla.toLowerCase()}`} className="font-medium hover:underline">
                      {estado.nome}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{decimal(estado.tmi_2025, 1)}</td>
                  <td className="px-4 py-3">{decimal(estado.tmn_2025, 1)}</td>
                  <td className="px-4 py-3">{decimal(estado.leitos_sus_por_mil, 2)}</td>
                  <td className="px-4 py-3">{decimal(estado.aps_cobertura, 1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
