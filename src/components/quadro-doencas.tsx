import { Fonte } from "@/components/fonte";
import { causasOrdenadas, type LugarDoencas } from "@/lib/doencas";
import { decimal, inteiro, porCemMil } from "@/lib/formato";

export function QuadroDoencas({
  lugar,
  populacao,
  titulo,
}: {
  lugar: LugarDoencas;
  populacao: number | null;
  titulo: string;
}) {
  const incidencia = porCemMil(lugar.dengue_provaveis_2025, populacao);
  const causas = causasOrdenadas(lugar, 2025);

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="font-heading text-2xl">{titulo}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Dengue pelo município de residência. A incidência usa os casos prováveis. As causas seguem a causa básica do SIM,
          sem óbito fetal.{" "}
          <a href="/metodologia" className="underline underline-offset-2 hover:text-foreground">
            Como ler estas contas
          </a>
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Casos prováveis de dengue em 2025</p>
          <p className="font-heading text-2xl">{inteiro(lugar.dengue_provaveis_2025)}</p>
          <p className="text-sm text-muted-foreground">
            {incidencia === null ? "Sem população para a taxa" : `${decimal(incidencia, 1)} por 100 mil habitantes`}
          </p>
        </div>
        <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Casos prováveis em 2024</p>
          <p className="font-heading text-2xl">{inteiro(lugar.dengue_provaveis_2024)}</p>
        </div>
        <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Dengue confirmada em 2025</p>
          <p className="font-heading text-2xl">{inteiro(lugar.dengue_confirmados_2025)}</p>
        </div>
        <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Óbitos por dengue em 2025</p>
          <p className="font-heading text-2xl">{inteiro(lugar.dengue_obitos_2025)}</p>
          <p className="text-sm text-muted-foreground">
            Sinais de alarme ou dengue grave: {inteiro(lugar.dengue_alarme_ou_grave_2025)}
          </p>
        </div>
      </div>
      <Fonte itens={["dengue", "populacao"]} />
      <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground">
            <tr className="border-b">
              <th className="px-4 py-3 font-medium">Causa básica em 2025</th>
              <th className="px-4 py-3 font-medium">Óbitos</th>
              <th className="px-4 py-3 font-medium">Por 100 mil habitantes</th>
              <th className="px-4 py-3 font-medium">Parte dos óbitos</th>
            </tr>
          </thead>
          <tbody>
            {causas.map(({ grupo, obitos }) => {
              const taxa = porCemMil(obitos, populacao);
              const parte = lugar.obitos_2025 ? (obitos / lugar.obitos_2025) * 100 : null;
              return (
                <tr key={grupo.id} className="border-b last:border-0">
                  <td className="px-4 py-3">
                    {grupo.nome}
                    <span className="mt-1 block text-muted-foreground">{grupo.cid}</span>
                  </td>
                  <td className="px-4 py-3">{inteiro(obitos)}</td>
                  <td className="px-4 py-3">{taxa === null ? "—" : decimal(taxa, 1)}</td>
                  <td className="px-4 py-3">{parte === null ? "—" : `${decimal(parte, 1)}%`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">
        Em 2025 foram {inteiro(lugar.obitos_2025)} óbitos não fetais. Em 2024, {inteiro(lugar.obitos_2024)}. Em cidade
        pequena, poucos óbitos ou poucos casos mudam muito a taxa.
      </p>
      <Fonte itens={["sim", "populacao"]} />
    </section>
  );
}
