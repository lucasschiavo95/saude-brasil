import { Busca } from "@/components/busca";
import { ExplorarEstados } from "@/components/explorar-estados";
import { Fonte } from "@/components/fonte";
import { Link } from "@/components/link";
import { PerfilNascimentos } from "@/components/perfil-nascimentos";
import { Perguntas } from "@/components/perguntas";
import { QuadroIndicadores } from "@/components/quadro-indicadores";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { Situacao } from "@/components/situacao";
import { Serie } from "@/components/serie";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { painel } from "@/lib/dados";
import { causasOrdenadas, doencas } from "@/lib/doencas";
import { dadosParaExplorar } from "@/lib/explorar";
import { atualizacaoVital2025 } from "@/lib/fontes";
import { bilhoes, decimal, inteiro } from "@/lib/formato";
import { estadosNaOrdem, formatar, lerSelecao } from "@/lib/indicadores";
import { gruposDeInternacao, internacoes } from "@/lib/internacoes";
import { despesaLiquidada } from "@/lib/gasto";

const EXEMPLOS = [
  { nome: "Recife", href: "/municipio/2611606" },
  { nome: "Campinas", href: "/municipio/3509502" },
  { nome: "Minas Gerais", href: "/uf/mg" },
];

/** O estado com o maior valor, lido da mesma lista que o gráfico mostra. */
function maiorEstado(id: string) {
  const selecao = lerSelecao(`indicador=${id}`);
  const [estado] = estadosNaOrdem(dadosParaExplorar.estados, selecao);
  return { nome: estado.nome, valor: formatar(estado.valor, selecao.indicador.formato) };
}

