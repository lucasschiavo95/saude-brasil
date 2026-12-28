# Saúde no Brasil

Painel independente com a saúde no país, em cada estado e em cada município: mortalidade infantil e neonatal, perfil dos nascimentos, dengue, chikungunya, zika, causas de morte, internações do SUS, leitos, cobertura da atenção primária e gasto público com saúde. Não é um site do governo.

![Página inicial do painel](docs/painel.jpg)

![Mapa dos estados pela mortalidade infantil de 2025](docs/mapa-estados.jpg)

![Mapa dos municípios de São Paulo](docs/mapa-municipios.jpg)

Os números vêm de fontes oficiais abertas. A página Como ler explica cada conta e o que ela não diz. Os arquivos de óbitos e nascimentos de 2025 foram atualizados em 18 de dezembro de 2026 e ainda podem ser revistos.

## O que dá para fazer

- Ver o Brasil: mortalidade infantil, neonatal e de menores de 5 anos em 2025, peso ao nascer, prematuridade, pré-natal, cesáreas, dengue, chikungunya, zika, causas de morte, internações do SUS, leitos, atenção primária e gasto
- Ver os casos prováveis de dengue, chikungunya e zika, as causas de morte e as internações do SUS de cada estado e de cada município
- Ver as cinco regiões, com a taxa somada a partir dos estados
- Comparar os 27 estados
- Ver o mapa dos estados e, em cada estado, o mapa dos municípios, com busca pelo nome da cidade
- Comparar 2024 e 2025 na página do município
- Buscar qualquer município ou estado e abrir a página
- Comparar dois lugares lado a lado, ver a diferença das taxas e baixar essa comparação
- Ver o ranking nacional dos municípios com pelo menos 300 nascidos vivos
- Filtrar e ordenar a lista de municípios
- Baixar a tabela dos municípios
- Ler a série estimada da Ripsa, de 2000 até o último ano publicado
- Alternar entre o modo claro e o modo noturno

## Como rodar

```bash
npm install
npm run dev
```

Para conferir os números e a busca:

```bash
npm test
```

`npm test` compara o painel com os totais de nascimentos e de óbitos infantis de cada estado, em 2024 e em 2025, contados de novo nos arquivos do SIM e do Sinasc. Também confere os casos prováveis de dengue, chikungunya e zika, os óbitos não fetais e as internações do SUS. Esses totais ficam em `src/data/totais-oficiais.json`, em `src/data/totais-doencas.json` e em `src/data/totais-internacoes.json`. Para refazer os totais de nascimentos e de óbitos infantis, com os arquivos oficiais em `/tmp/saude-raw`:

```bash
python3 scripts/contar_totais_oficiais.py
```

No GitHub, cada envio para o repositório roda o teste, o lint e o build.

Os JSON em `src/data/` já vêm montados. Para refazer a base:

```bash
scripts/baixar.sh
python3 scripts/baixar_gasto.py
python3 scripts/montar_dados.py
python3 scripts/montar_doencas.py
python3 scripts/contar_doencas.py
python3 scripts/montar_internacoes.py
python3 scripts/contar_internacoes.py
python3 scripts/testar_dados.py
```

`baixar.sh` grava os arquivos grandes em `/tmp/saude-raw`. Os arquivos de AIH ficam em `/tmp/saude-raw/sih`. Para ler esses arquivos, instale `pyreaddbc` e `dbfread`. O gasto de todos os municípios leva alguns minutos, porque o Siconfi responde um ente de cada vez. A contagem das internações também leva alguns minutos.

## Como citar

Cite a fonte oficial de cada número: SIM e Sinasc, do Ministério da Saúde, para óbitos, causas de morte e nascimentos; Sinan, para a dengue, a chikungunya e a zika; SIH/SUS, para as internações; Ripsa, para a série estimada; CNES, para leitos; Relatórios Públicos da APS, para a atenção primária; Siconfi, para o gasto; IBGE, para a população. Este painel é independente. Os arquivos de origem e as contas estão neste repositório.

## Avisar um número

Se um número do painel não bater com a fonte oficial, abra uma issue com a página, o valor mostrado e o valor da fonte.

## Licença

O código deste repositório está sob a licença MIT. Os números oficiais continuam com os termos de cada fonte.

## Fontes

| Dado | Fonte |
|---|---|
| Óbitos e causas de morte | SIM, Ministério da Saúde, arquivos de 2024 e 2025 |
| Dengue, chikungunya e zika | Sinan, Ministério da Saúde, arquivos de 2024 e 2025, atualizados em 26 de dezembro de 2026 |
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
- A incidência de dengue, chikungunya e zika usa os casos prováveis, pelo município de residência. Caso confirmado e óbito seguem a classificação e o critério do Sinan. No Espírito Santo, os arquivos de dengue e de chikungunya guardam só os casos do Sinan Online, e o de zika guarda os do Sinan Net. Caso sem município entra no Brasil; quando o código aponta só o estado, entra também no estado.
- A internação do SUS conta a AIH aprovada, sem a continuação da longa permanência, pelo município de residência e pela competência de processamento. Transferência e reinternação entram de novo. A conta não inclui internação fora do SUS.
- Em município pequeno a taxa muda muito de um ano para outro. O ranking exige 300 nascidos vivos. A página da cidade destaca os óbitos e os nascimentos.
- Leito conta no município do hospital. A taxa de leitos é por mil habitantes.
- A cobertura da atenção primária é a capacidade das equipes, não a porcentagem de pessoas atendidas.
- Gasto da prefeitura e gasto do governo do estado são contas separadas. O gasto direto da União não entra.
