import { Fonte } from "@/components/fonte";
import { painel } from "@/lib/dados";
import { competenciaLeitos, decimal } from "@/lib/formato";

export default function MetodologiaPage() {
  const { brasil } = painel;
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6 text-base leading-7">
      <h1 className="font-heading text-4xl tracking-tight">Como ler estes números</h1>
      <p>
        O painel junta fontes oficiais abertas. Ele mostra o Brasil, cada estado e cada município. Os arquivos de origem
        e o script que monta os números ficam no repositório, em <code>scripts/</code>.
      </p>
      <p className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
        A taxa grande da página inicial, {decimal(brasil.tmi_2025, 1)} por mil, conta os óbitos e os nascimentos
        registrados em 2025. A série da Ripsa usa uma estimativa, com correção de sub-registro, e vai só até{" "}
        {brasil.ripsa_infantil.at(-1)?.ano}. Por isso os dois números não coincidem.
      </p>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">Mortalidade infantil</h2>
        <p>
          Para 2024 e 2025, a taxa é o número de óbitos não fetais de menores de 1 ano dividido pelos nascidos vivos,
          vezes mil. Os óbitos vêm do Sistema de Informação sobre Mortalidade. Os nascimentos vêm do Sinasc. Os dois
          usam o município de residência da mãe.
        </p>
        <Fonte itens={["sim", "sinasc"]} />
        <p>
          No SIM, a idade menor de 1 ano aparece como menos de 1 hora, horas, dias, meses de 1 a 11, ou o código 400,
          quando se sabe que a criança tinha menos de 1 ano sem o detalhe. Menores de 5 anos somam também quem morreu
          com 1, 2, 3 ou 4 anos.
        </p>
        <p>
          Essa conta usa o registro, sem a correção de sub-registro. A Ripsa publica outra taxa, estimada, para o Brasil
          e para os estados, até {brasil.ripsa_infantil.at(-1)?.ano}. As duas séries não devem ser misturadas. A Ripsa
          não publica a taxa municipal, porque em cidade pequena o número oscila demais. Por isso o ranking municipal
          exige pelo menos 300 nascidos vivos no ano. A página da cidade mostra sempre os óbitos e os nascimentos.
        </p>
        <Fonte itens={["ripsa"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">Leitos</h2>
        <p>
          Os leitos vêm do CNES, competência {competenciaLeitos(brasil.leitos_competencia)}. O painel soma os leitos
          SUS e os leitos existentes de cada estabelecimento e divide pela população estimada do IBGE em 2025. O leito
          conta no município do hospital. Quem mora numa cidade sem hospital costuma ser internado em outra.
        </p>
        <Fonte itens={["leitos", "populacao"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">Atenção primária</h2>
        <p>
          A cobertura é a cobertura potencial da APS publicada pelo Ministério da Saúde em {brasil.aps_competencia}.
          Ela estima quantas pessoas as equipes podem atender, pela capacidade cadastrada, e divide pela população de
          referência do próprio relatório. Pode passar de 100%. No estado e no Brasil, a conta soma a capacidade e a
          população dos municípios, em vez de tirar a média das porcentagens.
        </p>
        <Fonte itens={["aps"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">Gasto</h2>
        <p>
          O gasto é a despesa liquidada na função 10, Saúde, da Declaração das Contas Anuais, anexo I-E, no Siconfi do
          Tesouro Nacional. Para o município, vale a prefeitura. Para o estado, vale o governo estadual. O gasto por
          habitante divide esse valor pela população do IBGE em 2025, que pode diferir da população informada na
          própria declaração.
        </p>
        <p>
          Não some o gasto da prefeitura com o do estado. Parte do dinheiro que o estado gasta atende moradores dos
          municípios, e transferências podem aparecer nas duas contas. O gasto direto da União não entra neste painel.
          Município ou estado sem declaração aparece sem valor.
        </p>
        <Fonte itens={["gasto", "populacao"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">População</h2>
        <p>
          A população é a estimativa do IBGE para 2025, tabela 6579 do Sidra. O Distrito Federal entra como estado, e
          Brasília entra como o município correspondente.
        </p>
        <Fonte itens={["populacao"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">O que o painel não diz</h2>
        <p>
          Taxa maior não prova, sozinha, que o serviço piorou. Registro incompleto, hospital de referência e tamanho da
          população mudam a leitura. Óbito sem município de residência fica fora da soma municipal: em 2025 foram{" "}
          {brasil.obitos_sem_municipio_2025} óbitos infantis ou de menores de 5 anos nessa situação, e{" "}
          {brasil.nascidos_sem_municipio_2025} nascimentos. Quando o código aponta só o estado, o registro entra no
          total do estado e do Brasil e fica fora da página de qualquer município.
        </p>
      </section>
    </article>
  );
}
