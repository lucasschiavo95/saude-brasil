# Saúde no Brasil

Painel independente com a saúde no país, em cada estado e em cada município: mortalidade infantil e neonatal, perfil dos nascimentos, doenças de notificação, causas de morte, internações do SUS, leitos, cobertura da atenção primária e gasto público com saúde. Não é um site do governo.

Site: https://saudenobrasil.vercel.app/ (cópia em https://lucasschiavo95.github.io/saude-brasil/)

![Demonstração: busca de uma cidade, gráfico dos estados com filtros e comparação](docs/navegacao.gif)

![Página inicial do painel](docs/painel.jpg)

![Mapa dos estados pela mortalidade infantil de 2025](docs/mapa-estados.jpg)

![Mapa dos municípios de São Paulo](docs/mapa-municipios.jpg)

Os números vêm de fontes oficiais abertas. A página Como ler explica cada conta e o que ela não diz. Os arquivos de óbitos e nascimentos de 2025 foram atualizados em 18 de dezembro de 2026 e ainda podem ser revistos.

## O que dá para fazer

- Ver o Brasil: mortalidade infantil, neonatal e de menores de 5 anos em 2025, peso ao nascer, prematuridade, pré-natal, cesáreas, doenças de notificação, causas de morte, internações do SUS, leitos, atenção primária e gasto
- Ver casos prováveis, confirmações e óbitos por dengue, chikungunya e zika; notificações de tuberculose, hanseníase, malária, meningite, coqueluche, sífilis, leptospirose, HIV e aids; causas de morte e internações do SUS, em cada estado e município
- Ver as cinco regiões, com a taxa somada a partir dos estados
- Começar por uma pergunta, como “Onde há mais leitos do SUS por habitante?”, já respondida com o número do painel
- Comparar os 27 estados em gráfico, por indicador, ano e região, e ordenar a tabela por qualquer coluna; o link guarda a escolha
- Ver o mapa dos estados e, em cada estado, o mapa dos municípios, com busca pelo nome da cidade
- Comparar 2024 e 2025 na página do município
- Buscar qualquer município ou estado e abrir a página, mesmo com erro de digitação
- Comparar dois lugares lado a lado, ver a diferença das taxas e compartilhar essa comparação por um link
- Baixar os gráficos em imagem, já com a fonte e as ressalvas, e os números em tabela, com a fonte em cada linha
- Voltar às últimas cidades pesquisadas, guardadas só no navegador
- Ver o aviso junto do número quando ele é parcial, como a dengue no Espírito Santo
- Ver o ranking nacional dos municípios com pelo menos 300 nascidos vivos
- Filtrar e ordenar a lista de municípios
- Baixar a tabela dos municípios
- Ler a série estimada da Ripsa, de 2000 até o último ano publicado
- Alternar entre o modo claro e o modo noturno

## Como funciona

```mermaid
flowchart LR
  A["Arquivos oficiais<br/>SIM, Sinasc, Sinan, SIH, CNES,<br/>APS, Siconfi, IBGE, Ripsa"] -->|"baixar.sh<br/>baixar_gasto.py"| B["/tmp/saude-raw"]
  B -->|"montar_*.py"| C["src/data/*.json<br/>Brasil, 27 estados e municípios"]
  B -->|"contar_*.py<br/>segunda contagem"| D["src/data/totais-*.json"]
  C --> E{"npm test"}
  D --> E
  E -->|"next build"| F["Site estático"]
  F -->|"preparar_pages.py"| G["GitHub Pages"]
```

Não há servidor nem banco de dados. Os scripts em Python leem os microdados e gravam arquivos JSON; o Next.js gera uma página pronta para cada estado e município; o navegador só cuida da busca, dos filtros e dos gráficos.

| Pasta | O que tem |
|---|---|
| `scripts/` | Download, montagem da base, segunda contagem e testes dos dados |
| `src/data/` | A base pronta, em JSON |
| `src/lib/` | Regras: taxas, formatos, busca, comparação, avisos, exportação e fontes |
| `src/components/` | Gráficos, tabelas, cartões e navegação |
| `src/app/` | As páginas |
| `testes/` | Testes da busca, dos gráficos, das regiões, da exportação e, no navegador, do cabeçalho, da busca, da acessibilidade e dos modos claro e noturno |

