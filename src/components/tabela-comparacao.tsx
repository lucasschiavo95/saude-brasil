"use client";

// Componente de cliente para o HTML exportado levar só os números, e não a árvore inteira de novo.
import type { ReactNode } from "react";
import { Baixar } from "@/components/acoes";
import { Link } from "@/components/link";
import type { LinhaComparacao } from "@/lib/comparacao";
import { quantidade } from "@/lib/formato";
import type { Tabela } from "@/lib/exportar";
import { formatar, REVISAVEL, type Formato } from "@/lib/indicadores";

/** Mês de cada número que não é contado por ano. */
export type Referencias = { leitos: string; aps: string };

type Medida = {
  campo: "tmi_2025" | "tmn_2025" | "tm5_2025" | "baixo_peso_pct_2025" | "cesareas_pct_2025" | "leitos_sus_por_mil" | "aps_cobertura" | "gasto_municipal_por_habitante";
  nome: string;
  unidade: string;
  /** Quando o número não é do ano de 2025. */
  mes?: keyof Referencias;
  formato: Formato;
  /** Com poucos nascimentos, a taxa oscila demais e não aparece. */
  porNascidos?: boolean;
};

const MEDIDAS: Medida[] = [
  { campo: "tmi_2025", nome: "Mortalidade infantil", unidade: "por mil nascidos vivos", formato: "decimal1", porNascidos: true },
  { campo: "tmn_2025", nome: "Mortalidade neonatal", unidade: "nos primeiros 28 dias, por mil nascidos vivos", formato: "decimal1", porNascidos: true },
  { campo: "tm5_2025", nome: "Menores de 5 anos", unidade: "por mil nascidos vivos", formato: "decimal1", porNascidos: true },
  { campo: "baixo_peso_pct_2025", nome: "Baixo peso ao nascer", unidade: "dos nascimentos", formato: "percentual", porNascidos: true },
  { campo: "cesareas_pct_2025", nome: "Cesáreas", unidade: "dos nascimentos", formato: "percentual", porNascidos: true },
  { campo: "leitos_sus_por_mil", nome: "Leitos do SUS", unidade: "por mil habitantes", formato: "decimal2", mes: "leitos" },
  { campo: "aps_cobertura", nome: "Atenção primária", unidade: "da população, pela capacidade das equipes", formato: "percentual", mes: "aps" },
  { campo: "gasto_municipal_por_habitante", nome: "Gasto das prefeituras", unidade: "por habitante", formato: "reais" },
];

function poucosNascimentos(linha: LinhaComparacao): boolean {
  return linha.chave.length === 7 && linha.nascidos_2025 < 300;
}

export function taxaComparavel(linha: LinhaComparacao): boolean {
  return Boolean(linha.nascidos_2025) && !poucosNascimentos(linha) && linha.tmi_2025 !== null;
}

function tabelaParaBaixar(linhas: LinhaComparacao[], referencias: Referencias): Tabela {
  const nomes = { tmi_2025: "mortalidade_infantil_2025", tmn_2025: "mortalidade_neonatal_2025", tm5_2025: "mortalidade_menores5_2025", aps_cobertura: "cobertura_aps", gasto_municipal_por_habitante: "gasto_prefeituras_por_habitante" };
  return {
    titulo: `Saúde em 2025, ${linhas.map((linha) => linha.nome).join(" e ")}`,
    cabecalho: ["lugar", "nascidos_2025", "obitos_infantis_2025", ...MEDIDAS.map(({ campo }) => (campo in nomes ? nomes[campo as keyof typeof nomes] : campo))],
    linhas: linhas.map((linha) => [
      linha.nome,
      linha.nascidos_2025,
      linha.obitos_infantis_2025,
      ...MEDIDAS.map((medida) => (medida.porNascidos && !taxaComparavel(linha) ? null : linha[medida.campo])),
    ]),
    fonte: "SIM, Sinasc, CNES e Relatórios da APS, Ministério da Saúde; Siconfi, Tesouro Nacional; IBGE",
    observacao: `Taxa vazia: menos de 300 nascidos vivos no município. Leitos de ${referencias.leitos} e atenção primária de ${referencias.aps}. O gasto é o das prefeituras em 2025. ${REVISAVEL}`,
  };
}

/** Um indicador por linha e um lugar por coluna; cada linha de barras tem a sua própria escala. */
export function TabelaComparacao({ linhas, referencias, acoes }: { linhas: LinhaComparacao[]; referencias: Referencias; acoes?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
        <table className="w-full table-fixed text-sm">
          <thead>
            <tr className="border-b align-bottom">
              <th scope="col" className="w-[32%] px-3 py-3 text-left font-medium text-muted-foreground sm:px-4">
                Indicador
              </th>
              {linhas.map((linha) => (
                <th key={linha.chave} scope="col" className="px-1 py-3 text-left text-xs font-medium hyphens-auto break-words sm:px-4 sm:text-base">
                  <Link href={linha.href} className="hover:underline">
                    {linha.nome}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MEDIDAS.map((medida) => {
              const valores = linhas.map((linha) =>
                medida.porNascidos && (poucosNascimentos(linha) || !linha.nascidos_2025) ? null : linha[medida.campo],
              );
              const maximo = Math.max(...valores.map((valor) => valor ?? 0)) || 1;
              return (
                <tr key={medida.campo} className="border-b align-top">
                  <th scope="row" className="px-3 py-3 text-left font-normal sm:px-4">
                    {medida.nome}
                    <span className="block text-xs text-muted-foreground">
                      {medida.unidade}, {medida.mes ? referencias[medida.mes] : "2025"}
                    </span>
                  </th>
                  {valores.map((valor, indice) => (
                    <td key={linhas[indice].chave} className="px-1 py-3 sm:px-4">
                      {valor === null && medida.porNascidos && poucosNascimentos(linhas[indice]) ? (
                        <span className="text-xs text-muted-foreground">poucos nascimentos</span>
                      ) : valor === null ? (
                        <span className="text-xs text-muted-foreground">sem dado</span>
                      ) : (
                        <span className="font-medium tabular-nums sm:text-base">{formatar(valor, medida.formato)}</span>
                      )}
                      {valor === null ? null : (
                        <span aria-hidden className="mt-1.5 block h-2 rounded-r bg-primary" style={{ width: `${(valor / maximo) * 100}%` }} />
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
            <tr className="align-top">
              <th scope="row" className="px-3 py-3 text-left font-normal sm:px-4">
                Registros em 2025
              </th>
              {linhas.map((linha) => (
                <td key={linha.chave} className="px-1 py-3 text-xs text-muted-foreground sm:px-4 sm:text-sm">
                  {quantidade(linha.obitos_infantis_2025, "óbito infantil", "óbitos infantis")} e{" "}
                  {quantidade(linha.nascidos_2025, "nascido vivo", "nascidos vivos")}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        {acoes}
        <Baixar tabela={() => tabelaParaBaixar(linhas, referencias)} />
      </div>
    </div>
  );
}
