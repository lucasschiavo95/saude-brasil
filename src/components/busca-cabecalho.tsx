"use client";

import { usePathname } from "next/navigation";
import { Busca } from "@/components/busca";
import type { ItemBusca } from "@/lib/busca";

export function BuscaCabecalho({ itens }: { itens: ItemBusca[] }) {
  const caminho = usePathname();
  if (caminho === "/") return null;
  return <Busca key={caminho} itens={itens} id="busca-cabecalho" placeholder="Buscar município ou estado" />;
}
