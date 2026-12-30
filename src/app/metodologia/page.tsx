import { Citacao } from "@/components/citacao";
import { Fonte } from "@/components/fonte";
import { NestaPagina } from "@/components/nesta-pagina";
import { painel } from "@/lib/dados";
import { doencas } from "@/lib/doencas";
import {
  atualizacaoChikungunya,
  atualizacaoDengue,
  atualizacaoVital2025,
  atualizacaoZika,
  repositorio,
  site,
  boletimArboviroses,
  notaZika2026,
  situacaoMalaria,
} from "@/lib/fontes";
import { mesPorExtenso, decimal } from "@/lib/formato";
import { despesaLiquidada } from "@/lib/gasto";
import { metadados } from "@/lib/metadados";

export const metadata = metadados("Como ler os números", "De onde vem cada número, como a conta é feita e o que ela não diz.");

export default function MetodologiaPage() {
  const { brasil } = painel;
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6 text-base leading-7">
      <h1 className="font-heading text-4xl tracking-tight">Como ler estes números</h1>
      <p>
        Este painel é independente e não é um site do governo. Ele junta fontes oficiais abertas, mostra o Brasil, cada estado e cada município, e deixa comparar dois lugares. O gasto da comparação é o das prefeituras, por habitante. Os arquivos de origem
        e as contas ficam no{" "}
        <a href={repositorio} className="underline underline-offset-2 hover:text-foreground" target="_blank" rel="noreferrer">
          repositório
        </a>
        .
      </p>
      <p className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
        A taxa grande da página inicial, {decimal(brasil.tmi_2025, 1)} por mil nascidos vivos, conta os óbitos e os
        nascimentos registrados em 2025. Os arquivos desse ano foram atualizados em {atualizacaoVital2025} e ainda podem
        ser revistos. A série da Ripsa usa uma estimativa, com correção quando falta registro, e vai só até{" "}
        {brasil.ripsa_infantil.at(-1)?.ano}. Por isso os dois números não coincidem.
      </p>

      <NestaPagina
        itens={[
          { id: "mortalidade-infantil", rotulo: "Mortalidade infantil" },
          { id: "nascimentos", rotulo: "Nascimentos" },
          { id: "dengue", rotulo: "Dengue" },
          { id: "sinan", rotulo: "Outras doenças" },
          { id: "hiv", rotulo: "HIV e aids" },
          { id: "internacoes", rotulo: "Internações" },
          { id: "causas", rotulo: "Causas de morte" },
          { id: "leitos", rotulo: "Leitos" },
          { id: "atencao-primaria", rotulo: "Atenção primária" },
          { id: "gasto", rotulo: "Gasto" },
          { id: "quem-faz", rotulo: "Quem faz" },
          { id: "limites", rotulo: "Limites" },
        ]}
      />

      <section className="flex flex-col gap-2">
        <h2 id="palavras" className="font-heading scroll-mt-36 text-2xl">Palavras usadas no painel</h2>
        <p>
          Mortalidade infantil é a morte de bebê com menos de 1 ano. Mortalidade neonatal é a morte nos primeiros 28 dias.
          Nascido vivo é o bebê que nasceu com sinal de vida, mesmo que tenha morrido depois. Baixo peso é nascer com menos
          de 2.500 gramas. Prematuro é nascer antes de 37 semanas. Leito do SUS é o leito cadastrado para atendimento pelo
          sistema público, contado no município do hospital. Cobertura da atenção primária é a capacidade das equipes, não
          a porcentagem de pessoas atendidas. Notificação é o registro de um caso suspeito ou confirmado, feito pelo serviço
          de saúde. Em dengue, chikungunya e zika, caso provável é a suspeita que não foi descartada, e inclui os casos
          confirmados; a taxa de casos prováveis também é chamada de incidência. Nas outras doenças, o painel conta
          notificações. O traço (—) e “sem dado” marcam o que a fonte não informa; zero quer
          dizer que não houve registro.
        </p>
        <p>
          O selo Preliminar marca o número feito com um arquivo que a fonte ainda pode rever. O selo Estimativa marca a
          série da Ripsa, que corrige o que deixou de ser registrado e não deve ser comparada com a taxa de 2025. Leitos,
          atenção primária e gasto não têm selo: são o cadastro ou a declaração da data indicada em cada um.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="mortalidade-infantil" className="font-heading scroll-mt-36 text-2xl">Mortalidade infantil</h2>
        <p>
          Para 2024 e 2025, a taxa é o número de mortes de bebês com menos de 1 ano dividido pelos nascidos vivos, vezes
          mil. As mortes vêm do Sistema de Informação sobre Mortalidade. Os nascimentos vêm do Sinasc. Os dois usam o
          município onde a mãe mora. A conta junta as mortes e os nascimentos registrados no mesmo ano. Ela não acompanha
          os mesmos bebês: uma criança que morreu em 2025 pode ter nascido em 2024.
        </p>
        <Fonte itens={["sim", "sinasc"]} />
        <p>
          Entram as mortes de crianças com menos de 1 ano, inclusive quando o registro diz só isso, sem detalhar horas ou
          meses. Menores de 5 anos somam também quem morreu com 1, 2, 3 ou 4 anos. Ficam de fora os óbitos fetais.
        </p>
        <p>
          Essa conta usa o que foi registrado. O SIM e o Sinasc podem deixar de fora óbitos ou nascimentos, e isso pesa mais quando o número é pequeno. Uma taxa muito baixa ou muito alta pede essa cautela. A Ripsa publica outra taxa, estimada, para o Brasil e para os estados, até{" "}
          {brasil.ripsa_infantil.at(-1)?.ano}. As duas séries não devem ser misturadas. A Ripsa não publica a taxa de cada
          município, porque em cidade pequena o número oscila demais. Por isso o ranking municipal exige pelo menos 300
          nascidos vivos no ano. A página da cidade mostra sempre os óbitos e os nascimentos. Quando houve menos de 300
          nascimentos, o cartão destaca os óbitos, e a taxa fica no texto de apoio.
        </p>
        <p>
          Em “Como ler este número”, no cartão da mortalidade infantil, aparece uma margem aproximada de 95%. Ela trata os óbitos como
          uma contagem que oscila de um ano para outro e não corrige falta de registro. Em cidade com poucos óbitos, a
          margem fica larga. Duas cidades com margens que se cruzam não devem ser lidas como diferentes só pela taxa. Quando os nascimentos são tão poucos que a margem passaria de mil por mil, ela não aparece.
        </p>
        <p>
          Os arquivos de 2025 foram atualizados em {atualizacaoVital2025} e ainda podem ser revistos. Por isso as páginas
          de 2025 trazem esse aviso junto dos números.
        </p>
        <Fonte itens={["ripsa"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="mortalidade-neonatal" className="font-heading scroll-mt-36 text-2xl">Mortalidade neonatal</h2>
        <p>
          A mortalidade neonatal conta as mortes nos primeiros 28 dias completos de vida, divididas pelos nascidos vivos,
          vezes mil. No registro de idade do SIM, entram horas, dias de 0 a 27 e os códigos que indicam menos de 1 dia.
          As mortes de 28 dias até completar 1 ano aparecem à parte, como óbitos depois do período neonatal. Em 2025, as
          duas faixas somam os {brasil.obitos_infantis_2025.toLocaleString("pt-BR")} óbitos de menores de 1 ano.
        </p>
        <Fonte itens={["sim", "sinasc"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="nascimentos" className="font-heading scroll-mt-36 text-2xl">Peso, gestação, pré-natal e tipo de parto</h2>
        <p>
          Esses números vêm do Sinasc, pelo município de residência da mãe. Baixo peso é nascer com menos de 2.500 gramas.
          Prematuro é nascer antes de 37 semanas. Pré-natal com sete consultas ou mais usa a faixa já agrupada no arquivo.
          Cesárea usa o tipo de parto informado.
        </p>
        <p>
          Cada porcentagem divide pelo número de nascimentos em que aquele campo foi preenchido, e não pelo total de
          nascidos vivos. Peso ignorado, gestação ignorada, consultas ignoradas ou parto ignorado ficam de fora daquela
          conta. Em 2025, {brasil.peso_informado_2025.toLocaleString("pt-BR")} nascimentos tinham peso,{" "}
          {brasil.gestacao_informada_2025.toLocaleString("pt-BR")} tinham a duração da gestação,{" "}
          {brasil.consultas_informadas_2025.toLocaleString("pt-BR")} tinham o número de consultas e{" "}
          {brasil.parto_informado_2025.toLocaleString("pt-BR")} tinham o tipo de parto, de um total de{" "}
          {brasil.nascidos_2025.toLocaleString("pt-BR")}.
        </p>
        <Fonte itens={["sinasc"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="dengue" className="font-heading scroll-mt-36 text-2xl">Dengue</h2>
        <p>
          Os casos vêm dos arquivos de dengue do Sinan, publicados no portal de dados abertos do SUS e atualizados em{" "}
          {atualizacaoDengue}. Cada arquivo reúne as semanas epidemiológicas daquele ano. A conta usa o município de
          residência. Caso provável é a notificação de dengue que não foi descartada. Nos arquivos de 2024 e de 2025
          publicados nessa data, não havia registro classificado como descartado.
        </p>
        <p>
          Caso confirmado é a classificação final dengue, dengue com sinais de alarme ou dengue grave. Ficam de fora os
          casos inconclusivos e os que ainda não têm classificação. Sinais de alarme, dengue grave e óbito por dengue
          seguem a nota do próprio arquivo: classificação correspondente e critério laboratorial ou clínico-epidemiológico.
          O óbito exige também evolução “óbito pelo agravo”, isto é, morte causada pela
          própria doença. A taxa divide os casos prováveis pela população do IBGE em
          2025 e multiplica por 100 mil.
        </p>
        <p>
          Esses arquivos podem divergir um pouco dos números congelados pela vigilância de arboviroses. O painel Saúde de A
          a Z usa outra atualização. Desde 2020, o Espírito Santo registra arboviroses no e-SUS Vigilância em Saúde, e o
          arquivo aberto de dengue guarda só os casos desse estado que estão no Sinan Online. Em cidade pequena, poucos
          casos mudam muito a taxa. O painel não monta ranking nacional de municípios por dengue.
        </p>
        <Fonte itens={["dengue", "populacao"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="arboviroses" className="font-heading scroll-mt-36 text-2xl">Chikungunya e zika</h2>
        <p>
          Os casos vêm dos microdados do Sinan publicados no Portal de Dados Abertos do SUS. As bases de chikungunya
          foram atualizadas em {atualizacaoChikungunya}; as de zika, em {atualizacaoZika}. Cada arquivo corresponde ao
          ano de notificação e usa o município de residência. Caso provável é a notificação que não foi descartada. No
          arquivo de chikungunya, o descarte é a classificação final 5. No de zika, o descarte é a classificação final 2.
          A taxa divide esses casos pela população do IBGE em 2025 e multiplica por 100 mil.
        </p>
        <p>
          Contar como prováveis todos os casos notificados, menos os descartados, é a definição de um{" "}
          <a href={boletimArboviroses} className="underline underline-offset-2 hover:text-foreground" target="_blank" rel="noreferrer">
            boletim do Ministério da Saúde de 2024
          </a>{" "}
          para dengue, chikungunya e zika. Para a zika, uma{" "}
          <a href={notaZika2026} className="underline underline-offset-2 hover:text-foreground" target="_blank" rel="noreferrer">
            nota do Ministério de 2026
          </a>{" "}
          descreve os casos prováveis de outro jeito: “confirmados por sorologia ou critério clínico-epidemiológico”. Esse
          critério é mais restrito e dá um total menor. O painel mantém a definição do boletim e mostra os casos
          confirmados ao lado: em 2025, foram {doencas.brasil.zika_provaveis_2025.toLocaleString("pt-BR")} prováveis e{" "}
          {doencas.brasil.zika_confirmados_2025.toLocaleString("pt-BR")} confirmados no Brasil.
        </p>
        <p>
          Caso confirmado de chikungunya é a classificação final 13. Caso confirmado de zika é a classificação final 1. O
          óbito pelo agravo conta somente entre casos confirmados com evolução óbito pelo agravo. A série do Ministério
          da Saúde atualizada em 7 de julho de 2026 registra 264.038 casos prováveis de chikungunya em 2024 e 126.699 em
          2025, com 246 e 130 óbitos. Os arquivos abertos de 26 de dezembro de 2026 repetem esses totais do Brasil. Os
          arquivos podem divergir dos números divulgados nos boletins de vigilância, que podem usar outra data de
          congelamento ou incluir fontes adicionais.
        </p>
        <p>
          Caso sem município de residência entra no Brasil. Quando o código aponta só o estado, entra no estado e no
          Brasil. Em 2024, 1 caso provável de chikungunya ficou sem município e entra em Minas Gerais. Em 2025, 1 caso
          ficou sem município e entra em Mato Grosso. Nos arquivos de zika, 1 caso de 2024 e 3 de 2025 ficaram sem
          município e sem unidade da federação e entram só no Brasil.
        </p>
        <p>
          Desde 2020, o Espírito Santo também registra arboviroses no e-SUS Vigilância em Saúde. As bases usadas aqui
          contêm os registros do Sinan: chikungunya no Sinan Online e zika no Sinan Net. Elas não incluem os registros
          adicionais do e-SUS. Em municípios pequenos, poucos registros mudam muito a taxa; por isso, o painel não
          monta ranking municipal nacional dessas doenças.
        </p>
        <Fonte itens={["chikungunya", "zika", "populacao"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="sinan" className="font-heading scroll-mt-36 text-2xl">Outras notificações do Sinan</h2>
        <p>
          A tabela reúne tuberculose, hanseníase, malária, meningite, coqueluche, sífilis adquirida, congênita e em
          gestantes, e leptospirose. São microdados nacionais do Sinan/DATASUS consultados em {doencas.sinan_extracao}.
          Os arquivos de 2024 e 2025 são preliminares, exceto leptospirose de 2024, que é final. Os dados preliminares
          podem ser revisados pelo Ministério da Saúde.
        </p>
        <p>
          O total conta notificações registradas no ano do campo DT_NOTIFIC, depois de remover fichas marcadas como
          duplicidade para não contar. A notificação não representa necessariamente uma pessoa única. “Confirmados” conta
          a classificação final 1 somente nos agravos em que esse campo tem esse significado. A taxa mostrada divide as
          notificações pela população do IBGE em 2025 e multiplica por 100 mil; ela não é a taxa de casos confirmados
          e não deve ser comparada diretamente entre doenças.
        </p>
        <p>
          Os arquivos de sífilis de 2025 só estão completos até junho. Por isso, a tabela conta 2025 de janeiro a junho,
          mostra o mesmo período de 2024 ao lado e não calcula a taxa.
        </p>
        <p>
          A malária no Sinan cobre só os estados de fora da região amazônica. No Acre, Amazonas, Amapá, Maranhão, Mato
          Grosso, Pará, Rondônia, Roraima e Tocantins, ela é notificada no Sivep-Malária, que não tem arquivo aberto
          usado aqui. Nesses estados o painel não mostra número, e o total do Brasil deixa de fora quem mora neles. O{" "}
          <a href={situacaoMalaria} className="underline underline-offset-2 hover:text-foreground" target="_blank" rel="noreferrer">
            Ministério da Saúde
          </a>{" "}
          registrou 138.617 casos autóctones no país em 2024.
        </p>
        <p>
          Os óbitos contam os desfechos específicos registrados na ficha quando há esse campo: tuberculose, hanseníase,
          meningite, coqueluche, sífilis adquirida e congênita e leptospirose. Malária e sífilis em gestantes não têm
          contagem de óbitos nesta tabela. Na hanseníase, o campo registra a saída por óbito durante o tratamento, por
          qualquer causa; não é a contagem de mortes pela doença. Em municípios pequenos, poucos registros alteram bastante a taxa.
        </p>
        <Fonte itens={["sinan", "populacao"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="hiv" className="font-heading scroll-mt-36 text-2xl">HIV e aids</h2>
        <p>
          Os casos de HIV são agregados pelas fichas de adultos e crianças, pelo ano de diagnóstico (DT_DIAG) e município
          de residência. Para captar diagnósticos de 2023 notificados no ano seguinte, a conta inclui fichas de 2023 e 2024;
          para 2024, usa o arquivo de 2024, que só vai até junho. Para comparar os dois anos, a tabela conta também só os
          casos diagnosticados e notificados de janeiro a junho de cada um. Aids é apurada em AIDA/AIDC somente quando a origem do registro é
          Sinan (ORIGEM = 1), sem somar registros integrados do SIM e do Siscel/Siclom. Os indicadores de HIV e aids ficam
          separados porque não são categorias somáveis. Os dois anos são preliminares e podem receber revisões.
        </p>
        <p>
          Os valores refletem somente os registros nos arquivos Sinan disponíveis até 2024; não foi encontrado arquivo DBC nacional de 2025, então a carga de 2024 pode não incluir atualizações posteriores. O boletim nacional mais recente
          também incorpora casos de HIV no Siscel/Siclom e casos de aids no SIM e no Siscel/Siclom; por isso, seus totais
          consolidados não são diretamente comparáveis com esta extração. Registros sem código municipal reconhecido podem ficar nos totais Brasil/UF sem detalhe municipal.
        </p>
        <p>
          Febre amarela não entra na série por residência: a base recente da CGARB apresenta apenas casos confirmados pelo
          local provável de infecção, combina dados do Sinan com outras fontes de vigilância e não inclui município de
          residência nem suspeitas descartadas. Essa definição não é comparável com as notificações municipais desta página.
        </p>
        <Fonte itens={["sinan", "hiv_aids", "febre_amarela"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="internacoes" className="font-heading scroll-mt-36 text-2xl">Internações</h2>
        <p>
          As internações vêm dos arquivos reduzidos de AIH do SIH/SUS, publicados pelo DATASUS. Cada linha é uma AIH
          aprovada. O ano é o da competência de processamento, que em geral acompanha o mês da alta e pode trazer
          internação de mês anterior. A conta usa o município de residência.
        </p>
        <p>
          Internação, aqui, é a AIH aprovada sem a de continuação da longa permanência. Esse é o mesmo critério do TabNet
          para a quantidade de internações. Transferência e reinternação entram de novo, então o número não é a quantidade
          de pessoas. A média de permanência divide os dias de todas as AIH aprovadas, inclusive as de continuação, pelo
          número de internações. O óbito é a alta por morte na AIH de internação. A taxa de mortalidade hospitalar divide
          esses óbitos pelas internações e multiplica por 100. O valor é o valor aprovado da produção, e não o repasse
          efetivo ao hospital.
        </p>
        <p>
          O diagnóstico é o principal da AIH, agrupado pelos capítulos da CID-10. Lesão e envenenamento usam os códigos
          S00 a T98. A taxa divide as internações pela população do IBGE em 2025 e multiplica por 10 mil. A conta cobre só
          o SUS. Internação sem município de residência entra no Brasil. Quando o código aponta só o estado, entra no
          estado e no Brasil. Em cidade pequena, poucas internações mudam muito a taxa. O painel não monta ranking
          nacional de municípios por internação.
        </p>
        <p>
          A conta usa todos os diagnósticos do arquivo de AIH. O TabNet deixa de fora a internação cujo diagnóstico
          principal não está na tabela de conversão da CID-10 que ele usa. Em 2025, essa diferença foi de 578 internações
          no Brasil. Em 2024, foi de 416. Por isso o total do painel pode ficar um pouco acima do total publicado no
          TabNet.
        </p>
        <Fonte itens={["sih", "populacao"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="causas" className="font-heading scroll-mt-36 text-2xl">Causas de morte</h2>
        <p>
          As causas vêm da causa básica do SIM, nos óbitos não fetais de 2024 e de 2025, pelo município de residência. Os
          grupos seguem os capítulos da CID-10: aparelho circulatório, câncer e outros tumores (neoplasias), aparelho respiratório, causas externas (acidentes e violência),
          doenças endócrinas, infecciosas, aparelho digestivo, causas mal definidas e as demais causas. A taxa divide os
          óbitos do grupo pela população do IBGE em 2025 e multiplica por 100 mil. Óbito sem município de residência entra
          no Brasil. Quando o código aponta só o estado, entra no estado e no Brasil.
        </p>
        <p>
          Os arquivos de 2025 foram atualizados em {atualizacaoVital2025} e ainda podem ser revistos. Causa mal definida
          alta indica registro incompleto, e não uma doença em si.
        </p>
        <Fonte itens={["sim", "populacao"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="regioes" className="font-heading scroll-mt-36 text-2xl">Regiões</h2>
        <p>
          A tabela das cinco regiões soma os óbitos, os nascimentos e os demais registros dos estados de cada região.
          A taxa regional não é a média das taxas dos estados.
        </p>
        <p>
          O mapa dos estados e o mapa dos municípios usam a malha territorial mínima do IBGE. A cor mostra o tamanho do
          número. No mapa municipal, a taxa de mortalidade só entra na cor quando houve pelo menos 300 nascidos vivos.
          Dos 5.571 municípios do painel, 5.570 têm contorno. Boa Esperança do Norte, em Mato Grosso, ainda não aparece
          nesse contorno. O ranking nacional de municípios usa a mesma regra de 300 nascidos vivos.
        </p>
        <Fonte itens={["malha"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="leitos" className="font-heading scroll-mt-36 text-2xl">Leitos</h2>
        <p>
          Os leitos vêm do cadastro de estabelecimentos de saúde, o CNES, em {mesPorExtenso(brasil.leitos_competencia)}.
          O painel soma os leitos do SUS e divide pela população estimada do IBGE em 2025. O resultado é leitos por mil
          habitantes. O leito conta no município do hospital. Quem mora numa cidade sem hospital costuma ser internado em
          outra.
        </p>
        <Fonte itens={["leitos", "populacao"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="atencao-primaria" className="font-heading scroll-mt-36 text-2xl">Atenção primária</h2>
        <p>
          A cobertura é a cobertura potencial publicada pelo Ministério da Saúde em {mesPorExtenso(brasil.aps_competencia)}. Ela estima
          quantas pessoas as equipes cadastradas podem atender e divide pela população de referência do próprio relatório.
          Não é a porcentagem de quem foi atendido. Pode passar de 100%. No estado e no Brasil, a conta soma a capacidade
          e a população dos municípios, em vez de tirar a média das porcentagens.
        </p>
        <p>
          Em 29 de dezembro de 2026, o relatório do Ministério mostrava as equipes de outubro em dobro: 112.778 equipes de
          Saúde da Família no país, contra 56.337 em setembro. O painel usa os números coletados em 26 de dezembro, que
          seguem o padrão dos meses anteriores: 56.389 equipes. Por isso, a cobertura daqui pode ser a metade da que aparece na fonte.
        </p>
        <Fonte itens={["aps"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="gasto" className="font-heading scroll-mt-36 text-2xl">Gasto</h2>
        <p>
          O gasto com saúde vem da declaração anual de contas, no Siconfi do Tesouro Nacional.{" "}
          {despesaLiquidada("cada governo")} Para o
          município, vale a prefeitura. Para o estado, vale o governo estadual. O gasto por habitante divide esse valor
          pela população do IBGE em 2025, que pode diferir da população informada na própria declaração.
        </p>
        <p>
          Não some o gasto da prefeitura com o do estado. Parte do dinheiro que o estado gasta atende moradores dos
          municípios, e transferências podem aparecer nas duas contas. O gasto direto da União não entra neste painel.
          Município ou estado sem declaração aparece sem valor.
        </p>
        <Fonte itens={["gasto", "populacao"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="populacao" className="font-heading scroll-mt-36 text-2xl">População</h2>
        <p>
          A população é a estimativa do IBGE para 2025. O Distrito Federal entra como estado, e Brasília entra como o
          município correspondente.
        </p>
        <Fonte itens={["populacao"]} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="citar" className="font-heading scroll-mt-36 text-2xl">Como citar</h2>
        <p>Para citar o painel em um trabalho, no modelo da ABNT:</p>
        <Citacao ano={painel.gerado_em.slice(0, 4)} endereco={`${site}/`} />
        <p>
          Para citar um número, troque o endereço pelo da página em que ele aparece e cite também a fonte oficial.
        </p>
        <p>
          A fonte oficial de cada conta: SIM e Sinasc, do Ministério da Saúde, para
          óbitos, causas de morte e nascimentos; Sinan, para as doenças de notificação; SIH/SUS, para as internações; Ripsa, para a série estimada; CNES, para leitos;
          Relatórios Públicos da APS, para a atenção primária; Siconfi, para o gasto; IBGE, para a população. Este painel é independente. Os arquivos de
          origem e as contas estão no{" "}
          <a href={repositorio} className="underline underline-offset-2 hover:text-foreground" target="_blank" rel="noreferrer">
            repositório
          </a>
          .
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="quem-faz" className="font-heading scroll-mt-36 text-2xl">Quem faz este painel</h2>
        <p>
          O Saúde no Brasil é um projeto pessoal de Lucas Schiavo. Não recebe financiamento, patrocínio nem anúncio. O autor
          não tem vínculo com partido, governo, empresa ou entidade da área da saúde.
        </p>
        <p>
          O próprio autor mantém o painel e atualiza os dados sem prazo fixo. O rodapé de cada página mostra quando a base
          foi montada.
        </p>
        <p>
          O código, as contas e o histórico de mudanças são públicos. Os testes são do próprio projeto; ainda não houve
          auditoria externa. Quem quiser refazer as contas encontra o roteiro em{" "}
          <a href={`${repositorio}/blob/main/AUDITORIA.md`} className="underline underline-offset-2 hover:text-foreground" target="_blank" rel="noreferrer">
            Como auditar o painel
          </a>
          .
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="guarda" className="font-heading scroll-mt-36 text-2xl">O que o painel guarda</h2>
        <p>
          Este painel não pede cadastro, nome nem e-mail. No navegador, ele guarda só a escolha entre o modo claro e o
          modo noturno e os cinco últimos lugares abertos pela busca. Essa lista fica no seu aparelho, não é enviada para
          ninguém e pode ser apagada no próprio campo de busca.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 id="limites" className="font-heading scroll-mt-36 text-2xl">O que o painel não diz</h2>
        <p>
          Taxa maior não prova, sozinha, que o serviço piorou. Registro incompleto, hospital de referência e tamanho da
          população mudam a leitura. Em 2025, {brasil.obitos_sem_municipio_2025} óbitos de bebês ou de menores de 5 anos
          e {brasil.nascidos_sem_municipio_2025} nascimentos ficaram sem município de residência. Esses registros entram
          no total do Brasil. Quando o código aponta só o estado, o registro entra no total do estado e do Brasil e fica
          fora da página de qualquer município. A exceção é o Distrito Federal, que só tem Brasília: os dois mostram o mesmo
          número.
        </p>
        <p>
          Boa Esperança do Norte (MT) foi instalada em 1º de janeiro de 2025, com áreas de Nova Ubiratã e de Sorriso. Nas
          bases usadas aqui, não há nenhum óbito nem internação de 2025 com o código do município novo, e há só 18
          nascimentos. Parte dos registros dos moradores pode estar nas duas cidades de origem.
        </p>
      </section>
    </article>
  );
}
