// O texto copiado é o mesmo da tela, com a data do dia de quem lê.
import assert from "node:assert/strict";
import { test } from "node:test";
import { comNavegador, servirSite } from "./apoio.mjs";

const endereco = servirSite();

test("copiar a citação leva o texto da tela, com a data de hoje", () =>
  comNavegador(16, async (navegador) => {
    const contexto = await navegador.newContext({
      viewport: { width: 320, height: 700 },
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const pagina = await contexto.newPage();
    await pagina.clock.setFixedTime(new Date(2027, 4, 5, 12));
    await pagina.goto(endereco("metodologia/#citar"));
    await pagina.getByText("Acesso em: 5 maio 2027.").waitFor();
    await pagina.getByRole("button", { name: "Copiar citação" }).click();
    await pagina.getByText("Citação copiada.").waitFor();
    const copiado = await pagina.evaluate(() => navigator.clipboard.readText());
    assert.equal(copiado, await pagina.locator("#citacao").innerText());
    assert.equal(await pagina.evaluate(() => document.documentElement.scrollWidth), 320);
  }));

test("se o navegador não deixa copiar, a página avisa e o texto continua na tela", () =>
  comNavegador(16, async (navegador) => {
    const pagina = await navegador.newPage();
    await pagina.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
    await pagina.goto(endereco("metodologia/#citar"));
    await pagina.getByRole("button", { name: "Copiar citação" }).click();
    await pagina.getByText("Não foi possível copiar. Selecione o texto acima.").waitFor();
    assert.match(await pagina.locator("#citacao").innerText(), /^SCHIAVO, Lucas\./);
  }));
