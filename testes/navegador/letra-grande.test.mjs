// Com a letra do navegador muito grande num celular pequeno, nenhum título nem valor em reais sai cortado na borda.
import assert from "node:assert/strict";
import { test } from "node:test";
import { comNavegador, servirSite } from "./apoio.mjs";

const endereco = servirSite();
const PAGINAS = ["", "internacoes/", "municipios/", "comparar/", "uf/sc/", "uf/sp/", "municipio/3118601/", "municipio/3522802/"];

for (const letra of [24, 32]) {
  test(`com letra ${letra} em 320 px, títulos e valores cabem na tela`, () =>
    comNavegador(letra, async (navegador) => {
      const pagina = await navegador.newPage({ viewport: { width: 320, height: 700 } });
      for (const caminho of PAGINAS) {
        await pagina.goto(endereco(caminho));
        const cortados = await pagina.evaluate(() =>
          [...document.querySelectorAll("main :is(h1, h2, h3), main .valor-longo")]
            .filter((elemento) => {
              const trecho = document.createRange();
              trecho.selectNodeContents(elemento);
              const { width, right } = trecho.getBoundingClientRect();
              return width > 1 && elemento.checkVisibility() && right > document.documentElement.clientWidth;
            })
            .map((elemento) => elemento.textContent),
        );
        assert.deepEqual(cortados, [], caminho || "início");
      }
    }));
}
