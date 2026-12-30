import { Link } from "@/components/link";
import { notFound } from "next/navigation";
import { Aviso } from "@/components/aviso";
import { Compartilhar } from "@/components/acoes";
import { Fonte } from "@/components/fonte";
import { NestaPagina } from "@/components/nesta-pagina";
import { PerfilNascimentos } from "@/components/perfil-nascimentos";
import { QuadroDoencas } from "@/components/quadro-doencas";
import { QuadroIndicadores } from "@/components/quadro-indicadores";
import { QuadroInternacoes } from "@/components/quadro-internacoes";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { TabelaComparacao } from "@/components/tabela-comparacao";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { avisoMunicipioNovo } from "@/lib/avisos";
import { dadosParaExplorar } from "@/lib/explorar";
import { cidadesParecidas, frasePosicao, linhaBrasil, linhaEstado, linhaMunicipio } from "@/lib/comparacao";
import { estadoPorSigla, municipioPorId, municipios } from "@/lib/dados";
import { doencasDoMunicipio } from "@/lib/doencas";
import { internacoesDoMunicipio } from "@/lib/internacoes";
import { doEstado, naCidade, noEstado } from "@/lib/lugares";
import { decimal, inteiro, reais } from "@/lib/formato";
import { despesaLiquidada } from "@/lib/gasto";
import { metadadosDoLugar } from "@/lib/metadados";

