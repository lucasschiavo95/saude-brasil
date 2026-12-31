import type { PointerEvent } from "react";

/**
 * O número do lugar apontado no mapa. Guarda sempre o espaço do texto mais longo: se o mapa descesse no meio do toque,
 * o toque terminaria em outro lugar e a cidade não abriria.
 */
export function LinhaDoMapa({ dica, texto, possiveis }: { dica: string; texto: string | null; possiveis: string[] }) {
  const maior = possiveis.reduce((a, b) => (b.length > a.length ? b : a), dica);
  return (
    <p className="grid text-sm text-muted-foreground *:col-start-1 *:row-start-1">
      <span aria-hidden className="invisible">{`${maior} 0000000000`}</span>
      <span>{texto ?? dica}</span>
    </p>
  );
}

/** Só o mouse aponta sem abrir. No toque, nada muda na tela antes de a página do lugar abrir. */
export function aoApontar(marcar: (apontado: boolean) => void) {
  return {
    onPointerEnter: (evento: PointerEvent) => evento.pointerType === "mouse" && marcar(true),
    onPointerLeave: (evento: PointerEvent) => evento.pointerType === "mouse" && marcar(false),
  };
}