export default function Home() {
  const { brasil } = painel;
  const ripsa = brasil.ripsa_infantil.at(-1);
  const infantil = maiorEstado("infantil");
  const leitos = maiorEstado("leitos");
  const dengue = maiorEstado("dengue");
  // "Demais causas" soma o que sobrou e não responde à pergunta.
  const causa = causasOrdenadas(doencas.brasil, 2025).filter(({ grupo }) => grupo.id !== "demais")[0];
  const motivo = gruposDeInternacao(internacoes.brasil, 2025).filter(({ grupo }) => grupo.id !== "demais")[0];
  const parte = (quantidade: number, total: number) => `${decimal((quantidade / total) * 100, 1)}%`;

  return (
    <div className="flex flex-col gap-12">
      <section className="flex flex-col gap-5 pt-2 sm:pt-8">
        <h1 className="font-heading max-w-3xl text-4xl leading-tight tracking-tight text-balance sm:text-6xl">
          Como está a saúde onde você mora
        </h1>
        <div className="max-w-2xl">
          <Busca grande placeholder="Sua cidade ou estado" />
          <p className="mt-2 flex flex-wrap items-center gap-x-4 text-muted-foreground">
            Experimente:
            {EXEMPLOS.map(({ nome, href }) => (
              <Link key={href} href={href} className="flex min-h-11 items-center font-medium text-primary underline underline-offset-2">
                {nome}
              </Link>
            ))}
          </p>
        </div>
        <p className="max-w-2xl text-muted-foreground">
          Mortalidade infantil, doenças, internações, leitos do SUS e gasto com saúde nos {inteiro(brasil.municipios)}{" "}
          municípios do país. Painel independente, feito com dados oficiais abertos.
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-heading text-2xl">Ou comece por uma pergunta</h2>
        <Perguntas
          itens={[
            {
              pergunta: "Qual estado tem a maior mortalidade infantil?",
              resposta: infantil.nome,
              detalhe: `${infantil.valor} mortes por mil nascidos vivos em 2025. No Brasil, ${decimal(brasil.tmi_2025, 1)}.`,
              href: "/estados?indicador=infantil",
            },
            {
              pergunta: "Onde há mais leitos do SUS por habitante?",
              resposta: leitos.nome,
              detalhe: `${leitos.valor} por mil habitantes em ${dadosParaExplorar.referencias.leitos}. No Brasil, ${decimal(brasil.leitos_sus_por_mil, 2)}.`,
              href: "/estados?indicador=leitos",
            },
            {
              pergunta: "Onde a dengue foi mais frequente em 2025?",
              resposta: dengue.nome,
              detalhe: `${dengue.valor} casos prováveis por 100 mil habitantes.`,
              href: "/estados?indicador=dengue",
            },
            {
              pergunta: "Do que mais se morre no Brasil?",
              resposta: causa.grupo.nome,
              detalhe: `${parte(causa.obitos, doencas.brasil.obitos_2025)} das mortes de 2025.`,
              href: "/doencas#causas",
            },
            {
              pergunta: "Por que mais se interna no SUS?",
              resposta: motivo.grupo.nome,
              detalhe: `${parte(motivo.internacoes, internacoes.brasil.internacoes_2025)} das internações de 2025.`,
              href: "/internacoes#diagnosticos",
            },
            {
              pergunta: "Como dois lugares se comparam?",
              resposta: "Coloque lado a lado",
              detalhe: "Duas cidades, dois estados ou uma cidade e o Brasil.",
              href: "/comparar",
            },
          ]}
        />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-heading text-2xl">O Brasil em cinco números</h2>
          <SeloPreliminar />
        </div>
        <QuadroIndicadores lugar={brasil} />
      </section>

      <section id="estados" className="flex scroll-mt-36 flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <h2 className="font-heading text-2xl">Compare os estados</h2>
          <Link href="/estados" className="text-sm font-medium text-primary underline underline-offset-2">
            Ver a tabela completa e as regiões
          </Link>
        </div>
        <ExplorarEstados {...dadosParaExplorar} />
      </section>

      <div id="nascimentos" className="scroll-mt-36">
        <PerfilNascimentos dados={brasil} />
      </div>

      <section className="grid items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <CardTitle>Mortalidade infantil desde {brasil.ripsa_infantil[0]?.ano}</CardTitle>
              <Situacao tipo="Estimativa" />
            </div>
            <CardDescription>
              Estimativa da Ripsa, que corrige as mortes não registradas. Vai até {ripsa?.ano ?? "o último ano publicado"} e
              não deve ser emendada com a taxa registrada de 2025, {decimal(brasil.tmi_2025, 1)}.{" "}
              <Link href="/metodologia#mortalidade-infantil" className="font-medium text-primary underline underline-offset-2">
                Entenda a diferença
              </Link>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Serie
              pontos={brasil.ripsa_infantil}
              titulo="Mortalidade infantil estimada no Brasil"
              rotulo="Óbitos de menores de 1 ano por mil nascidos vivos"
            />
            <div className="mt-3">
              <Fonte itens={["ripsa"]} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Gasto com saúde em 2025</CardTitle>
            <CardDescription>
              {despesaLiquidada("cada governo")} O gasto do estado e o da prefeitura são contas diferentes e não devem ser somados com o da União.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Governos estaduais</p>
              <p className="font-heading valor-longo">{bilhoes(brasil.gasto_estados_2025)}</p>
              <p className="text-sm text-muted-foreground">{brasil.estados_com_gasto} de 27 declarações</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Prefeituras</p>
              <p className="font-heading valor-longo">{bilhoes(brasil.gasto_prefeituras_2025)}</p>
              <p className="text-sm text-muted-foreground">
                {inteiro(brasil.prefeituras_com_gasto)} de {inteiro(brasil.municipios)} municípios
              </p>
            </div>
          </CardContent>
          <CardContent>
            <Fonte itens={["gasto"]} />
          </CardContent>
        </Card>
      </section>

      <p className="text-sm text-muted-foreground">
        Os arquivos de óbitos e nascimentos de 2025 foram atualizados em {atualizacaoVital2025}. Anos recentes ainda podem ser
        revistos pela fonte.{" "}
        <Link href="/metodologia" className="font-medium text-primary underline underline-offset-2">
          Como ler estes números
        </Link>
      </p>
    </div>
  );
}
