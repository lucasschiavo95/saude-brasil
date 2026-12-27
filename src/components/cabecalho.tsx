import Link from "next/link";
import { BuscaCabecalho } from "@/components/busca-cabecalho";
import { Navegacao } from "@/components/navegacao";
import { Tema } from "@/components/tema";
import type { ItemBusca } from "@/lib/busca";

export function Cabecalho({ itens }: { itens: ItemBusca[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-card/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="font-heading text-lg font-semibold tracking-tight text-primary">
            Saúde no Brasil
          </Link>
          <div className="hidden sm:flex sm:items-center sm:gap-1">
            <Navegacao />
            <Tema />
          </div>
          <div className="sm:hidden">
            <Tema />
          </div>
        </div>
        <div className="sm:hidden">
          <Navegacao />
        </div>
        <BuscaCabecalho itens={itens} />
      </div>
    </header>
  );
}
