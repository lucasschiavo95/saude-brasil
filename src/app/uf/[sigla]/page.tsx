import { Suspense } from "react";
import { Link } from "@/components/link";
import { notFound } from "next/navigation";
import { Fonte } from "@/components/fonte";
import { Indicador } from "@/components/indicador";
import { MapaMunicipios } from "@/components/mapa-municipios";
import { PerfilNascimentos } from "@/components/perfil-nascimentos";
import { QuadroDoencas } from "@/components/quadro-doencas";
import { QuadroInternacoes } from "@/components/quadro-internacoes";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { Serie } from "@/components/serie";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { estadoPorSigla, municipiosDaUf, painel } from "@/lib/dados";
import { doencasDoEstado } from "@/lib/doencas";
import { internacoesDoEstado } from "@/lib/internacoes";
import { caminhosDoEstado } from "@/lib/malha-municipios";
import {
  competenciaLeitos,
  decimal,
  fraseVariacao,
  inteiro,
  leitosPorMilHabitantes,
  margemDaTaxa,
  quantidade,
  reais,
  taxaPorMilNascidos,
  textoCoberturaAps,
} from "@/lib/formato";

export function generateStaticParams() {
  return painel.estados.map((estado) => ({ sigla: estado.sigla.toLowerCase() }));
}

export const dynamicParams = false;

export default function EstadoPage({ params }: { params: Promise<{ sigla: string }> }) {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Carregando o estado.</p>}>
      <ConteudoEstado params={params} />
    </Suspense>
  );
}

