import { Link } from "@/components/link";
import { BuscaCabecalho } from "@/components/busca-cabecalho";
import { MenuCelular, Navegacao } from "@/components/navegacao";
import { Tema } from "@/components/tema";

export function Cabecalho() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-card">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
        <Link href="/" className="font-heading text-lg font-semibold tracking-tight text-primary">
          Saúde no Brasil
        </Link>
        <div className="hidden md:block">
          <Navegacao />
        </div>
        <div className="ml-auto flex items-center gap-2 md:order-last md:ml-0">
          <Tema />
          <div className="md:hidden">
            <MenuCelular />
          </div>
        </div>
        <BuscaCabecalho />
      </div>
    </header>
  );
}
