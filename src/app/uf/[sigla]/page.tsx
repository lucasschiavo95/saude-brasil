import { Link } from "@/components/link";
import { notFound } from "next/navigation";
import { Fonte } from "@/components/fonte";
import { Compartilhar } from "@/components/acoes";
import { MapaMunicipios } from "@/components/mapa-municipios";
import { NestaPagina } from "@/components/nesta-pagina";
import { PerfilNascimentos } from "@/components/perfil-nascimentos";
import { QuadroDoencas } from "@/components/quadro-doencas";
import { QuadroIndicadores } from "@/components/quadro-indicadores";
import { QuadroInternacoes } from "@/components/quadro-internacoes";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { Situacao } from "@/components/situacao";
import { Serie } from "@/components/serie";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { dadosParaExplorar } from "@/lib/explorar";
import { estadoPorSigla, municipiosDaUf, painel } from "@/lib/dados";
import { doencasDoEstado } from "@/lib/doencas";
import { internacoesDoEstado } from "@/lib/internacoes";
import { caminhosDoEstado } from "@/lib/malha-municipios";
import { decimal, inteiro, quantidade, reais } from "@/lib/formato";
import { despesaLiquidada } from "@/lib/gasto";
import { doEstado, noEstado } from "@/lib/lugares";
import { metadadosDoLugar } from "@/lib/metadados";

export function generateStaticParams() {
  return painel.estados.map((estado) => ({ sigla: estado.sigla.toLowerCase() }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ sigla: string }> }) {
  const estado = estadoPorSigla((await params).sigla);
  return estado ? metadadosDoLugar(estado.nome) : {};
}

