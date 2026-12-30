const MESES = ["jan.", "fev.", "mar.", "abr.", "maio", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];

/** Data de acesso no modelo da ABNT: "5 maio 2026", "30 dez. 2026". */
export function dataDeAcesso(dia: Date): string {
  return `${dia.getDate()} ${MESES[dia.getMonth()]} ${dia.getFullYear()}`;
}

/** Citação do painel no modelo da ABNT para sites. */
export function citacao(ano: string, endereco: string, acesso: string): string {
  return `SCHIAVO, Lucas. Saúde no Brasil. [S. l.], ${ano}. Disponível em: ${endereco}. Acesso em: ${acesso}.`;
}
