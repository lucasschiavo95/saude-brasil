"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Link } from "@/components/link";

type Destino = { href: string; rotulo: string; detalhe: string; dentro?: string };

const LUGARES: Destino[] = [
  { href: "/", rotulo: "Brasil", detalhe: "O resumo do país" },
  { href: "/estados", rotulo: "Estados", detalhe: "Gráfico e tabela dos 27", dentro: "/uf/" },
  { href: "/municipios", rotulo: "Municípios", detalhe: "Ranking e lista completa", dentro: "/municipio/" },
  { href: "/mapa", rotulo: "Mapa", detalhe: "Os estados por cor" },
];
const TEMAS: Destino[] = [
  { href: "/doencas", rotulo: "Doenças", detalhe: "Notificações e causas de morte" },
  { href: "/internacoes", rotulo: "Internações", detalhe: "Hospitais do SUS" },
];
const COMPARAR: Destino = { href: "/comparar", rotulo: "Comparar", detalhe: "Dois lugares lado a lado" };
const COMO_LER: Destino = { href: "/metodologia", rotulo: "Como ler", detalhe: "De onde vem cada número" };

const foco = "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";
const resumoSemSeta = "cursor-pointer list-none select-none [&::-webkit-details-marker]:hidden";

function useCaminho() {
  // O site exportado usa barra no fim ("/doencas/"); a comparação é feita sem ela.
  return usePathname().replace(/\/+$/, "") || "/";
}

function atual(caminho: string, destino: Destino): boolean {
  return caminho === destino.href || Boolean(destino.dentro && caminho.startsWith(destino.dentro));
}

function Opcao({ destino, caminho }: { destino: Destino; caminho: string }) {
  const selecionado = atual(caminho, destino);
  return (
    <Link
      href={destino.href}
      aria-current={selecionado ? "page" : undefined}
      className={`block rounded-lg px-3 py-2 ${foco} ${selecionado ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
    >
      <span className="block font-medium">{destino.rotulo}</span>
      <span className={`block text-sm ${selecionado ? "text-primary-foreground/85" : "text-muted-foreground"}`}>{destino.detalhe}</span>
    </Link>
  );
}

/** Fecha o menu com Esc, com um toque fora ou quando o foco sai dele. */
function useFecharMenus() {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    function fechar(menosEste?: Node | null) {
      nav.current?.querySelectorAll("details[open]").forEach((menu) => {
        if (menosEste && menu.contains(menosEste)) return;
        menu.removeAttribute("open");
      });
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key !== "Escape") return;
      const aberto = nav.current?.querySelector("details[open]");
      if (aberto?.contains(document.activeElement)) aberto.querySelector("summary")?.focus();
      fechar();
    }
    const fora = (evento: Event) => fechar(evento.target as Node);
    document.addEventListener("keydown", tecla);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("focusin", fora);
    return () => {
      document.removeEventListener("keydown", tecla);
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("focusin", fora);
    };
  }, []);
  return nav;
}

export function Navegacao() {
  const caminho = useCaminho();
  const nav = useFecharMenus();
  const classe = (selecionado: boolean) =>
    `rounded-lg px-3 py-2 ${foco} ${selecionado ? "bg-accent font-medium text-accent-foreground" : "text-foreground/80 hover:bg-muted hover:text-foreground"}`;

  return (
    <nav ref={nav} className="flex items-center gap-1 text-sm" aria-label="Principal">
      {[
        { rotulo: "Lugares", destinos: LUGARES },
        { rotulo: "Temas", destinos: TEMAS },
      ].map((grupo) => (
        <details key={grupo.rotulo} name="menu-principal" className="group relative">
          <summary className={`${resumoSemSeta} flex items-center gap-1 ${classe(grupo.destinos.some((destino) => atual(caminho, destino)))}`}>
            {grupo.rotulo}
            <span aria-hidden className="text-xs group-open:rotate-180">
              ▾
            </span>
          </summary>
          <div className="absolute left-0 z-30 mt-2 w-64 rounded-xl bg-popover p-2 shadow-lg ring-1 ring-foreground/10">
            {grupo.destinos.map((destino) => (
              <Opcao key={destino.href} destino={destino} caminho={caminho} />
            ))}
          </div>
        </details>
      ))}
      {[COMPARAR, COMO_LER].map((destino) => (
        <Link
          key={destino.href}
          href={destino.href}
          aria-current={atual(caminho, destino) ? "page" : undefined}
          className={classe(atual(caminho, destino))}
        >
          {destino.rotulo}
        </Link>
      ))}
    </nav>
  );
}

export function MenuCelular() {
  const caminho = useCaminho();
  const nav = useFecharMenus();
  return (
    <nav ref={nav} aria-label="Principal">
      <details className="group">
        <summary className={`${resumoSemSeta} flex h-11 items-center rounded-lg border border-border bg-card px-4 text-sm font-medium hover:bg-muted ${foco}`}>
          <span className="group-open:hidden">Menu</span>
          <span className="hidden group-open:inline">Fechar</span>
        </summary>
        <div className="absolute inset-x-0 top-full z-30 max-h-[calc(100dvh-5rem)] overflow-y-auto border-b bg-popover px-2 py-3 shadow-lg">
          {[
            { rotulo: "Lugares", destinos: LUGARES },
            { rotulo: "Temas", destinos: TEMAS },
            { rotulo: "Ferramentas", destinos: [COMPARAR, COMO_LER] },
          ].map((grupo) => (
            <div key={grupo.rotulo} className="mb-2 last:mb-0">
              <p className="px-3 py-1 text-sm font-medium text-primary">{grupo.rotulo}</p>
              <div className="grid grid-cols-2 gap-1">
                {grupo.destinos.map((destino) => (
                  <Opcao key={destino.href} destino={destino} caminho={caminho} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </details>
    </nav>
  );
}