export default async function EstadoPage({ params }: { params: Promise<{ sigla: string }> }) {
  const { sigla } = await params;
  const estado = estadoPorSigla(sigla);
  if (!estado) notFound();

  const ranking = municipiosDaUf(estado.sigla)
    .filter((municipio) => municipio.nascidos_2025 >= 300)
    .sort((a, b) => (b.tmi_2025 ?? -1) - (a.tmi_2025 ?? -1));
  const ripsaMenores5 = estado.ripsa_menores5.at(-1);
  const ripsa = estado.ripsa_infantil.at(-1);
  const caminhos = caminhosDoEstado(estado.codigo);
  const idsNoMapa = new Set(caminhos.map((caminho) => caminho.id));
  const municipiosDoEstado = municipiosDaUf(estado.sigla);
  const semContorno = municipiosDoEstado.filter((municipio) => !idsNoMapa.has(municipio.id)).map((municipio) => municipio.nome);
  const serieGasto = estado.serie_gasto_estado;
  const maiorGasto = Math.max(...serieGasto.map((ponto) => ponto.liquidada ?? 0)) || 1;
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
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Link
            href={`/comparar?a=${estado.sigla}&b=BR`}
            className="flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Comparar com outro lugar
          </Link>
          <Compartilhar />
          <SeloPreliminar />
        </div>
      </div>

      <NestaPagina
        itens={[
          { id: "numeros", rotulo: "Números" },
          { id: "mapa", rotulo: "Mapa" },
          { id: "municipios", rotulo: "Municípios" },
          { id: "nascimentos", rotulo: "Nascimentos" },
          { id: "gasto", rotulo: "Gasto" },
          { id: "doencas", rotulo: "Doenças" },
          { id: "internacoes", rotulo: "Internações" },
        ]}
      />

      <h2 className="sr-only">Principais números</h2>
      <QuadroIndicadores
        lugar={estado}
        referencia={{ onde: "No Brasil", tmi: painel.brasil.tmi_2025, tmn: painel.brasil.tmn_2025 }}
      />

      <section id="mapa" className="flex scroll-mt-36 flex-col gap-3">
        <h2 className="font-heading text-2xl">Mapa dos municípios</h2>
        <p className="text-sm text-muted-foreground">
          O clique abre a cidade.
        </p>
        <MapaMunicipios
          referencias={dadosParaExplorar.referencias}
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

      <section id="municipios" className="flex scroll-mt-36 flex-col gap-3">
        <h2 className="font-heading text-2xl">Municípios por mortalidade infantil em 2025</h2>
        <p className="text-sm text-muted-foreground">
          Óbitos de menores de 1 ano por mil nascidos vivos. Só entram cidades com pelo menos 300 nascidos vivos no ano. Taxa
          maior ou menor não prova, sozinha, serviço pior ou melhor.
        </p>
        {ranking.length === 0 ? (
          <p className="text-muted-foreground">Nenhum município deste estado teve 300 nascidos vivos em 2025.</p>
        ) : (
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {[
              { titulo: "Maiores taxas", cidades: ranking.slice(0, 5) },
              { titulo: "Menores taxas", cidades: [...ranking].reverse().slice(0, 5) },
            ].map((lista) => (
              <div key={lista.titulo} className="rounded-xl bg-card ring-1 ring-foreground/10">
                <h3 className="border-b px-4 py-3 font-medium">{lista.titulo}</h3>
                <ol className="divide-y">
                  {lista.cidades.map((municipio) => (
                    <li key={municipio.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                      <span>
                        <Link href={`/municipio/${municipio.id}`} className="font-medium hover:underline">
                          {municipio.nome}
                        </Link>
                        <span className="block text-muted-foreground">
                          {quantidade(municipio.obitos_infantis_2025, "óbito", "óbitos")} entre {inteiro(municipio.nascidos_2025)} nascidos vivos
                        </span>
                      </span>
                      <span className="text-lg font-medium tabular-nums">{decimal(municipio.tmi_2025, 1)}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        )}
        <Link href={`/municipios?uf=${estado.sigla}&ordem=mortalidade#lista`} className="text-sm font-medium text-primary underline underline-offset-2">
          Ver todos os municípios {doEstado(estado.sigla, estado.nome)}
        </Link>
      </section>

      <div id="nascimentos" className="scroll-mt-36">
        <PerfilNascimentos dados={estado} />
      </div>

      <section id="gasto" className="grid scroll-mt-36 items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Gasto com saúde</CardTitle>
            <CardDescription>{despesaLiquidada("cada governo", 2025)} Estado e prefeituras ficam separados.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Governo do estado</p>
              <p className="font-heading valor-longo">{reais(estado.gasto_estado_2025)}</p>
              <p className="text-sm text-muted-foreground">
                {estado.gasto_estado_por_habitante_2025 === null
                  ? "Sem declaração de 2025 no Siconfi"
                  : `${reais(estado.gasto_estado_por_habitante_2025)} por habitante`}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Prefeituras</p>
              <p className="font-heading valor-longo">{reais(estado.gasto_prefeituras_2025)}</p>
              <p className="text-sm text-muted-foreground">
                {estado.prefeituras_com_gasto} de {estado.municipios} municípios com declaração
              </p>
            </div>
          </CardContent>
          <CardContent>
            <h3 className="font-medium">Governo do estado, {serieGasto[0]?.ano} a {serieGasto.at(-1)?.ano}</h3>
            <ol className="mt-2 flex flex-col gap-1.5">
              {serieGasto.map((ponto) => (
                <li key={ponto.ano} className="grid grid-cols-[2.5rem_1fr_7rem] items-center gap-2">
                  <span className="text-muted-foreground tabular-nums">{ponto.ano}</span>
                  <span aria-hidden className="block h-3 rounded-r bg-primary" style={{ width: `${((ponto.liquidada ?? 0) / maiorGasto) * 100}%` }} />
                  <span className="text-right tabular-nums">{ponto.liquidada === null ? "—" : `R$ ${decimal(ponto.liquidada / 1e9, 1)} bi`}</span>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-muted-foreground">Valores declarados em cada ano, sem correção pela inflação.</p>
          </CardContent>
          <CardContent>
            <Fonte itens={["gasto"]} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <CardTitle>Série da Ripsa</CardTitle>
              <Situacao tipo="Estimativa" />
            </div>
            <CardDescription>
              Taxa estimada de mortalidade infantil do estado.
              {ripsa ? ` Em ${ripsa.ano}, a estimativa foi ${decimal(ripsa.taxa, 1)} por mil nascidos vivos.` : ""}
              {" "}
              A série vai até {ripsa?.ano ?? "o último ano publicado"} e não continua a taxa registrada de 2025, {decimal(estado.tmi_2025, 1)} por mil nascidos vivos.
              {ripsaMenores5 ? ` Para menores de 5 anos, a estimativa de ${ripsaMenores5.ano} foi ${decimal(ripsaMenores5.taxa, 1)} por mil nascidos vivos.` : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Serie
              pontos={estado.ripsa_infantil}
              titulo={`Mortalidade infantil estimada, ${estado.nome}`}
              rotulo="Óbitos de menores de 1 ano por mil nascidos vivos"
            />
            <div className="mt-3">
              <Fonte itens={["ripsa"]} />
            </div>
          </CardContent>
        </Card>
      </section>

      {doencas && (
        <div id="doencas" className="scroll-mt-36">
          <QuadroDoencas lugar={doencas} nome={estado.nome} uf={estado.sigla} populacao={estado.populacao} titulo={`Doenças e causas de morte ${noEstado(estado.sigla, estado.nome)}, 2025`} />
        </div>
      )}

      {internacoes && (
        <div id="internacoes" className="scroll-mt-36">
          <QuadroInternacoes lugar={internacoes} nome={estado.nome} populacao={estado.populacao} titulo={`Internações do SUS ${noEstado(estado.sigla, estado.nome)}, 2025`} />
        </div>
      )}
    </div>
  );
}
