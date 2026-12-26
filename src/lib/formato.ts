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

export function reais(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return "—";
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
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

export function competenciaLeitos(codigo: string): string {
  const meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  if (!/^\d{6}$/.test(codigo)) return codigo;
  const mes = Number(codigo.slice(4, 6));
  return `${meses[mes - 1]} de ${codigo.slice(0, 4)}`;
}

export function semAcento(texto: string): string {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
