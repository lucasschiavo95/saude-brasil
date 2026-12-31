// No celular, um toque na cidade ou no estado do mapa precisa abrir a página dele.
import assert from "node:assert/strict";
import { test } from "node:test";
import { comNavegador, servirSite } from "./apoio.mjs";

const endereco = servirSite();

/** O ponto com mais folga dentro do desenho: o centro da caixa pode cair no vizinho. */
const pontoDentro = (alvo) => {
  const caixa = alvo.querySelector("path").getBoundingClientRect();
  let melhor = null;
  for (let i = 1; i < 20; i++) {
    for (let j = 1; j < 20; j++) {
      const x = caixa.left + (caixa.width * i) / 20;
      const y = caixa.top + (caixa.height * j) / 20;
      const dentro = (folga) =>
        [[folga, 0], [-folga, 0], [0, folga], [0, -folga]].every(([dx, dy]) => alvo.contains(document.elementFromPoint(x + dx, y + dy)));
      for (let folga = 8; folga >= 3; folga--) {
        if (dentro(folga) && (!melhor || folga > melhor.folga)) melhor = { x, y, folga };
      }
    }
  }
  return melhor;
};

test("um toque no mapa abre o lugar tocado", () =>
  comNavegador(16, async (navegador) => {
    const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const pagina = await contexto.newPage();
    pagina.setDefaultTimeout(8000);
    for (const [caminho, posicoes] of [["uf/ce/", [10, 60, 100]], ["uf/pr/", [5, 200]], ["mapa/", [3, 20]]]) {
      for (const posicao of posicoes) {
        await pagina.goto(endereco(caminho));
        const alvo = pagina.locator("main svg a").nth(posicao);
        await alvo.scrollIntoViewIfNeeded();
        await pagina.waitForTimeout(300);
        const ponto = await alvo.evaluate(pontoDentro);
        assert.ok(ponto, `${caminho} ${posicao}: sem lugar para tocar`);
        const destino = await alvo.getAttribute("href");
        await pagina.touchscreen.tap(ponto.x, ponto.y);
        await pagina.waitForURL((url) => url.pathname.startsWith(destino));
      }
    }
  }));

test("o mapa não sai do lugar quando o mouse passa pelas cidades", () =>
  comNavegador(16, async (navegador) => {
    for (const width of [390, 1280]) {
      const pagina = await navegador.newPage({ viewport: { width, height: 844 } });
      for (const caminho of ["uf/ce/", "mapa/"]) {
        await pagina.goto(endereco(caminho));
        const mapa = pagina.locator("main svg[role=group]");
        await mapa.scrollIntoViewIfNeeded();
        await pagina.waitForTimeout(300);
        const antes = await mapa.boundingBox();
        const textos = new Set();
        for (let i = 1; i < 10; i++) {
          await pagina.mouse.move(antes.x + (antes.width * i) / 10, antes.y + antes.height / 2);
          await pagina.waitForTimeout(40);
          textos.add(await pagina.locator("main p.grid > span:not([aria-hidden])").innerText());
          assert.equal((await mapa.boundingBox()).y, antes.y, `${caminho} em ${width}px`);
        }
        assert.ok(textos.size > 2, `${caminho}: o texto acompanha o mouse`);
      }
      await pagina.close();
    }
  }));
