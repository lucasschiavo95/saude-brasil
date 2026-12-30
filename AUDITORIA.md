# Como auditar o painel

Este roteiro é para quem não participou do projeto e quer recalcular números do painel a partir das fontes oficiais. Vale mais fazer a conta com ferramenta própria (R, Python, Stata, TabNet) do que rodar os scripts daqui.

## Situação

Nenhuma auditoria externa foi registrada até agora. Os testes do repositório são feitos pelo próprio projeto e não substituem a conferência de outra pessoa.

| Data | Quem auditou | Área e vínculo com o projeto | Números recalculados | Resultado |
|---|---|---|---|---|
| — | — | — | — | — |

## Antes de começar

1. Baixe os arquivos pelos endereços de [`docs/arquivos-de-origem.csv`](docs/arquivos-de-origem.csv).
2. Compare o SHA-256 de cada um com o do registro. Se for diferente, a fonte trocou o arquivo depois da montagem da base, e uma diferença no número pode vir daí.
3. Faça a conta antes de olhar o valor do painel.

## Três números para recalcular

### 1. Mortalidade infantil no Brasil em 2025

- Arquivos: `sim2025.zip` e `sinasc2025.zip`.
- Numerador: óbitos não fetais (`TIPOBITO` = 2) de menores de 1 ano (`IDADE` que começa por 0, 1, 2 ou 3, ou igual a 400).
- Denominador: todas as linhas do Sinasc.
- Conta: numerador ÷ denominador × 1.000.
- Onde ver no painel: [página inicial](https://lucasschiavo95.github.io/saude-brasil/), no primeiro cartão.

### 2. Casos prováveis de dengue em um estado em 2025

- Arquivo: `dengue2025.zip`.
- Conta: linhas com `ID_AGRAVO` = A90 e `CLASSI_FIN` diferente de 5, pelo estado de residência (os dois primeiros dígitos de `ID_MN_RESI` ou, sem ele, `SG_UF`).
- Onde ver no painel: página do estado, em Doenças.

### 3. Internações do SUS de moradores de um município em 2025

- Arquivos: os 324 `RD??25??.dbc`, porque o morador pode ter sido internado em outro estado.
- Conta: linhas com `IDENT` diferente de 5, pelo município de residência (`MUNIC_RES`).
- Onde ver no painel: página da cidade, em Internações.

Escolha o estado e o município por sorteio, ou use os que você conhece bem. As regras completas estão em [Como ler](https://lucasschiavo95.github.io/saude-brasil/metodologia/).

## Como registrar o resultado

Abra uma [issue](https://github.com/lucasschiavo95/saude-brasil/issues/new/choose) com:

- seu nome ou instituição, sua área e se tem algum vínculo com o autor;
- a data, a ferramenta e o SHA-256 dos arquivos usados;
- para cada número: o valor que você achou, o valor do painel e a diferença;
- o código ou a consulta, se puder.

O resultado entra na tabela acima mesmo quando não bater. Se houver erro no painel, a correção vai citar a issue.
