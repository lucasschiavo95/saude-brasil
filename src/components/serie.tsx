import type { PontoRipsa } from "@/lib/tipos";
import { decimal } from "@/lib/formato";

export function Serie({ pontos, rotulo }: { pontos: PontoRipsa[]; rotulo: string }) {
  if (pontos.length === 0) {
    return <p className="text-sm text-muted-foreground">Sem série publicada para este lugar.</p>;
  }
  const maximo = Math.max(...pontos.map((ponto) => ponto.taxa ?? 0), 1);
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">{rotulo}</p>
      <div className="flex h-40 items-end gap-1">
        {pontos.map((ponto) => {
          const altura = ((ponto.taxa ?? 0) / maximo) * 100;
          return (
            <div key={ponto.ano} className="flex h-full min-w-0 flex-1 items-end">
              <div
                className="w-full rounded-t bg-primary/80"
                style={{ height: `${Math.max(altura, 2)}%` }}
                title={`${ponto.ano}: ${decimal(ponto.taxa, 1)}`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{pontos[0]?.ano}</span>
        <span>
          {pontos.at(-1)?.ano}: {decimal(pontos.at(-1)?.taxa ?? null, 1)} por mil
        </span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Últimos cinco anos, por mil nascidos vivos</p>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {pontos.slice(-5).map((ponto) => (
          <li key={ponto.ano}>
            <span className="text-muted-foreground">{ponto.ano}</span> {decimal(ponto.taxa, 1)}
          </li>
        ))}
      </ul>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium text-primary">Ver a série completa em números</summary>
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
          {pontos.map((ponto) => (
            <li key={ponto.ano}>
              <span className="text-muted-foreground">{ponto.ano}</span> {decimal(ponto.taxa, 1)}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
