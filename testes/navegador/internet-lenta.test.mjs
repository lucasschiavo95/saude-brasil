// Com a internet lenta, o texto da página chega antes do que faz ela funcionar. O que a pessoa digita ou escolhe nesse
// intervalo não pode se perder nem ficar em desacordo com os números.
import assert from "node:assert/strict";
import { test } from "node:test";
import { comNavegador, servirSite } from "./apoio.mjs";

const endereco = servirSite();

/** Abre a página sem o JavaScript, que só chega ao chamar soltar(). */
async function abrirDevagar(navegador, caminho) {
  const pagina = await navegador.newPage({ viewport: { width: 390, height: 844 } });
  pagina.setDefaultTimeout(8000);
  let soltar;
  const espera = new Promise((pronto) => (soltar = pronto));
  await pagina.route("**/*.js", async (rota) => {
    await espera;
    await rota.continue();
  });
  await pagina.goto(endereco(caminho), { waitUntil: "commit" });
  return { pagina, soltar };
}

for (const [onde, caminho] of [
  ["na página inicial", ""],
  ["no cabeçalho", "municipio/3509502/"],
]) {
  test(`a busca mostra as sugestões do que já estava digitado, ${onde}`, () =>
    comNavegador(16, async (navegador) => {
      const { pagina, soltar } = await abrirDevagar(navegador, caminho);
      const campo = pagina.locator("input[role=combobox]:visible").first();
      const opcoes = pagina.locator("[role=option]:visible");
      await campo.click();
      await campo.pressSequentially("natal");
      assert.equal(await opcoes.count(), 0);
      soltar();
      await opcoes.first().waitFor();
      assert.equal(await campo.inputValue(), "natal");
      assert.match(await opcoes.first().innerText(), /^Natal/);
    }));
}

test("o gráfico dos estados mostra o indicador que já estava escolhido", () =>
  comNavegador(16, async (navegador) => {
    for (const caminho of ["", "estados/"]) {
      const { pagina, soltar } = await abrirDevagar(navegador, caminho);
      await pagina.locator("main select").nth(0).selectOption({ label: "Dengue" });
      await pagina.locator("main select").nth(2).selectOption("Sul");
      soltar();
      await pagina.getByRole("heading", { name: "Dengue, Sul, 2025" }).waitFor();
      assert.equal(new URL(pagina.url()).search, "?indicador=dengue&regiao=Sul");
    }
  }));

test("o endereço com indicador e ano continua valendo, também ao voltar para a página", () =>
  comNavegador(16, async (navegador) => {
    const { pagina, soltar } = await abrirDevagar(navegador, "estados/?indicador=dengue&ano=2024&ordem=nome");
    soltar();
    const titulo = pagina.getByRole("heading", { name: "Dengue, 2024" });
    await titulo.waitFor();
    await pagina.locator("main ol a").first().click();
    await pagina.waitForURL(/\/uf\//);
    await pagina.goBack();
    await titulo.waitFor();
    assert.equal(new URL(pagina.url()).search, "?indicador=dengue&ano=2024&ordem=nome");
    assert.equal(await pagina.locator("main select").nth(0).inputValue(), "dengue");
  }));

test("o mapa acha a cidade que já estava digitada", () =>
  comNavegador(16, async (navegador) => {
    const { pagina, soltar } = await abrirDevagar(navegador, "uf/sc/");
    await pagina.getByLabel("Encontrar município").fill("joinv");
    soltar();
    await pagina.locator("main li a", { hasText: "Joinville" }).first().waitFor();
  }));