## Como rodar

```bash
npm install
npm run dev
```

Para conferir os números, a busca e a ordem dos gráficos:

```bash
npm test
```

`npm test` compara o painel com os totais de nascimentos e de óbitos infantis de cada estado, em 2024 e em 2025, contados de novo nos arquivos do SIM e do Sinasc. Também confere os casos prováveis de dengue, os óbitos não fetais e as internações do SUS. Esses totais ficam em `src/data/totais-oficiais.json`, em `src/data/totais-doencas.json` e em `src/data/totais-internacoes.json`. Para refazer os totais de nascimentos e de óbitos infantis, com os arquivos oficiais em `/tmp/saude-raw`:

```bash
python3 scripts/contar_totais_oficiais.py
```

Para conferir no navegador o cabeçalho, em oito larguras e com a letra aumentada, a busca e a acessibilidade, gere o site e rode o teste:

```bash
PAGES_BASE_PATH=/saude-brasil npm run build
npx playwright install chromium
npm run test:site
```

O teste falha se a página rolar para o lado, se uma parte do cabeçalho cobrir outra ou ficar espremida, se um menu sair da tela, se o cabeçalho esconder o item escolhido pelo teclado ou se a busca não levar ao lugar certo, por toque ou por teclado. Também falha se o axe-core achar um problema de contraste, de nome para o leitor de tela, de títulos ou de tabelas, nos modos claro e noturno, no computador e no celular. O axe-core pega só parte dos problemas: não substitui o teste com leitor de tela e com pessoas. O teste roda antes de cada publicação.

Além dos totais, `scripts/testar_integridade.py` confere todos os municípios e estados, sem número escrito à mão:

- lugar repetido, faltando ou no estado errado, e campo vazio ou negativo
- município ≤ estado ≤ Brasil em cada campo, com poucos registros sem município
- cada taxa refeita a partir do numerador e do denominador
- causas de morte e diagnósticos que fecham com o total
- queda brusca de um ano para o outro, sinal de arquivo que não cobre o ano todo
- datas de referência iguais nos dados, no site e neste arquivo

`scripts/testar_conferencia.py` testa o próprio teste: estraga uma cópia da base de 20 maneiras e exige que cada erro seja percebido.

No GitHub, cada envio para o repositório roda o teste, o lint e o build.

Os JSON em `src/data/` já vêm montados. Para refazer a base:

```bash
scripts/baixar.sh
python3 scripts/registrar_fontes.py
python3 scripts/baixar_gasto.py
python3 scripts/montar_dados.py
python3 scripts/montar_doencas.py
python3 scripts/montar_arboviroses.py
python3 scripts/montar_outras_doencas.py
python3 scripts/montar_hiv.py
python3 scripts/contar_doencas.py
python3 scripts/montar_internacoes.py
python3 scripts/contar_internacoes.py
python3 scripts/testar_dados.py
```

