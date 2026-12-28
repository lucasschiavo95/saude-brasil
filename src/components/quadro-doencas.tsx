import { Fonte } from "@/components/fonte";
import { causasOrdenadas, type LugarDoencas } from "@/lib/doencas";
import { decimal, inteiro, porCemMil } from "@/lib/formato";

export function QuadroDoencas({
  lugar,
  populacao,
  titulo,
  subtitulo = false,
}: {
  lugar: LugarDoencas;
  populacao: number | null;
  titulo: string;
  subtitulo?: boolean;
}) {
  const Titulo = subtitulo ? "h3" : "h2";
  const incidencia = porCemMil(lugar.dengue_provaveis_2025, populacao);
  const causas = causasOrdenadas(lugar, 2025);
  const arboviroses = [
    {
      nome: "Dengue",
      provaveis: lugar.dengue_provaveis_2025,
      confirmados: lugar.dengue_confirmados_2025,
      obitos: lugar.dengue_obitos_2025,
    },
    {
      nome: "Chikungunya",
      provaveis: lugar.chikungunya_provaveis_2025,
      confirmados: lugar.chikungunya_confirmados_2025,
      obitos: lugar.chikungunya_obitos_2025,
    },
    {
      nome: "Zika",
      provaveis: lugar.zika_provaveis_2025,
      confirmados: lugar.zika_confirmados_2025,
      obitos: lugar.zika_obitos_2025,
    },
  ];

  return (
    <section className="flex flex-col gap-4">
      <div>
        <Titulo className="font-heading text-2xl">{titulo}</Titulo>
        <p className="mt-2 text-sm text-muted-foreground">
          Dengue, chikungunya e zika pelo município de residência. A incidência usa os casos prováveis. As causas seguem a
          causa básica do SIM, sem óbito fetal.{" "}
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
      <div>
        <h3 className="font-heading text-xl">Dengue, chikungunya e zika em 2025</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Casos prováveis, confirmados e óbitos pelo município de residência. Em 2024 foram{" "}
          {inteiro(lugar.chikungunya_provaveis_2024)} casos prováveis de chikungunya e {inteiro(lugar.zika_provaveis_2024)}{" "}
          de zika.
        </p>
      </div>
      <ul className="flex flex-col gap-3 md:hidden">
        {arboviroses.map((item) => {
          const taxa = porCemMil(item.provaveis, populacao);
          return (
            <li key={item.nome} className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
              <p className="font-medium">{item.nome}</p>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">Casos prováveis</dt>
                  <dd>{inteiro(item.provaveis)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Por 100 mil habitantes</dt>
                  <dd>{taxa === null ? "—" : decimal(taxa, 1)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Confirmados</dt>
                  <dd>{inteiro(item.confirmados)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Óbitos</dt>
                  <dd>{inteiro(item.obitos)}</dd>
                </div>
              </dl>
            </li>
          );
        })}
      </ul>
      <div className="hidden overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10 md:block">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground">
            <tr className="border-b">
              <th className="px-4 py-3 font-medium">Doença em 2025</th>
              <th className="px-4 py-3 font-medium">Casos prováveis</th>
              <th className="px-4 py-3 font-medium">Por 100 mil habitantes</th>
              <th className="px-4 py-3 font-medium">Confirmados</th>
              <th className="px-4 py-3 font-medium">Óbitos</th>
            </tr>
          </thead>
          <tbody>
            {arboviroses.map((item) => {
              const taxa = porCemMil(item.provaveis, populacao);
              return (
                <tr key={item.nome} className="border-b last:border-0">
                  <td className="px-4 py-3">{item.nome}</td>
                  <td className="px-4 py-3">{inteiro(item.provaveis)}</td>
                  <td className="px-4 py-3">{taxa === null ? "—" : decimal(taxa, 1)}</td>
                  <td className="px-4 py-3">{inteiro(item.confirmados)}</td>
                  <td className="px-4 py-3">{inteiro(item.obitos)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Fonte itens={["dengue", "chikungunya", "zika", "populacao"]} />
      <ul className="flex flex-col gap-3 md:hidden">
        {causas.map(({ grupo, obitos }) => {
          const taxa = porCemMil(obitos, populacao);
          const parte = lugar.obitos_2025 ? (obitos / lugar.obitos_2025) * 100 : null;
          return (
            <li key={grupo.id} className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
              <p className="font-medium">{grupo.nome}</p>
              <p className="text-sm text-muted-foreground">{grupo.cid}</p>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">Óbitos</dt>
                  <dd>{inteiro(obitos)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Por 100 mil habitantes</dt>
                  <dd>{taxa === null ? "—" : decimal(taxa, 1)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Parte dos óbitos</dt>
                  <dd>{parte === null ? "—" : `${decimal(parte, 1)}%`}</dd>
                </div>
              </dl>
            </li>
          );
        })}
      </ul>
      <div className="hidden overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10 md:block">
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
