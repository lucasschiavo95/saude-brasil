"use client";

import { usePathname } from "next/navigation";
import { Busca } from "@/components/busca";

export function BuscaCabecalho() {
  const caminho = usePathname();
  // Na página inicial a busca grande já é o começo da página.
  if (caminho === "/") return <div className="hidden flex-1 md:block" />;
  return (
    <div className="w-full md:w-auto md:min-w-40 md:flex-1">
      <Busca key={caminho} id="busca-cabecalho" placeholder="Buscar cidade ou estado" />
    </div>
  );
}
