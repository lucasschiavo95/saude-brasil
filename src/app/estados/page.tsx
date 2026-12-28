import { Link } from "@/components/link";
import { Fonte } from "@/components/fonte";
import { painel } from "@/lib/dados";
import { decimal, inteiro, reais } from "@/lib/formato";

export default function EstadosPage() {
  const estados = [...painel.estados].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-4xl tracking-tight">Os 27 estados</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Mortalidade infantil e neonatal de 2025, por mil nascidos vivos. Baixo peso usa os nascimentos com peso informado. Leitos e atenção primária usam a competência mais recente do painel.
        </p>
        <div className="mt-2">
          <Fonte itens={["sim", "sinasc", "leitos", "aps", "gasto"]} />
        </div>
      </div>
      <ul className="flex flex-col gap-3 md:hidden">
        {estados.map((estado) => (
          <li key={estado.sigla} className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
            <Link href={`/uf/${estado.sigla.toLowerCase()}`} className="font-medium hover:underline">
              {estado.nome}
            </Link>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-muted-foreground">Mortalidade infantil</dt>
                <dd>{decimal(estado.tmi_2025, 1)} por mil nascidos vivos</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Mortalidade neonatal</dt>
                <dd>{decimal(estado.tmn_2025, 1)} por mil nascidos vivos</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Baixo peso ao nascer</dt>
                <dd>{decimal(estado.baixo_peso_pct_2025, 1)}%</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Leitos SUS / mil hab.</dt>
                <dd>{decimal(estado.leitos_sus_por_mil, 2)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Atenção primária</dt>
                <dd>{decimal(estado.aps_cobertura, 1)}%</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Gasto do estado</dt>
                <dd>{reais(estado.gasto_estado_2025)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Menores de 5 anos</dt>
                <dd>{decimal(estado.tm5_2025, 1)} por mil nascidos vivos</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10 md:block">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="text-left text-muted-foreground">
            <tr className="border-b">
              <th className="sticky left-0 bg-card px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">População</th>
              <th className="px-4 py-3 font-medium">Mortalidade infantil, por mil nascidos vivos</th>
              <th className="px-4 py-3 font-medium">Neonatal, por mil</th>
              <th className="px-4 py-3 font-medium">Baixo peso</th>
              <th className="px-4 py-3 font-medium">Menores de 5 anos</th>
              <th className="px-4 py-3 font-medium">Leitos SUS / mil hab.</th>
              <th className="px-4 py-3 font-medium">Atenção primária</th>
              <th className="px-4 py-3 font-medium">Gasto do estado</th>
            </tr>
          </thead>
          <tbody>
            {estados.map((estado) => (
              <tr key={estado.sigla} className="border-b last:border-0">
                <td className="sticky left-0 bg-card px-4 py-3">
                  <Link href={`/uf/${estado.sigla.toLowerCase()}`} className="font-medium hover:underline">
                    {estado.nome}
                  </Link>
                </td>
                <td className="px-4 py-3">{inteiro(estado.populacao)}</td>
                <td className="px-4 py-3">{decimal(estado.tmi_2025, 1)}</td>
                <td className="px-4 py-3">{decimal(estado.tmn_2025, 1)}</td>
                <td className="px-4 py-3">{decimal(estado.baixo_peso_pct_2025, 1)}%</td>
                <td className="px-4 py-3">{decimal(estado.tm5_2025, 1)}</td>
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
