import { Baixar } from "@/components/acoes";
import { Expandir } from "@/components/expandir";
import { decimal, inteiro } from "@/lib/formato";
import { REVISAVEL } from "@/lib/indicadores";

export type Parte = { id: string; nome: string; cid: string; quantidade: number };

/** Maiores partes de um total em barras, com a tabela completa logo abaixo. */
export function BarrasPartes({
  titulo,
  fonte,
  ressalva,
  partes,
  total,
  populacao,
  base,
  textos,
}: {
  /** Título, fonte e ressalva da imagem e da tabela baixadas. */
  titulo: string;
  fonte: string;
  ressalva?: string | null;
  partes: Parte[];
  total: number;
  populacao: number | null;
  /** A taxa da tabela é por esta quantidade de habitantes. */
  base: number;
  textos: { grupo: string; quantidade: string; taxa: string; parte: string; vazio: string };
}) {
  if (!total) return <p className="text-sm text-muted-foreground">{textos.vazio}</p>;
  // "Demais causas" soma o que sobrou: não é uma causa e fica fora das barras.
  const principais = partes.filter((parte) => parte.id !== "demais" && parte.quantidade > 0).slice(0, 5);
  const maximo = principais[0]?.quantidade || 1;

  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col gap-3 rounded-xl bg-card px-4 py-4 ring-1 ring-foreground/10">
        {principais.map((parte) => (
          <li key={parte.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-sm md:grid-cols-[18rem_1fr_4rem]">
            <span>{parte.nome}</span>
            <span className="text-right font-medium tabular-nums md:order-last">
              {decimal((parte.quantidade / total) * 100, 1)}%
            </span>
            <span aria-hidden className="col-span-2 md:col-span-1">
              <span
                className="block h-3 rounded-r bg-primary md:h-4"
                style={{ width: `${(parte.quantidade / maximo) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ol>
      <Expandir titulo="Ver todos os grupos em números">
        <div className="-mx-4 -my-4 overflow-x-auto focus-visible:-outline-offset-2" tabIndex={0} role="region" aria-label={`Tabela: ${titulo}`}>
          <table className="w-full text-sm">
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th className="px-1.5 first:pl-4 last:pr-4 sm:px-4 py-3 text-left font-medium">{textos.grupo}</th>
                <th className="px-1.5 first:pl-4 last:pr-4 sm:px-4 py-3 text-right font-medium">{textos.quantidade}</th>
                <th className="px-1.5 first:pl-4 last:pr-4 sm:px-4 py-3 text-right font-medium">{textos.taxa}</th>
                <th className="px-1.5 first:pl-4 last:pr-4 sm:px-4 py-3 text-right font-medium">{textos.parte}</th>
              </tr>
            </thead>
            <tbody>
              {partes.map((parte) => (
                <tr key={parte.id} className="border-b last:border-0">
                  <td className="px-1.5 first:pl-4 last:pr-4 sm:px-4 py-3">
                    {parte.nome}
                    <span className="block text-muted-foreground">{parte.cid}</span>
                  </td>
                  <td className="px-1.5 first:pl-4 last:pr-4 sm:px-4 py-3 text-right tabular-nums">{inteiro(parte.quantidade)}</td>
                  <td className="px-1.5 first:pl-4 last:pr-4 sm:px-4 py-3 text-right tabular-nums">
                    {populacao ? decimal((parte.quantidade / populacao) * base, 1) : "—"}
                  </td>
                  <td className="px-1.5 first:pl-4 last:pr-4 sm:px-4 py-3 text-right tabular-nums">{decimal((parte.quantidade / total) * 100, 1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Expandir>
      <div className="flex flex-wrap gap-2">
        <Baixar
          imagem={() => ({
            tipo: "barras",
            titulo,
            subtitulo: `${textos.parte}, em %. Total: ${inteiro(total)}`,
            barras: principais.map((parte) => ({
              nome: parte.nome,
              valor: parte.quantidade,
              texto: `${decimal((parte.quantidade / total) * 100, 1)}%`,
            })),
            rodape: [...(ressalva ? [ressalva] : []), REVISAVEL, `Fonte: ${fonte}.`],
          })}
          tabela={() => ({
            titulo,
            cabecalho: ["grupo", "cid", "quantidade", "parte_do_total_pct", `taxa_por_${base}_habitantes`],
            linhas: partes.map((parte) => [
              parte.nome,
              parte.cid,
              parte.quantidade,
              Math.round((parte.quantidade / total) * 1000) / 10,
              populacao ? Math.round((parte.quantidade / populacao) * base * 10) / 10 : null,
            ]),
            fonte: `${fonte}, 2025, e IBGE`,
            observacao: [titulo, ressalva, REVISAVEL].filter(Boolean).join(" · "),
          })}
        />
      </div>
    </div>
  );
}
