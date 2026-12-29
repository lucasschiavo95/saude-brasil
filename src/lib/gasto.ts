/** O que o site chama de gasto. Texto único para todas as páginas, conforme o artigo 63 da Lei 4.320, de 1964. */
export function despesaLiquidada(quem: "a prefeitura" | "cada governo", ano?: number): string {
  return `É a despesa liquidada${ano ? ` de ${ano}` : ""}: o que ${quem} conferiu e reconheceu que deve pagar, mesmo que o pagamento venha depois.`;
}
