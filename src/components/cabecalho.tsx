import Link from "next/link";
import { BuscaCabecalho } from "@/components/busca-cabecalho";
import { Navegacao } from "@/components/navegacao";
import type { ItemBusca } from "@/lib/busca";

export function Cabecalho({ itens }: { itens: ItemBusca[] }) {
  return (
    <header className="border-b border-border/80 bg-card/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="font-heading text-lg font-semibold tracking-tight text-primary">
            Saúde no Brasil
          </Link>
          <Navegacao />
        </div>
        <BuscaCabecalho itens={itens} />
      </div>
    </header>
  );
}
