export function inteiro(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return "—";
  return valor.toLocaleString("pt-BR");
}

export function decimal(valor: number | null | undefined, casas = 1): string {
  if (valor === null || valor === undefined) return "—";
  return valor.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}

/** Diferença entre dois números já arredondados para a tela: entre 12,2 e 9,6 é 2,6, a conta que o leitor faz. */
export function diferencaNaTela(a: number, b: number): number {
  const naTela = (valor: number) => Number(decimal(valor).replaceAll(".", "").replace(",", "."));
  return Math.round(Math.abs(naTela(a) - naTela(b)) * 10) / 10;
}

export function reais(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return "—";
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

/** "R$ 198,8 bilhões": os centavos de um valor desse tamanho só atrapalham a leitura. */
export function bilhoes(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return "—";
  return `R$ ${decimal(valor / 1e9, 1)} bilhões`;
}

export function quantidade(valor: number, singular: string, plural: string): string {
  return `${inteiro(valor)} ${valor === 1 ? singular : plural}`;
}

export function fraseVariacao(atual: number | null, anterior: number | null, anoAnterior: number): string | null {
  if (atual === null || anterior === null || anterior === 0) return null;
  const delta = ((atual - anterior) / anterior) * 100;
  const tamanho = Math.abs(delta).toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  if (delta > 0) return `A taxa subiu ${tamanho}% em relação a ${anoAnterior}.`;
  if (delta < 0) return `A taxa caiu ${tamanho}% em relação a ${anoAnterior}.`;
  return `A taxa ficou igual à de ${anoAnterior}.`;
}

export function taxaPorMilNascidos(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return "—";
  return `${decimal(valor, 1)} por mil nascidos vivos`;
}

function faixaPoisson(obitos: number): { baixo: number; alto: number } {
  const z = 1.95996398454;
  const baixo = obitos === 0 ? 0 : obitos * (1 - 1 / (9 * obitos) - z / (3 * Math.sqrt(obitos))) ** 3;
  const alto = (obitos + 1) * (1 - 1 / (9 * (obitos + 1)) + z / (3 * Math.sqrt(obitos + 1))) ** 3;
  return { baixo, alto };
}

export function margemDaTaxa(obitos: number, nascidos: number): string | null {
  if (nascidos <= 0 || obitos < 0) return null;
  const faixa = faixaPoisson(obitos);
  const baixo = (faixa.baixo / nascidos) * 1000;
  const alto = (faixa.alto / nascidos) * 1000;
  // Com pouquíssimos nascimentos, o limite passaria de mil mortes por mil nascidos: não há margem que sirva.
  if (alto > 1000) return null;
  return `A margem aproximada de 95% vai de ${decimal(baixo, 1)} a ${decimal(alto, 1)} por mil nascidos vivos.`;
}

/**
 * A taxa de um ano em palavras do dia a dia. Fala em óbitos registrados no ano, e não em bebês que morreram depois de
 * nascer nele: quem morreu no ano pode ter nascido no anterior.
 */
export function taxaEmPalavras(taxa: number | null, idade: string, ano: number): string | null {
  const mortes = Math.round(taxa ?? 0);
  if (mortes < 1) return null;
  return `Em ${ano}, cerca de ${quantidade(mortes, "óbito", "óbitos")} de menores de ${idade} ${mortes === 1 ? "foi registrado" : "foram registrados"} para cada mil nascidos vivos.`;
}

export function pesoInformado(informados: number, nascidos: number): string | null {
  if (nascidos <= 0) return null;
  const pct = (informados / nascidos) * 100;
  // “100,0%” só quando nenhum ficou de fora.
  const parte = informados < nascidos && pct >= 99.95 ? "mais de 99,9" : decimal(pct, 1);
  return `Peso informado em ${parte}% dos nascimentos: ${inteiro(informados)} de ${inteiro(nascidos)}.`;
}

export function porCemMil(casos: number, populacao: number | null | undefined): number | null {
  if (!populacao) return null;
  return (casos / populacao) * 100000;
}

export function leitosPorMilHabitantes(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return "—";
  return `${decimal(valor, 2)} por mil habitantes`;
}

export function textoCoberturaAps(competencia: string): string {
  return `Cobertura potencial em ${mesPorExtenso(competencia)}: quantas pessoas as equipes cadastradas podem atender, em relação à população. Não é a porcentagem de quem foi atendido. Pode passar de 100%.`;
}

const meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

/** "janeiro a junho", para o ano que o arquivo ainda não cobre inteiro. */
export function periodoAte(mes: number): string {
  return `janeiro a ${meses[mes - 1]}`;
}

/** "202607" (CNES) ou "10/2026" (APS) viram "julho de 2026" e "outubro de 2026". */
export function mesPorExtenso(competencia: string): string {
  const [, ano, mes] = /^(\d{4})(\d{2})$/.exec(competencia) ?? [];
  const [, mesAps, anoAps] = /^(\d{2})\/(\d{4})$/.exec(competencia) ?? [];
  const nome = meses[Number(mes ?? mesAps) - 1];
  return nome ? `${nome} de ${ano ?? anoAps}` : competencia;
}

export function semAcento(texto: string): string {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
