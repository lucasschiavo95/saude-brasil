// Abre o site já gerado em out/ e confere o cabeçalho em várias larguras e tamanhos de letra.
import assert from "node:assert/strict";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { after, before, test } from "node:test";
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
const LARGURAS = [360, 390, 768, 900, 1024, 1280, 1440];
// A letra maior pode vir das preferências do navegador, que também mudam o ponto em que entra o menu do computador,
// ou só da página, que mantém esse ponto e deixa menos espaço para a busca.
const LETRAS = [
  { letra: 16, origem: "navegador" },
  { letra: 20, origem: "navegador" },
  { letra: 24, origem: "navegador" },
  { letra: 20, origem: "página" },
  { letra: 24, origem: "página" },
];

const servidor = createServer((pedido, resposta) => {
  const { pathname } = new URL(pedido.url, "http://localhost");
  let arquivo = pathname.startsWith(`${BASE}/`) ? normalize(join(RAIZ, decodeURIComponent(pathname.slice(BASE.length)))) : "";
  if (arquivo.startsWith(RAIZ) && existsSync(arquivo) && statSync(arquivo).isDirectory()) arquivo = join(arquivo, "index.html");
  if (!arquivo.startsWith(RAIZ) || !existsSync(arquivo)) {
    resposta.writeHead(404).end();
    return;
  }
  resposta.writeHead(200, { "content-type": TIPOS[extname(arquivo)] ?? "application/octet-stream" });
  createReadStream(arquivo).pipe(resposta);
});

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

/** Abre o navegador com a letra padrão escolhida, como nas preferências de quem precisa de letra maior. */
async function comNavegador(letra, usar) {
  const navegador = await chromium.launch({ args: [`--blink-settings=defaultFontSize=${letra}`] });
  try {
    await usar(navegador);
  } finally {
    await navegador.close();
  }
}

/** Mede as quatro partes do cabeçalho: marca, navegação ou menu, tema e busca. */
function medir() {
  const cabecalho = document.querySelector("header");
  const caixa = (elemento) => {
    const { left, right, top, bottom, width, height } = elemento.getBoundingClientRect();
    return { left, right, top, bottom, width, height };
  };
  // checkVisibility deixa de fora o que está dentro de um menu fechado.
  const visivel = (elemento) => Boolean(elemento?.checkVisibility());
  const partes = {
    marca: cabecalho.querySelector("a"),
    navegacao: [...cabecalho.querySelectorAll('nav[aria-label="Principal"]')].find(visivel),
    tema: cabecalho.querySelector('button[aria-label*="modo"]'),
    busca: cabecalho.querySelector("input"),
  };
  return {
    rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
    sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    cabecalho: caixa(cabecalho),
    itens: [...partes.navegacao.querySelectorAll("a, summary")].filter(visivel).map(caixa),
    partes: Object.fromEntries(
      Object.entries(partes)
        .filter(([, elemento]) => visivel(elemento))
        .map(([nome, elemento]) => [nome, caixa(elemento)]),
    ),
  };
}

const encostam = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;

for (const { letra, origem } of LETRAS) {
  test(`cabeçalho cabe em todas as larguras com letra de ${letra} px (${origem})`, () =>
    comNavegador(origem === "navegador" ? letra : 16, async (navegador) => {
      const pagina = await navegador.newPage();
      for (const caminho of ["", "estados/"]) {
        await pagina.goto(endereco + caminho);
        if (origem === "página") await pagina.addStyleTag({ content: `html { font-size: ${letra}px !important; }` });
        await pagina.evaluate(() => document.fonts.ready);
        // 48 vezes a letra é onde o menu do celular dá lugar ao do computador, com menos folga para a busca.
        for (const largura of new Set([...LARGURAS, 48 * letra])) {
          await pagina.setViewportSize({ width: largura, height: 800 });
          const { rem, sobra, cabecalho, itens, partes } = await pagina.evaluate(medir);
          const onde = `${caminho || "início"}, ${largura} px, letra ${letra} (${origem})`;

          assert.equal(rem, letra, `${onde}: a letra do teste não foi aplicada`);
          assert.ok(sobra <= 0, `${onde}: a página rola ${sobra} px para o lado`);
          assert.ok(partes.marca && partes.navegacao && partes.tema, `${onde}: falta uma parte do cabeçalho`);
          assert.equal(Boolean(partes.busca), caminho !== "", `${onde}: a busca do cabeçalho só some na página inicial`);

          const nomes = Object.keys(partes);
          for (const [indice, nome] of nomes.entries()) {
            const parte = partes[nome];
            assert.ok(
              parte.left >= 0 && parte.right <= largura && parte.top >= cabecalho.top && parte.bottom <= cabecalho.bottom,
              `${onde}: ${nome} sai do cabeçalho`,
            );
            for (const outro of nomes.slice(indice + 1)) {
              assert.ok(!encostam(parte, partes[outro]), `${onde}: ${nome} fica por cima de ${outro}`);
            }
          }
          for (const item of itens) {
            assert.ok(item.height <= 3 * rem, `${onde}: item do menu quebra em duas linhas`);
            assert.ok(Math.abs(item.top - itens[0].top) <= 2, `${onde}: menu desalinhado`);
          }
          if (partes.busca) {
            assert.ok(partes.busca.width >= 9.9 * rem, `${onde}: busca espremida, com ${Math.round(partes.busca.width)} px`);
          }
          if (letra === 16) {
            const maximo = largura >= 768 || !partes.busca ? 72 : 124;
            assert.ok(cabecalho.height <= maximo, `${onde}: cabeçalho com ${Math.round(cabecalho.height)} px de altura`);
          }
        }
      }
    }));
}

test("menus abrem dentro da tela e fecham com Esc", () =>
  comNavegador(16, async (navegador) => {
    const pagina = await navegador.newPage();
    await pagina.goto(`${endereco}estados/`);
    for (const largura of LARGURAS) {
      await pagina.setViewportSize({ width: largura, height: 800 });
      const resumos = pagina.locator("header summary:visible");
      const quantos = await resumos.count();
      assert.equal(quantos, largura >= 768 ? 2 : 1, `${largura} px: quantidade de menus`);
      for (let indice = 0; indice < quantos; indice++) {
        await resumos.nth(indice).click();
        const painel = pagina.locator("header details[open] > div");
        const caixa = await painel.boundingBox();
        assert.ok(caixa && caixa.x >= 0 && caixa.x + caixa.width <= largura, `${largura} px: menu sai da tela`);
        await pagina.keyboard.press("Escape");
        assert.equal(await painel.count(), 0, `${largura} px: Esc não fechou o menu`);
      }
    }
  }));

test("cabeçalho não cobre o item escolhido pelo teclado", () =>
  comNavegador(16, async (navegador) => {
    for (const largura of [390, 1280]) {
      const pagina = await navegador.newPage({ viewport: { width: largura, height: 760 } });
      await pagina.goto(`${endereco}estados/#tabela`);
      await pagina.locator("#tabela tbody a").nth(20).focus();
      for (let passo = 0; passo < 35; passo++) {
        await pagina.keyboard.press("Shift+Tab");
        const coberto = await pagina.evaluate(() => {
          const item = document.activeElement;
          if (!item.matches("main a, main button, main select")) return "";
          const limite = document.querySelector("header").getBoundingClientRect().bottom;
          return item.getBoundingClientRect().top < limite - 1 ? item.textContent.trim().slice(0, 40) : "";
        });
        assert.equal(coberto, "", `${largura} px: o cabeçalho cobre "${coberto}"`);
      }
      await pagina.close();
    }
  }));
