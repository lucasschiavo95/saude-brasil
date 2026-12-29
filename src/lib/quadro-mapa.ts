/** Fica a centenas de quilômetros da costa: no lugar certo, deixaria Pernambuco num canto do mapa. */
export const NORONHA = "2605459";

type Caminho = { id: string; d: string };
type Caixa = { x: number; y: number; largura: number; altura: number };

function caixa(caminhos: Caminho[]): Caixa {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { d } of caminhos) {
    for (const [, a, b] of d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)) {
      const [x, y] = [Number(a), Number(b)];
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  return { x: x0, y: y0, largura: x1 - x0, altura: y1 - y0 };
}

/** O recorte do mapa rente ao estado e, em Pernambuco, o quadrinho de Fernando de Noronha, ampliado, no alto à direita. */
export function quadroDoMapa(caminhos: Caminho[]): { viewBox: string; ilha: (Caixa & { mover: string }) | null } {
  const noronha = caminhos.find((caminho) => caminho.id === NORONHA);
  const estado = caixa(caminhos.filter((caminho) => caminho !== noronha));
  const folga = 6;
  const quadrinho = { largura: 40, altura: 32 };
  const alto = noronha ? quadrinho.altura : 0;
  const viewBox = [estado.x - folga, estado.y - folga - alto, estado.largura + 2 * folga, estado.altura + 2 * folga + alto];
  if (!noronha) return { viewBox: viewBox.map((n) => n.toFixed(1)).join(" "), ilha: null };
  const ilha = caixa([noronha]);
  const escala = 8;
  const x = estado.x + estado.largura - quadrinho.largura;
  const y = estado.y - alto;
  const paraX = x + quadrinho.largura / 2 - (ilha.x + ilha.largura / 2) * escala;
  const paraY = y + quadrinho.altura / 2 - (ilha.y + ilha.altura / 2) * escala;
  return {
    viewBox: viewBox.map((n) => n.toFixed(1)).join(" "),
    ilha: { x, y, ...quadrinho, mover: `translate(${paraX.toFixed(1)} ${paraY.toFixed(1)}) scale(${escala})` },
  };
}
