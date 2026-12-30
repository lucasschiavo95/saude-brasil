// Se um arquivo do site não chega, a página precisa dizer isso e oferecer uma saída.
import assert from "node:assert/strict";
import { test } from "node:test";
import { comNavegador, servirSite } from "./apoio.mjs";

const endereco = servirSite();

test("avisa quando um arquivo do site não chega e carrega de novo", () =>
  comNavegador(16, async (navegador) => {
    const pagina = await navegador.newPage({ viewport: { width: 320, height: 568 } });
    pagina.setDefaultTimeout(8000);
    const aviso = pagina.locator("#aviso-de-falha");
    await pagina.goto(endereco("comparar/?a=PI&b=BR"));
    await pagina.getByLabel("Primeiro lugar").waitFor();
    assert.equal(await aviso.isVisible(), false);

    await pagina.route("**/_next/**/*.js", (rota) => rota.fulfill({ status: 403, body: "" }));
    await pagina.reload();
    await aviso.waitFor();
    assert.match(await aviso.innerText(), /Parte da página não carregou/);
    assert.equal(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

    await pagina.unroute("**/_next/**/*.js");
    await aviso.getByRole("button", { name: "Carregar de novo" }).click();
    await pagina.getByLabel("Primeiro lugar").waitFor();
    assert.equal(await aviso.isVisible(), false);
  }));

test("o aviso continua na tela quando só um dos arquivos falha", () =>
  comNavegador(16, async (navegador) => {
    const pagina = await navegador.newPage();
    pagina.setDefaultTimeout(8000);
    await pagina.goto(endereco(""));
    const arquivos = await pagina.locator("script[src*='/_next/']").evaluateAll((lista) => [...new Set(lista.map((item) => item.src))]);
    assert.ok(arquivos.length > 3);
    for (const arquivo of arquivos) {
      await pagina.route(arquivo, (rota) => rota.fulfill({ status: 403, body: "" }));
      await pagina.reload({ waitUntil: "load" });
      await pagina.waitForTimeout(300);
      // O arquivo só para navegadores antigos nem é pedido pelos novos.
      const antigo = await pagina.locator(`script[src="${new URL(arquivo).pathname}"][nomodule]`).count();
      assert.equal(await pagina.locator("#aviso-de-falha").isVisible(), antigo === 0, arquivo);
      await pagina.unroute(arquivo);
    }
  }));
