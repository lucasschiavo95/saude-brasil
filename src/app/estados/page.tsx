import Link from "next/link";
import { painel } from "@/lib/dados";
import { decimal, inteiro, reais } from "@/lib/formato";

export default function EstadosPage() {
  const estados = [...painel.estados].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-4xl tracking-tight">Os 27 estados</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Mortalidade de 2025 somada a partir dos municípios. Leitos e atenção primária usam a competência mais recente do painel.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="text-left text-muted-foreground">
            <tr className="border-b">
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">População</th>
              <th className="px-4 py-3 font-medium">Mortalidade infantil</th>
              <th className="px-4 py-3 font-medium">Leitos SUS / mil</th>
              <th className="px-4 py-3 font-medium">Atenção primária</th>
              <th className="px-4 py-3 font-medium">Gasto do estado</th>
            </tr>
          </thead>
          <tbody>
            {estados.map((estado) => (
              <tr key={estado.sigla} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/uf/${estado.sigla.toLowerCase()}`} className="font-medium hover:underline">
                    {estado.nome}
                  </Link>
                </td>
                <td className="px-4 py-3">{inteiro(estado.populacao)}</td>
                <td className="px-4 py-3">{decimal(estado.tmi_2025, 1)}</td>
                <td className="px-4 py-3">{decimal(estado.leitos_sus_por_mil, 2)}</td>
                <td className="px-4 py-3">{decimal(estado.aps_cobertura, 1)}%</td>
                <td className="px-4 py-3">{reais(estado.gasto_estado_2025)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
