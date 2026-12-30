/** Selo curto junto do número: "Preliminar" ainda pode ser revisto pela fonte; "Estimativa" vem de um modelo, e não da contagem. */
export function Situacao({ tipo }: { tipo: "Preliminar" | "Estimativa" }) {
  return <span className="shrink-0 rounded-full border border-current px-2 py-0.5 font-sans text-xs leading-4 font-normal">{tipo}</span>;
}
