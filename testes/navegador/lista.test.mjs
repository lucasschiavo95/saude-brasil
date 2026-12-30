// Quem abre uma cidade no meio da lista e volta continua de onde parou.
import assert from "node:assert/strict";
import { test } from "node:test";
import { comNavegador, servirSite } from "./apoio.mjs";

const endereco = servirSite();

for (const [nome, opcoes] of [
  ["no celular", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
  ["no computador", { viewport: { width: 1280, height: 800 } }],
]) {
  test(`voltar da cidade para a lista de municípios mantém o lugar, ${nome}`, () =>
    comNavegador(16, async (navegador) => {
      const contexto = await navegador.newContext(opcoes);
      const pagina = await contexto.newPage();
      const links = pagina.locator('#lista a[href*="/municipio/"]:visible');
      await pagina.goto(endereco("municipios/?uf=RJ&ordem=gasto"));
      await pagina.getByRole("button", { name: "Mostrar mais municípios" }).click();
      const cidade = links.nth(70);
      const texto = await cidade.innerText();
      await cidade.click();
      await pagina.waitForURL(/\/municipio\/\d+\//);
      await pagina.goBack();
      const mesma = links.filter({ hasText: new RegExp(`^${texto}$`) });
      await mesma.waitFor();
      await pagina.waitForFunction(() => window.scrollY > 1500, null, { timeout: 5000 });
      const { y } = await mesma.boundingBox();
      assert.ok(y > 0 && y < opcoes.viewport.height, `${texto} ficou fora da tela, em ${Math.round(y)} px`);

      // Chegar por um link, e não pelo botão de voltar, abre a lista do começo.
      await pagina.goto(endereco("municipios/"));
      await links.first().waitFor();
      assert.equal(await links.count(), 40);
      assert.equal(await pagina.evaluate(() => window.scrollY), 0);
    }));
}
