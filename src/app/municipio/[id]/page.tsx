import { Suspense } from "react";
import { Link } from "@/components/link";
import { notFound } from "next/navigation";
import { Fonte } from "@/components/fonte";
import { Indicador } from "@/components/indicador";
import { PerfilNascimentos } from "@/components/perfil-nascimentos";
import { QuadroDoencas } from "@/components/quadro-doencas";
import { QuadroInternacoes } from "@/components/quadro-internacoes";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { TabelaComparacao } from "@/components/tabela-comparacao";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cidadesParecidas, frasePosicao, linhaBrasil, linhaEstado, linhaMunicipio } from "@/lib/comparacao";
import { estadoPorSigla, municipioPorId, municipios, painel } from "@/lib/dados";
import { doencasDoMunicipio } from "@/lib/doencas";
import { internacoesDoMunicipio } from "@/lib/internacoes";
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
  return municipios.map((municipio) => ({ id: municipio.id }));
}

export const dynamicParams = false;

export default function MunicipioPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Carregando o município.</p>}>
      <ConteudoMunicipio params={params} />
    </Suspense>
  );
}

async function ConteudoMunicipio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const municipio = municipioPorId(id);
  if (!municipio) notFound();
  const estado = estadoPorSigla(municipio.uf);
  const mudanca = fraseVariacao(municipio.tmi_2025, municipio.tmi_2024, 2024);
  const margem = margemDaTaxa(municipio.obitos_infantis_2025, municipio.nascidos_2025);
  const poucos = municipio.nascidos_2025 < 300;
  const semLeito = municipio.leitos_sus === 0;
  const coberturaAlta = (municipio.aps_cobertura ?? 0) > 100;
  const doencas = doencasDoMunicipio(municipio.id);
  const internacoes = internacoesDoMunicipio(municipio.id);
  const valorInfantil = !municipio.nascidos_2025
    ? "—"
    : poucos
      ? quantidade(municipio.obitos_infantis_2025, "óbito", "óbitos")
      : taxaPorMilNascidos(municipio.tmi_2025);
  const valorMenores5 = !municipio.nascidos_2025
    ? "—"
    : poucos
      ? quantidade(municipio.obitos_menores5_2025, "óbito", "óbitos")
      : taxaPorMilNascidos(municipio.tm5_2025);
  const valorNeonatal = !municipio.nascidos_2025
    ? "—"
    : poucos
      ? quantidade(municipio.obitos_neonatais_2025, "óbito", "óbitos")
      : taxaPorMilNascidos(municipio.tmn_2025);
  const posicao = frasePosicao(municipio, estado);
  const parecidas = cidadesParecidas(municipio);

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
          {estado ? ` No estado, a mortalidade infantil registrada foi ${decimal(estado.tmi_2025, 1)} por mil nascidos vivos.` : ""}
        </p>
        <div className="mt-3">
          <SeloPreliminar />
        </div>
      </div>

      {poucos && (
        <p className="rounded-xl bg-accent px-4 py-3 text-sm">
          Em 2025 houve {inteiro(municipio.nascidos_2025)} nascidos vivos. Com poucos nascimentos, a taxa oscila muito de um ano para outro. Por isso os cartões abaixo destacam os óbitos e os nascimentos.
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Indicador
          titulo="Mortalidade infantil em 2025"
          valor={valorInfantil}
          detalhe={
            poucos
              ? `${inteiro(municipio.nascidos_2025)} nascidos vivos. A taxa correspondente é ${decimal(municipio.tmi_2025, 1)} por mil nascidos vivos. ${margem ?? ""}`
              : `${quantidade(municipio.obitos_infantis_2025, "óbito", "óbitos")} de menores de 1 ano e ${inteiro(municipio.nascidos_2025)} nascidos vivos. ${mudanca ?? ""} ${margem ?? ""}`
          }
          fonte={<Fonte itens={["sim", "sinasc"]} />}
        />
        <Indicador
          titulo="Mortalidade neonatal em 2025"
          valor={valorNeonatal}
          detalhe={
            poucos
              ? `${inteiro(municipio.nascidos_2025)} nascidos vivos. A taxa correspondente é ${decimal(municipio.tmn_2025, 1)} por mil nascidos vivos. Depois dos 28 dias, até 1 ano: ${quantidade(municipio.obitos_pos_neonatais_2025, "óbito", "óbitos")}.`
              : `${quantidade(municipio.obitos_neonatais_2025, "óbito", "óbitos")} nos primeiros 28 dias. Depois desse prazo, até completar 1 ano: ${quantidade(municipio.obitos_pos_neonatais_2025, "óbito", "óbitos")}.${estado ? ` No estado, a taxa neonatal foi ${decimal(estado.tmn_2025, 1)} por mil nascidos vivos.` : ""}`
          }
          fonte={<Fonte itens={["sim", "sinasc"]} />}
        />
        <Indicador
          titulo="Menores de 5 anos"
          valor={valorMenores5}
          detalhe={
            poucos
              ? `${quantidade(municipio.obitos_menores5_2025, "óbito", "óbitos")} de crianças de 0 a 4 anos e ${inteiro(municipio.nascidos_2025)} nascidos vivos. A taxa correspondente é ${decimal(municipio.tm5_2025, 1)} por mil nascidos vivos.`
              : `${quantidade(municipio.obitos_menores5_2025, "óbito", "óbitos")} de crianças de 0 a 4 anos, por mil nascidos vivos.`
          }
          fonte={<Fonte itens={["sim", "sinasc"]} />}
        />
        <Indicador
          titulo="Leitos do SUS"
          valor={leitosPorMilHabitantes(municipio.leitos_sus_por_mil)}
          detalhe={
            semLeito
              ? `Nenhum leito SUS cadastrado em ${competenciaLeitos(painel.brasil.leitos_competencia)}. O leito conta no município do hospital, então moradores podem se internar em outra cidade.`
              : `${inteiro(municipio.leitos_sus)} leitos SUS e ${inteiro(municipio.leitos_existentes)} leitos no total, em ${competenciaLeitos(painel.brasil.leitos_competencia)}. O leito conta no município do hospital.`
          }
          fonte={<Fonte itens={["leitos", "populacao"]} />}
        />
        <Indicador
          titulo="Atenção primária"
          valor={municipio.aps_cobertura === null ? "—" : `${decimal(municipio.aps_cobertura, 1)}%`}
          detalhe={
            municipio.aps_esf === null
              ? "Sem dado de cobertura nesta competência."
              : `${quantidade(municipio.aps_esf, "equipe", "equipes")} de Saúde da Família. ${textoCoberturaAps(painel.brasil.aps_competencia)}${coberturaAlta ? " Neste município a capacidade supera a população." : ""}`
          }
          fonte={<Fonte itens={["aps"]} />}
        />
      </section>

      <PerfilNascimentos dados={municipio} poucos={poucos} />

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">Comparado com o estado e o Brasil</h2>
        <p className="text-sm text-muted-foreground">
          {posicao ?? "Com menos de 300 nascidos vivos, a cidade fica fora do ranking de taxas. Os óbitos e os nascimentos continuam na tabela."}
          {" "}
          O gasto abaixo é o da prefeitura, por habitante.
        </p>
        <TabelaComparacao
          linhas={[linhaMunicipio(municipio), ...(estado ? [linhaEstado(estado)] : []), linhaBrasil()]}
        />
        <Link href={`/comparar?a=${municipio.id}&b=${municipio.uf}`} className="text-sm font-medium text-primary underline underline-offset-2">
          Comparar com outro lugar
        </Link>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Gasto da prefeitura com saúde</CardTitle>
          <CardDescription>
            Despesa liquidada da função Saúde na declaração anual. Não inclui o gasto do governo do estado nem o da União no município.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">2025</p>
            <p className="font-heading text-2xl">{reais(municipio.gasto_2025)}</p>
            <p className="text-sm text-muted-foreground">
              {municipio.gasto_por_habitante_2025 === null ? "Sem declaração ou sem população" : `${reais(municipio.gasto_por_habitante_2025)} por habitante`}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">2024</p>
            <p className="font-heading text-2xl">{reais(municipio.gasto_2024)}</p>
          </div>
        </CardContent>
        <CardContent>
          <Fonte itens={["gasto", "populacao"]} />
        </CardContent>
      </Card>

      {doencas && (
        <QuadroDoencas lugar={doencas} populacao={municipio.populacao} titulo={`Doenças e causas de morte em ${municipio.nome}, 2025`} />
      )}

      {internacoes && (
        <QuadroInternacoes
          lugar={internacoes}
          populacao={municipio.populacao}
          titulo={`Internações do SUS em ${municipio.nome}, 2025`}
        />
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">2024 e 2025</h2>
        <p className="text-sm text-muted-foreground">
          Os dois anos usam o registro do SIM e do Sinasc. A série estimada da Ripsa não entra nesta conta e não existe para cada município.
        </p>
        <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th className="px-4 py-3 font-medium">Ano</th>
                <th className="px-4 py-3 font-medium">Óbitos infantis</th>
                <th className="px-4 py-3 font-medium">Nascidos vivos</th>
                <th className="px-4 py-3 font-medium">Taxa por mil nascidos vivos</th>
                <th className="px-4 py-3 font-medium">Óbitos de menores de 5 anos</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="px-4 py-3">2024</td>
                <td className="px-4 py-3">{inteiro(municipio.obitos_infantis_2024)}</td>
                <td className="px-4 py-3">{inteiro(municipio.nascidos_2024)}</td>
                <td className="px-4 py-3">{municipio.nascidos_2024 >= 300 ? decimal(municipio.tmi_2024, 1) : "poucos nascimentos"}</td>
                <td className="px-4 py-3">{inteiro(municipio.obitos_menores5_2024)}</td>
              </tr>
              <tr>
                <td className="px-4 py-3">2025</td>
                <td className="px-4 py-3">{inteiro(municipio.obitos_infantis_2025)}</td>
                <td className="px-4 py-3">{inteiro(municipio.nascidos_2025)}</td>
                <td className="px-4 py-3">{municipio.nascidos_2025 >= 300 ? decimal(municipio.tmi_2025, 1) : "poucos nascimentos"}</td>
                <td className="px-4 py-3">{inteiro(municipio.obitos_menores5_2025)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Link href={`/municipios?uf=${municipio.uf}`} className="text-sm font-medium text-primary underline underline-offset-2">
          Ver os municípios de {municipio.uf_nome}
        </Link>
      </section>

      {parecidas.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-2xl">Cidades de população parecida em {municipio.uf_nome}</h2>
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
