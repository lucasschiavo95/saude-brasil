"use client";

import { Link } from "@/components/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", rotulo: "Brasil" },
  { href: "/estados", rotulo: "Estados" },
  { href: "/mapa", rotulo: "Mapa" },
  { href: "/municipios", rotulo: "Municípios" },
  { href: "/doencas", rotulo: "Doenças" },
  { href: "/internacoes", rotulo: "Internações" },
  { href: "/comparar", rotulo: "Comparar" },
  { href: "/metodologia", rotulo: "Como ler" },
];

function atual(endereco: string, href: string): boolean {
  // O site exportado usa barra no fim ("/doencas/"); a comparação é feita sem ela.
  const caminho = endereco.replace(/\/+$/, "") || "/";
  if (href === "/") return caminho === "/";
  if (href === "/estados") return caminho === "/estados" || caminho.startsWith("/uf/");
  if (href === "/mapa") return caminho === "/mapa";
  if (href === "/municipios") return caminho === "/municipios" || caminho.startsWith("/municipio/");
  if (href === "/comparar") return caminho === "/comparar";
  if (href === "/doencas") return caminho === "/doencas";
  if (href === "/internacoes") return caminho === "/internacoes";
  return caminho === href;
}

export function Navegacao() {
  const caminho = usePathname();

  return (
    <nav className="flex flex-wrap gap-1 text-sm" aria-label="Principal">
      {links.map((link) => {
        const selecionado = atual(caminho, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={selecionado ? "page" : undefined}
            className={`rounded-lg px-3 py-2 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none ${selecionado ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-muted hover:text-foreground"}`}
          >
            {link.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
