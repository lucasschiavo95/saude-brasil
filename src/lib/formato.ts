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

export function reaisHabitante(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return "—";
  return `${valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })} por habitante`;
}

export function variacao(atual: number | null, anterior: number | null): string | null {
  if (atual === null || anterior === null || anterior === 0) return null;
  const delta = ((atual - anterior) / anterior) * 100;
  const sinal = delta > 0 ? "+" : "";
  return `${sinal}${delta.toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`;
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