async function ConteudoEstado({ params }: { params: Promise<{ sigla: string }> }) {
  const { sigla } = await params;
  const estado = estadoPorSigla(sigla);
  if (!estado) notFound();

  const ranking = municipiosDaUf(estado.sigla)
    .filter((municipio) => municipio.nascidos_2025 >= 300)
    .sort((a, b) => (b.tmi_2025 ?? -1) - (a.tmi_2025 ?? -1));
  const cidades = ranking.slice(0, 8);
  const menores = [...ranking].reverse().slice(0, 8);
  const ripsaMenores5 = estado.ripsa_menores5.at(-1);
  const mudanca = fraseVariacao(estado.tmi_2025, estado.tmi_2024, 2024);
  const ripsa = estado.ripsa_infantil.at(-1);
  const caminhos = caminhosDoEstado(estado.codigo);
  const idsNoMapa = new Set(caminhos.map((caminho) => caminho.id));
  const municipiosDoEstado = municipiosDaUf(estado.sigla);
  const semContorno = municipiosDoEstado.filter((municipio) => !idsNoMapa.has(municipio.id)).map((municipio) => municipio.nome);
  const doencas = doencasDoEstado(estado.sigla);
  const internacoes = internacoesDoEstado(estado.sigla);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="text-sm text-muted-foreground">
          <Link href="/estados" className="hover:underline">
            Estados
          </Link>
        </p>
        <h1 className="font-heading mt-2 text-4xl tracking-tight">{estado.nome}</h1>
        <p className="mt-2 text-muted-foreground">
          {inteiro(estado.populacao)} habitantes em 2025 e {quantidade(estado.municipios, "município", "municípios")}.
        </p>
        <div className="mt-3">
          <SeloPreliminar />
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Indicador
          titulo="Mortalidade infantil em 2025"
          valor={taxaPorMilNascidos(estado.tmi_2025)}
          detalhe={`${quantidade(estado.obitos_infantis_2025, "óbito", "óbitos")} e ${inteiro(estado.nascidos_2025)} nascidos vivos. ${mudanca ?? ""} ${margemDaTaxa(estado.obitos_infantis_2025, estado.nascidos_2025) ?? ""}`}
          fonte={<Fonte itens={["sim", "sinasc"]} />}
        />
        <Indicador
          titulo="Mortalidade neonatal em 2025"
          valor={taxaPorMilNascidos(estado.tmn_2025)}
          detalhe={`${quantidade(estado.obitos_neonatais_2025, "óbito", "óbitos")} nos primeiros 28 dias. Depois desse prazo, até completar 1 ano, foram ${inteiro(estado.obitos_pos_neonatais_2025)} óbitos. No Brasil, a taxa neonatal foi ${decimal(painel.brasil.tmn_2025, 1)} por mil nascidos vivos.`}
          fonte={<Fonte itens={["sim", "sinasc"]} />}
        />
        <Indicador
          titulo="Menores de 5 anos"
          valor={taxaPorMilNascidos(estado.tm5_2025)}
          detalhe={`${quantidade(estado.obitos_menores5_2025, "óbito", "óbitos")} de crianças de 0 a 4 anos, por mil nascidos vivos.`}
          fonte={<Fonte itens={["sim", "sinasc"]} />}
        />
        <Indicador
          titulo="Leitos do SUS"
          valor={leitosPorMilHabitantes(estado.leitos_sus_por_mil)}
          detalhe={`${inteiro(estado.leitos_sus)} leitos em ${competenciaLeitos(painel.brasil.leitos_competencia)}. A conta divide os leitos pela população. O leito fica no município do hospital.`}
          fonte={<Fonte itens={["leitos", "populacao"]} />}
        />
        <Indicador
          titulo="Atenção primária"
          valor={`${decimal(estado.aps_cobertura, 1)}%`}
          detalhe={textoCoberturaAps(painel.brasil.aps_competencia)}
          fonte={<Fonte itens={["aps"]} />}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">Mapa dos municípios</h2>
        <p className="text-sm text-muted-foreground">
          O clique abre a cidade.
        </p>
        <MapaMunicipios
          caminhos={caminhos}
          semContorno={semContorno}
          municipios={municipiosDoEstado.map((municipio) => ({
            id: municipio.id,
            nome: municipio.nome,
            nascidos_2025: municipio.nascidos_2025,
            obitos_infantis_2025: municipio.obitos_infantis_2025,
            obitos_neonatais_2025: municipio.obitos_neonatais_2025,
            tmi_2025: municipio.tmi_2025,
            tmn_2025: municipio.tmn_2025,
            leitos_sus_por_mil: municipio.leitos_sus_por_mil,
            aps_cobertura: municipio.aps_cobertura,
          }))}
        />
        <Fonte itens={["sim", "sinasc", "leitos", "aps", "malha"]} />
      </section>

      <PerfilNascimentos dados={estado} />

      <section className="grid items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Gasto com saúde</CardTitle>
            <CardDescription>Despesa liquidada em 2025. Estado e prefeituras ficam separados.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Governo do estado</p>
              <p className="font-heading text-2xl">{reais(estado.gasto_estado_2025)}</p>
              <p className="text-sm text-muted-foreground">
                {estado.gasto_estado_por_habitante_2025 === null
                  ? "Sem declaração"
                  : `${reais(estado.gasto_estado_por_habitante_2025)} por habitante`}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Prefeituras</p>
              <p className="font-heading text-2xl">{reais(estado.gasto_prefeituras_2025)}</p>
              <p className="text-sm text-muted-foreground">
                {estado.prefeituras_com_gasto} de {estado.municipios} municípios com declaração
              </p>
            </div>
          </CardContent>
          <CardContent>
            <Fonte itens={["gasto"]} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Série da Ripsa</CardTitle>
            <CardDescription>
              Taxa estimada de mortalidade infantil do estado.
              {ripsa ? ` Em ${ripsa.ano}, a estimativa foi ${decimal(ripsa.taxa, 1)} por mil nascidos vivos.` : ""}
              {" "}
              A série vai até {ripsa?.ano ?? "o último ano publicado"} e não continua a taxa registrada de 2025, {decimal(estado.tmi_2025, 1)} por mil nascidos vivos.
              {ripsaMenores5 ? ` Para menores de 5 anos, a estimativa de ${ripsaMenores5.ano} foi ${decimal(ripsaMenores5.taxa, 1)} por mil nascidos vivos.` : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Serie pontos={estado.ripsa_infantil} rotulo="Menores de 1 ano por mil nascidos vivos" />
            <div className="mt-3">
              <Fonte itens={["ripsa"]} />
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">Municípios com maior taxa em 2025</h2>
        <p className="text-sm text-muted-foreground">Só entram cidades com pelo menos 300 nascidos vivos no ano.</p>
        {cidades.length === 0 ? (
          <p className="text-muted-foreground">Nenhum município deste estado teve 300 nascidos vivos em 2025.</p>
        ) : (
          <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
            {cidades.map((municipio) => (
              <li key={municipio.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <Link href={`/municipio/${municipio.id}`} className="font-medium hover:underline">
                  {municipio.nome}
                </Link>
                <span className="text-right">
                  {decimal(municipio.tmi_2025, 1)} por mil nascidos vivos
                  <span className="mt-1 block text-muted-foreground sm:mt-0 sm:ml-3 sm:inline">
                    {quantidade(municipio.obitos_infantis_2025, "óbito", "óbitos")} e {inteiro(municipio.nascidos_2025)} nascidos vivos
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
        <Link href={`/municipios?uf=${estado.sigla}`} className="text-sm font-medium text-primary hover:underline">
          Ver todos os municípios de {estado.nome}
        </Link>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">Municípios com menor taxa em 2025</h2>
        <p className="text-sm text-muted-foreground">Também só entram cidades com pelo menos 300 nascidos vivos. Taxa menor não prova, sozinha, serviço melhor.</p>
        {menores.length === 0 ? (
          <p className="text-muted-foreground">Nenhum município deste estado teve 300 nascidos vivos em 2025.</p>
        ) : (
          <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
            {menores.map((municipio) => (
              <li key={municipio.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <Link href={`/municipio/${municipio.id}`} className="font-medium hover:underline">
                  {municipio.nome}
                </Link>
                <span className="text-right">
                  {decimal(municipio.tmi_2025, 1)} por mil nascidos vivos
                  <span className="mt-1 block text-muted-foreground sm:mt-0 sm:ml-3 sm:inline">
                    {quantidade(municipio.obitos_infantis_2025, "óbito", "óbitos")} e {inteiro(municipio.nascidos_2025)} nascidos vivos
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {doencas && <QuadroDoencas lugar={doencas} populacao={estado.populacao} titulo={`Doenças e causas de morte em ${estado.nome}, 2025`} />}

      {internacoes && (
        <QuadroInternacoes lugar={internacoes} populacao={estado.populacao} titulo={`Internações do SUS em ${estado.nome}, 2025`} />
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">Gasto do governo do estado, 2019 a 2025</h2>
        <p className="text-sm text-muted-foreground">Despesa liquidada na função Saúde. Não inclui o gasto das prefeituras.</p>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {estado.serie_gasto_estado.map((ponto) => (
            <li key={ponto.ano} className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
              <p className="text-sm text-muted-foreground">{ponto.ano}</p>
              <p className="font-heading text-xl">{reais(ponto.liquidada)}</p>
            </li>
          ))}
        </ul>
        <Fonte itens={["gasto"]} />
        <Link href={`/comparar?a=${estado.sigla}&b=BR`} className="text-sm font-medium text-primary underline underline-offset-2">
          Comparar {estado.nome} com o Brasil
        </Link>
      </section>
    </div>
  );
}
