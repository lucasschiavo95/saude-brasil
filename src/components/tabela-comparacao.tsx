import { Link } from "@/components/link";
import type { LinhaComparacao } from "@/lib/comparacao";
import { decimal, inteiro, quantidade, reais } from "@/lib/formato";

function taxa(linha: LinhaComparacao, valor: number | null): string {
  if (!linha.nascidos_2025) return "—";
  if (linha.nascidos_2025 < 300 && linha.chave.length === 7) return "poucos nascimentos";
  return decimal(valor, 1);
}

function percentual(linha: LinhaComparacao, valor: number | null): string {
  if (valor === null) return "—";
  if (linha.nascidos_2025 < 300 && linha.chave.length === 7) return "poucos nascimentos";
  return `${decimal(valor, 1)}%`;
}

export function TabelaComparacao({ linhas }: { linhas: LinhaComparacao[] }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
      <table className="w-full min-w-[980px] text-sm">
        <thead className="text-left text-muted-foreground">
          <tr className="border-b">
            <th className="sticky left-0 bg-card px-4 py-3 font-medium">Lugar</th>
            <th className="px-4 py-3 font-medium">Mortalidade infantil, por mil nascidos vivos</th>
            <th className="px-4 py-3 font-medium">Neonatal, por mil</th>
            <th className="px-4 py-3 font-medium">Baixo peso</th>
            <th className="px-4 py-3 font-medium">Cesáreas</th>
            <th className="px-4 py-3 font-medium">Menores de 5 anos, por mil nascidos vivos</th>
            <th className="px-4 py-3 font-medium">Leitos SUS / mil hab.</th>
            <th className="px-4 py-3 font-medium">Atenção primária</th>
            <th className="px-4 py-3 font-medium">Gasto das prefeituras / hab.</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha) => (
            <tr key={linha.chave} className="border-b last:border-0">
              <td className="sticky left-0 bg-card px-4 py-3">
                <Link href={linha.href} className="font-medium hover:underline">
                  {linha.nome}
                </Link>
                <span className="mt-1 block text-muted-foreground">
                  {quantidade(linha.obitos_infantis_2025, "óbito", "óbitos")} e {inteiro(linha.nascidos_2025)} nascidos vivos
                </span>
              </td>
              <td className="px-4 py-3">{taxa(linha, linha.tmi_2025)}</td>
              <td className="px-4 py-3">{taxa(linha, linha.tmn_2025)}</td>
              <td className="px-4 py-3">{percentual(linha, linha.baixo_peso_pct_2025)}</td>
              <td className="px-4 py-3">{percentual(linha, linha.cesareas_pct_2025)}</td>
              <td className="px-4 py-3">{taxa(linha, linha.tm5_2025)}</td>
              <td className="px-4 py-3">{decimal(linha.leitos_sus_por_mil, 2)}</td>
              <td className="px-4 py-3">{decimal(linha.aps_cobertura, 1)}%</td>
              <td className="px-4 py-3">{reais(linha.gasto_municipal_por_habitante)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
