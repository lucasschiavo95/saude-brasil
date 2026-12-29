"use client";

import { usePathname } from "next/navigation";
import { Busca } from "@/components/busca";

export function BuscaCabecalho() {
  const caminho = usePathname();
  if (caminho === "/") return null;
  return <Busca key={caminho} id="busca-cabecalho" placeholder="Buscar município ou estado" />;
}
