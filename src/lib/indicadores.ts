import { UF_COM_ESUS } from "@/lib/avisos";
import { decimal, inteiro, reais } from "@/lib/formato";

// Sem importar as bases: este arquivo vai para o navegador.
export type Formato = "inteiro" | "decimal1" | "decimal2" | "percentual" | "reais";

export function formatar(valor: number | null | undefined, formato: Formato): string {
  if (valor === null || valor === undefined) return "—";
  if (formato === "inteiro") return inteiro(valor);
  if (formato === "decimal2") return decimal(valor, 2);
  if (formato === "percentual") return `${decimal(valor, 1)}%`;
  if (formato === "reais") return reais(valor);
  return decimal(valor, 1);
}

export const REGIOES = ["Norte", "Nordeste", "Sudeste", "Sul", "Centro-Oeste"] as const;
export type Regiao = (typeof REGIOES)[number];

export type IndicadorEstado = {
  id: string;
  nome: string;
  unidade: string;
  formato: Formato;
  /** Anos disponíveis, do mais novo ao mais antigo. */
  anos: number[];
  nota?: string;
  /** Fonte citada na imagem baixada. */
  fonte: string;
  /** Estados com número parcial, marcados com asterisco. */
  parciais?: string[];
};

export type EstadoExplorar = {
  sigla: string;
  nome: string;
  regiao: Regiao;
  /** Um valor por ano, na ordem de `anos` do indicador. */
  valores: Record<string, (number | null)[]>;
};

const NOTA_ARBOVIROSE =
  "A taxa usa a população de 2025. * O número do Espírito Santo é parcial: o estado também registra casos no e-SUS, que ficam fora desta conta.";

export const INDICADORES: IndicadorEstado[] = [
  { id: "infantil", nome: "Mortalidade infantil", fonte: "SIM e Sinasc, Ministério da Saúde", unidade: "óbitos de menores de 1 ano por mil nascidos vivos", formato: "decimal1", anos: [2025, 2024] },
  { id: "neonatal", nome: "Mortalidade neonatal", fonte: "SIM e Sinasc, Ministério da Saúde", unidade: "óbitos nos primeiros 28 dias por mil nascidos vivos", formato: "decimal1", anos: [2025] },
  { id: "menores5", nome: "Mortalidade de menores de 5 anos", fonte: "SIM e Sinasc, Ministério da Saúde", unidade: "óbitos por mil nascidos vivos", formato: "decimal1", anos: [2025] },
  {
    id: "leitos", nome: "Leitos do SUS", fonte: "CNES, Ministério da Saúde, e IBGE", unidade: "leitos por mil habitantes", formato: "decimal2", anos: [],
    nota: "O leito conta no lugar do hospital, que também atende quem mora fora.",
  },
  {
    id: "aps", nome: "Atenção primária", fonte: "Relatórios Públicos da APS, Ministério da Saúde", unidade: "de cobertura potencial", formato: "percentual", anos: [],
    nota: "É quantas pessoas as equipes podem atender, e não quantas foram atendidas. Pode passar de 100%.",
  },
  { id: "dengue", nome: "Dengue", fonte: "Sinan, Ministério da Saúde, e IBGE", parciais: [UF_COM_ESUS], unidade: "casos prováveis por 100 mil habitantes", formato: "decimal1", anos: [2025, 2024], nota: NOTA_ARBOVIROSE },
  { id: "chikungunya", nome: "Chikungunya", fonte: "Sinan, Ministério da Saúde, e IBGE", parciais: [UF_COM_ESUS], unidade: "casos prováveis por 100 mil habitantes", formato: "decimal1", anos: [2025, 2024], nota: NOTA_ARBOVIROSE },
  {
    id: "internacoes", nome: "Internações do SUS", fonte: "SIH/SUS, Ministério da Saúde, e IBGE", unidade: "internações por 10 mil habitantes", formato: "decimal1", anos: [2025, 2024],
    nota: "A taxa usa a população de 2025. Internação particular, sem AIH, não entra.",
  },
  {
    id: "gasto", nome: "Gasto do governo do estado", fonte: "Siconfi, Tesouro Nacional, e IBGE", unidade: "por habitante", formato: "reais", anos: [2025],
    nota: "Não inclui o gasto das prefeituras nem o da União. No Distrito Federal, o governo também faz o papel de prefeitura.",
  },
];

export const REVISAVEL = "Dados de 2025 ainda podem ser revistos pela fonte.";

export type Ordem = "maior" | "menor" | "nome";
export type Selecao = { indicador: IndicadorEstado; ano: number; regiao: Regiao | null; ordem: Ordem };

/** Lê a escolha do endereço; valor desconhecido cai no padrão. */
export function lerSelecao(consulta: string): Selecao {
  const parametros = new URLSearchParams(consulta);
  const indicador = INDICADORES.find((item) => item.id === parametros.get("indicador")) ?? INDICADORES[0];
  const ano = Math.max(0, indicador.anos.indexOf(Number(parametros.get("ano"))));
  const regiao = REGIOES.find((nome) => nome === parametros.get("regiao")) ?? null;
  const ordem = parametros.get("ordem");
  return { indicador, ano, regiao, ordem: ordem === "menor" || ordem === "nome" ? ordem : "maior" };
}

/** Estado sem dado fica no fim, qualquer que seja a ordem. */
export function estadosNaOrdem(estados: EstadoExplorar[], { indicador, ano, regiao, ordem }: Selecao) {
  return estados
    .filter((estado) => !regiao || estado.regiao === regiao)
    .map((estado) => ({ ...estado, valor: estado.valores[indicador.id]?.[ano] ?? null }))
    .sort((a, b) => {
      const porNome = a.nome.localeCompare(b.nome, "pt-BR");
      if (ordem === "nome") return porNome;
      if (a.valor === null || b.valor === null) return Number(a.valor === null) - Number(b.valor === null) || porNome;
      return (ordem === "maior" ? b.valor - a.valor : a.valor - b.valor) || porNome;
    });
}
