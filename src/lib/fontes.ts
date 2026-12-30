export const atualizacaoVital2025 = "18 de dezembro de 2026";
export const atualizacaoDengue = "26 de dezembro de 2026";
export const atualizacaoChikungunya = "26 de dezembro de 2026";
export const atualizacaoZika = "26 de dezembro de 2026";

/** Definição de caso provável de dengue, chikungunya e zika. */
export const boletimArboviroses =
  "https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/boletins/epidemiologicos/edicoes/2024/boletim-epidemiologico-volume-55-no-11.pdf";
/** Usa outro critério para os casos prováveis de zika. */
export const notaZika2026 =
  "https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/estudos-e-notas-informativas/2026/nota-informativa-no-15-2026-cgarb-dedt-svsa-ms.pdf";
export const situacaoMalaria =
  "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/m/malaria/situacao-epidemiologica-da-malaria";

export const site = "https://lucasschiavo95.github.io/saude-brasil";

export const repositorio = "https://github.com/lucasschiavo95/saude-brasil";

export const fontes = {
  sim: {
    nome: "SIM, Ministério da Saúde",
    url: "https://dadosabertos.saude.gov.br/dataset/sim",
  },
  sinasc: {
    nome: "Sinasc, Ministério da Saúde",
    url: "https://dadosabertos.saude.gov.br/dataset/sistema-de-informacao-sobre-nascidos-vivos-sinasc",
  },
  ripsa: {
    nome: "Ripsa, Ministério da Saúde",
    url: "https://www.gov.br/saude/pt-br/composicao/seidigi/demas/ripsa",
  },
  leitos: {
    nome: "CNES, Ministério da Saúde",
    url: "https://dadosabertos.saude.gov.br/dataset/cnes_leitos_cadastrados",
  },
  aps: {
    nome: "Relatórios Públicos da APS",
    url: "https://relatorioaps.saude.gov.br/",
  },
  gasto: {
    nome: "Siconfi, Tesouro Nacional",
    url: "https://siconfi.tesouro.gov.br/siconfi/pages/public/consulta_finbra/finbra_list.jsf",
  },
  populacao: {
    nome: "IBGE, estimativa 2025",
    url: "https://sidra.ibge.gov.br/tabela/6579",
  },
  malha: {
    nome: "IBGE, malha territorial",
    url: "https://www.ibge.gov.br/geociencias/organizacao-do-territorio/malhas-territoriais/15774-malhas.html",
  },
  dengue: {
    nome: "Sinan, dengue, Ministério da Saúde",
    url: "https://dadosabertos.saude.gov.br/dataset/arboviroses-dengue",
  },
  chikungunya: {
    nome: "Sinan, chikungunya, Ministério da Saúde",
    url: "https://dadosabertos.saude.gov.br/dataset/arboviroses-febre-de-chikungunya",
  },
  zika: {
    nome: "Sinan, zika, Ministério da Saúde",
    url: "https://dadosabertos.saude.gov.br/dataset/arboviroses-zika-virus",
  },
  sinan: {
    nome: "Sinan, Ministério da Saúde, microdados por agravo",
    url: "https://datasus.saude.gov.br/transferencia-de-arquivos/",
  },
  hiv_aids: {
    nome: "Indicadores HIV e aids, Ministério da Saúde",
    url: "https://indicadores.aids.gov.br/",
  },
  febre_amarela: {
    nome: "Febre amarela, CGARB/Ministério da Saúde",
    url: "https://dadosabertos.saude.gov.br/dataset/febre-amarela-em-humanos-e-primatas-nao-humanos",
  },
  sih: {
    nome: "SIH/SUS, Ministério da Saúde",
    url: "https://datasus.saude.gov.br/acesso-a-informacao/producao-hospitalar-sih-sus/",
  },
} as const;