`baixar.sh` grava os arquivos grandes em `/tmp/saude-raw`. Os arquivos de AIH ficam em `/tmp/saude-raw/sih`. Para ler os arquivos DBC do SIH e do Sinan, instale `pyreaddbc` e `dbfread`. O gasto de todos os municípios leva alguns minutos, porque o Siconfi responde um ente de cada vez. A contagem das internações e das notificações do Sinan também leva alguns minutos. Os microdados DBC do Sinan são baixados pelo [espelho S3 do FTP do DATASUS](https://rfsaldanha.github.io/data-projects/s3-datasus-ftp-mirror.html).

## Como citar

Cite a fonte oficial de cada número: SIM e Sinasc, do Ministério da Saúde, para óbitos, causas de morte e nascimentos; Sinan, para as doenças notificáveis; SIH/SUS, para as internações; Ripsa, para a série estimada; CNES, para leitos; Relatórios Públicos da APS, para a atenção primária; Siconfi, para o gasto; IBGE, para a população. Este painel é independente. Os arquivos de origem e as contas estão neste repositório.

## Tabelas para baixar

Os arquivos CSV usam ponto e vírgula entre as colunas, vírgula nos decimais e UTF-8, para abrir direto no Excel em português. Em Python: `pandas.read_csv(arquivo, sep=";", decimal=",")`.

## Versão dos arquivos de origem

[`docs/arquivos-de-origem.csv`](docs/arquivos-de-origem.csv) guarda o tamanho, a data na fonte e o SHA-256 de cada arquivo do DATASUS e do Ministério da Saúde que `baixar.sh` busca por um endereço fixo. Assim dá para separar uma mudança da fonte de uma mudança dos scripts. Para saber quais arquivos a fonte trocou desde então, sem baixar nada:

```bash
python3 scripts/registrar_fontes.py --conferir
```

Ao refazer a base, rode `python3 scripts/registrar_fontes.py` depois de `baixar.sh` e envie o CSV junto com os JSON novos.

Em 30 de dezembro de 2026, o próprio projeto refez as contas do painel a partir das fontes:

- **Mortalidade infantil, nascimentos, doenças, causas de morte, internações (também por diagnóstico), leitos e série da Ripsa:** todos os valores bateram.
- **População:** igual à tabela 6579 do Sidra/IBGE nos 5.571 municípios, nos estados e no Brasil.
- **Gasto com saúde:** 11.327 das 11.331 consultas ao Siconfi deram o mesmo resultado. As outras quatro mudaram na fonte depois da coleta: Buriti Bravo (MA), Barcarena (PA) e Cuité (PB), em 2025, e Agrolândia (SC), em 2024. O painel passou a usar os valores de 30 de dezembro de 2026; Cuité ficou sem declaração, porque a dela saiu do Siconfi.
- **Atenção primária:** a população bateu. As equipes de outubro continuam em dobro na fonte, e a metade delas é igual ao número do painel nos 5.570 municípios com dado.

Naquele dia, a fonte trocou os dois arquivos de hanseníase (`HANSBR24.dbc` e `HANSBR25.dbc`), e o painel passou a usar os novos. A versão anterior continua no histórico do Git.

O registro prova qual arquivo foi usado, mas não guarda o arquivo: são 2,9 GB. População, atenção primária e gasto vêm de consultas, e não de arquivos; deles, o que fica guardado é o valor de cada município em `src/data/`, no histórico do Git.

## Auditoria e quem faz

O painel é um projeto pessoal de Lucas Schiavo, sem financiamento, patrocínio ou anúncio, e sem vínculo do autor com partido, governo, empresa ou entidade da área da saúde. O próprio autor mantém o painel e atualiza os dados sem prazo fixo. Ainda não houve auditoria externa. [`AUDITORIA.md`](AUDITORIA.md) traz o roteiro para quem quiser recalcular os números.

## Avisar um número

Se um número do painel não bater com a fonte oficial, abra uma issue com a página, o valor mostrado e o valor da fonte.

## Licença

O código deste repositório está sob a licença MIT. Os números oficiais continuam com os termos de cada fonte.

## Fontes

| Dado | Fonte |
|---|---|
| Óbitos e causas de morte | SIM, Ministério da Saúde, arquivos de 2024 e 2025 |
| Dengue | Sinan, Ministério da Saúde, arquivos de 2024 e 2025, atualizados em 26 de dezembro de 2026 |
| Chikungunya | Sinan, Ministério da Saúde, arquivos de 2024 e 2025, atualizados em 26 de dezembro de 2026 |
| Zika | Sinan, Ministério da Saúde, arquivos de 2024 e 2025, atualizados em 26 de dezembro de 2026 |
| Tuberculose, hanseníase, malária, meningite, coqueluche, sífilis adquirida/congênita/gestacional e leptospirose | Microdados do Sinan/DATASUS de 2024 e 2025; arquivos consultados em 30 de dezembro de 2026. Leptospirose: arquivo final de 2024 e preliminar de 2025; demais agravos: arquivos preliminares |
| HIV e aids | Microdados Sinan/DATASUS de 2023 e 2024, agregados pelo ano de diagnóstico e município de residência. Para aids, só entra origem Sinan; os anos são preliminares; não há DBC nacional de 2025 e a carga de 2024 pode não incluir atualizações posteriores |
| Febre amarela | Não incluída: a base da CGARB conta confirmados por local provável de infecção e combina fontes além do Sinan, sem município de residência |
| Internações do SUS | SIH/SUS, Ministério da Saúde, arquivos reduzidos de AIH, competência de 2024 e de 2025 |
| Nascidos vivos | Sinasc, Ministério da Saúde, 2024 e 2025 |
| Série estimada de mortalidade | Ripsa, Portal de Dados Abertos do SUS |
| Leitos | CNES, leitos cadastrados, competência mais recente de 2026 no arquivo anual |
| Atenção primária | Relatórios Públicos da APS, competência 10/2026 |
| Gasto com saúde | Siconfi, DCA Anexo I-E, despesa liquidada da função 10 |
| População e lista de municípios | IBGE, estimativa 2025 e API de localidades |
| Contorno dos estados e dos municípios | IBGE, malha territorial mínima |

## Cuidados

- A taxa municipal usa o registro do SIM e do Sinasc. A série da Ripsa usa estimativa com correção de sub-registro. Não misture as duas.
- A mortalidade neonatal conta os primeiros 28 dias. Peso, gestação, pré-natal e tipo de parto usam só os nascimentos com aquele campo preenchido.
- Os arquivos de óbitos e nascimentos de 2025 foram atualizados em 18 de dezembro de 2026 e ainda podem ser revistos. Os de dengue, chikungunya e zika foram atualizados em 26 de dezembro de 2026.
- Em dengue, chikungunya e zika, casos prováveis são as notificações não descartadas. Para a zika, uma nota do Ministério da Saúde de 2026 usa um critério mais restrito, que dá um total menor. Confirmação e óbito pelo agravo seguem a classificação final e o desfecho registrados no Sinan. A taxa de casos prováveis usa o município de residência e a população do IBGE em 2025.
- Desde 2020, o Espírito Santo também registra arboviroses no e-SUS Vigilância em Saúde. Os arquivos usados no painel trazem dengue e chikungunya do Sinan Online e zika do Sinan Net; eles não incluem os registros adicionais do e-SUS.
- Para as demais doenças, a tabela conta notificações do Sinan, descarta os registros marcados como duplicidade e mostra confirmações e óbitos somente quando o arquivo tem esses campos. A taxa exibida é de notificações por 100 mil habitantes, não de casos confirmados. Os microdados preliminares podem ser revistos, e uma notificação não equivale necessariamente a uma pessoa única.
- A malária do painel vem do Sinan e cobre só os estados de fora da região amazônica. No Acre, Amazonas, Amapá, Maranhão, Mato Grosso, Pará, Rondônia, Roraima e Tocantins, ela é notificada no Sivep-Malária, e o painel não mostra número.
- Os arquivos de sífilis de 2025 e de HIV e aids de 2024 só estão completos até junho. O painel conta de janeiro a junho, mostra o mesmo período do ano anterior e não calcula taxa para o ano incompleto. O último mês completo fica em `mes_final_2025`, em `scripts/montar_outras_doencas.py`, e em `MES_FINAL_2024`, em `scripts/montar_hiv.py`; confira os dois ao baixar arquivos novos.
- O óbito da hanseníase é a saída por óbito durante o tratamento, por qualquer causa.
- A internação do SUS conta a AIH aprovada, sem a continuação da longa permanência, pelo município de residência e pela competência de processamento. Transferência e reinternação entram de novo. A conta não inclui internação fora do SUS.
- O Distrito Federal só tem Brasília. A ficha de morador do DF sem o código da cidade conta nas duas páginas, que mostram o mesmo número.
- Em município pequeno a taxa muda muito de um ano para outro. O ranking exige 300 nascidos vivos. A página da cidade destaca os óbitos e os nascimentos.
- Leito conta no município do hospital. A taxa de leitos é por mil habitantes.
- A cobertura da atenção primária é a capacidade das equipes, não a porcentagem de pessoas atendidas.
- Em 29 de dezembro de 2026, o relatório da atenção primária mostrava as equipes de outubro de 2026 em dobro: 112.778 equipes de Saúde da Família, contra 56.337 em setembro. O painel usa a coleta de 26 de dezembro, com 56.389. `montar_dados.py` para se o arquivo vier assim, e `npm test` também acusa. Se isso acontecer, espere a correção da fonte.
- Gasto da prefeitura e gasto do governo do estado são contas separadas. O gasto direto da União não entra.