export function generateStaticParams() {
  return municipios.map((municipio) => ({ id: municipio.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const municipio = municipioPorId((await params).id);
  return municipio ? metadadosDoLugar(`${municipio.nome} (${municipio.uf})`) : {};
}

export default async function MunicipioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const municipio = municipioPorId(id);
  if (!municipio) notFound();
  const estado = estadoPorSigla(municipio.uf);
  const poucos = municipio.nascidos_2025 < 300;
  const doencas = doencasDoMunicipio(municipio.id);
  const internacoes = internacoesDoMunicipio(municipio.id);
  const posicao = frasePosicao(municipio, estado);
  const parecidas = cidadesParecidas(municipio);
  const novo = avisoMunicipioNovo(municipio.id);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="text-sm text-muted-foreground">
          <Link href={`/uf/${municipio.uf.toLowerCase()}`} className="hover:underline">
            {municipio.uf_nome}
          </Link>
        </p>
        <h1 className="font-heading mt-2 text-4xl tracking-tight">{municipio.nome}</h1>
        <p className="mt-2 text-muted-foreground">
          {inteiro(municipio.populacao)} habitantes em 2025.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Link
            href={`/comparar?a=${municipio.id}&b=${municipio.uf}`}
            className="flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Comparar com outro lugar
          </Link>
          <Compartilhar />
          <SeloPreliminar />
        </div>
      </div>

      {novo && <Aviso texto={novo} ancora="limites" />}

      {poucos && (
        <p className="rounded-xl bg-accent px-4 py-3 text-sm">
          Em 2025 houve {inteiro(municipio.nascidos_2025)} nascidos vivos. Com poucos nascimentos, a taxa oscila muito de um ano para outro. Por isso os cartões abaixo destacam os óbitos.
        </p>
      )}

      <NestaPagina
        itens={[
          { id: "numeros", rotulo: "Números" },
          { id: "comparacao", rotulo: "Comparação" },
          { id: "nascimentos", rotulo: "Nascimentos" },
          { id: "gasto", rotulo: "Gasto" },
          { id: "doencas", rotulo: "Doenças" },
          { id: "internacoes", rotulo: "Internações" },
          { id: "anos", rotulo: "2024 e 2025" },
        ]}
      />

      <h2 className="sr-only">Principais números</h2>
      <QuadroIndicadores
        lugar={municipio}
        poucos={poucos}
        referencia={estado ? { onde: "No estado", tmi: estado.tmi_2025, tmn: estado.tmn_2025 } : undefined}
      />

      <section id="comparacao" className="flex scroll-mt-36 flex-col gap-3">
        <h2 className="font-heading text-2xl">Comparado com o estado e o Brasil</h2>
        <p className="text-sm text-muted-foreground">
          {posicao ?? "Com menos de 300 nascidos vivos, a cidade fica fora do ranking de taxas. Os óbitos e os nascimentos continuam na tabela."}
          {" "}
          O gasto abaixo é o da prefeitura, por habitante.
        </p>
        <TabelaComparacao
          referencias={dadosParaExplorar.referencias}
          linhas={[linhaMunicipio(municipio), ...(estado ? [linhaEstado(estado)] : []), linhaBrasil()]}
        />
      </section>

      <div id="nascimentos" className="scroll-mt-36">
        <PerfilNascimentos dados={municipio} poucos={poucos} />
      </div>

      <Card id="gasto" className="scroll-mt-36">
        <CardHeader>
          <CardTitle>Gasto da prefeitura com saúde</CardTitle>
          <CardDescription>
            {despesaLiquidada("a prefeitura")} Vem da declaração anual. Não inclui o gasto do governo do estado nem o da União no município.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">2025</p>
            <p className="font-heading valor-longo">{reais(municipio.gasto_2025)}</p>
            <p className="text-sm text-muted-foreground">
              {municipio.gasto_por_habitante_2025 === null ? "Sem declaração de 2025 no Siconfi" : `${reais(municipio.gasto_por_habitante_2025)} por habitante`}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">2024</p>
            <p className="font-heading valor-longo">{reais(municipio.gasto_2024)}</p>
            {municipio.gasto_2024 === null ? <p className="text-sm text-muted-foreground">Sem declaração de 2024 no Siconfi</p> : null}
          </div>
        </CardContent>
        <CardContent>
          <Fonte itens={["gasto", "populacao"]} />
        </CardContent>
      </Card>

      {doencas && (
        <div id="doencas" className="scroll-mt-36">
          <QuadroDoencas lugar={doencas} nome={`${municipio.nome} (${municipio.uf})`} uf={municipio.uf} populacao={municipio.populacao} titulo={`Doenças e causas de morte ${naCidade(municipio.id, municipio.nome)}, 2025`} />
        </div>
      )}

      {internacoes && (
        <div id="internacoes" className="scroll-mt-36">
          <QuadroInternacoes
            lugar={internacoes}
            populacao={municipio.populacao}
            nome={`${municipio.nome} (${municipio.uf})`}
            titulo={`Internações do SUS ${naCidade(municipio.id, municipio.nome)}, 2025`}
          />
        </div>
      )}

      <section id="anos" className="flex scroll-mt-36 flex-col gap-3">
        <h2 className="font-heading text-2xl">2024 e 2025</h2>
        <p className="text-sm text-muted-foreground">
          Os dois anos usam o registro do SIM e do Sinasc. A série estimada da Ripsa não entra nesta conta e não existe para cada município.
        </p>
        <div
          role="region"
          aria-label="Tabela de 2024 e 2025"
          tabIndex={0}
          className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10"
        >
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th className="px-2 py-3 sm:px-4 font-medium">Ano</th>
                <th className="px-2 py-3 sm:px-4 font-medium">Óbitos infantis</th>
                <th className="px-2 py-3 sm:px-4 font-medium">Nascidos vivos</th>
                <th className="px-2 py-3 sm:px-4 font-medium">Taxa por mil nascidos vivos</th>
                <th className="px-2 py-3 sm:px-4 font-medium">Óbitos de menores de 5 anos</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="px-2 py-3 sm:px-4">2024</td>
                <td className="px-2 py-3 sm:px-4">{inteiro(municipio.obitos_infantis_2024)}</td>
                <td className="px-2 py-3 sm:px-4">{inteiro(municipio.nascidos_2024)}</td>
                <td className="px-2 py-3 sm:px-4">{municipio.nascidos_2024 >= 300 ? decimal(municipio.tmi_2024, 1) : "poucos nascimentos"}</td>
                <td className="px-2 py-3 sm:px-4">{inteiro(municipio.obitos_menores5_2024)}</td>
              </tr>
              <tr>
                <td className="px-2 py-3 sm:px-4">2025</td>
                <td className="px-2 py-3 sm:px-4">{inteiro(municipio.obitos_infantis_2025)}</td>
                <td className="px-2 py-3 sm:px-4">{inteiro(municipio.nascidos_2025)}</td>
                <td className="px-2 py-3 sm:px-4">{municipio.nascidos_2025 >= 300 ? decimal(municipio.tmi_2025, 1) : "poucos nascimentos"}</td>
                <td className="px-2 py-3 sm:px-4">{inteiro(municipio.obitos_menores5_2025)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Link href={`/municipios?uf=${municipio.uf}`} className="text-sm font-medium text-primary underline underline-offset-2">
          Ver os municípios {doEstado(municipio.uf, municipio.uf_nome)}
        </Link>
      </section>

      {parecidas.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-2xl">Cidades de população parecida {noEstado(municipio.uf, municipio.uf_nome)}</h2>
          <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
            {parecidas.map((cidade) => (
              <li key={cidade.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <Link href={`/municipio/${cidade.id}`} className="font-medium hover:underline">
                  {cidade.nome}
                </Link>
                <span className="text-muted-foreground">{inteiro(cidade.populacao)} habitantes</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
