// Serve o site já gerado em out/ e abre o navegador para os testes desta pasta.
import assert from "node:assert/strict";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { after, before } from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const RAIZ = fileURLToPath(new URL("../../out/", import.meta.url));
const BASE = (process.env.PAGES_BASE_PATH || "/saude-brasil").replace(/\/$/, "");
const TIPOS = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".json": "application/json",
  ".woff2": "font/woff2",
};

const servidor = createServer((pedido, resposta) => {
  const { pathname } = new URL(pedido.url, "http://localhost");
  let arquivo = pathname.startsWith(`${BASE}/`) ? normalize(join(RAIZ, decodeURIComponent(pathname.slice(BASE.length)))) : "";
  if (arquivo.startsWith(RAIZ) && existsSync(arquivo) && statSync(arquivo).isDirectory()) {
    // Como no GitHub Pages: o endereço sem a barra do fim leva ao endereço com ela.
    if (!pathname.endsWith("/")) {
      resposta.writeHead(301, { location: `${pathname}/` }).end();
      return;
    }
    arquivo = join(arquivo, "index.html");
  }
  if (!arquivo.startsWith(RAIZ) || !existsSync(arquivo)) {
    resposta.writeHead(404).end();
    return;
  }
  resposta.writeHead(200, { "content-type": TIPOS[extname(arquivo)] ?? "application/octet-stream" });
  createReadStream(arquivo).pipe(resposta);
});

/** Liga o servidor antes dos testes do arquivo e devolve como montar o endereço de uma página. */
export function servirSite() {
  let endereco = "";
  before(async () => {
    assert.ok(existsSync(join(RAIZ, "index.html")), "gere o site antes: PAGES_BASE_PATH=/saude-brasil npm run build");
    await new Promise((pronto) => servidor.listen(0, "127.0.0.1", pronto));
    endereco = `http://127.0.0.1:${servidor.address().port}${BASE}/`;
  });
  after(() => {
    servidor.close();
    servidor.closeAllConnections();
  });
  return (caminho) => endereco + caminho;
}

/** Abre o navegador com a letra padrão escolhida, como nas preferências de quem precisa de letra maior. */
export async function comNavegador(letra, usar) {
  const navegador = await chromium.launch({ args: [`--blink-settings=defaultFontSize=${letra}`] });
  try {
    await usar(navegador);
  } finally {
    await navegador.close();
  }
}
