"use client";

import { usePathname } from "next/navigation";
import { Busca } from "@/components/busca";
import { indiceBusca } from "@/lib/dados";

export function BuscaCabecalho() {
  const caminho = usePathname();
  if (caminho === "/") return null;
  return <Busca key={caminho} itens={indiceBusca} id="busca-cabecalho" placeholder="Buscar município ou estado" />;
}
