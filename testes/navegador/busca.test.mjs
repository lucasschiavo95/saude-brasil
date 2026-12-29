// Usa a busca do cabeçalho como uma pessoa usaria: tocando, digitando errado e com a rede falhando.
import assert from "node:assert/strict";
import { test } from "node:test";
import { comNavegador, servirSite } from "./apoio.mjs";

const endereco = servirSite();

/** Abre uma página em um celular com toque e devolve o campo de busca do cabeçalho. */
async function noCelular(navegador, largura, altura, caminho = "estados/") {
  const contexto = await navegador.newContext({ viewport: { width: largura, height: altura }, isMobile: true, hasTouch: true });
  const pagina = await contexto.newPage();
  await pagina.goto(endereco(caminho));
  return { pagina, campo: pagina.locator("header").getByRole("combobox"), opcoes: pagina.locator("header").getByRole("option") };
}

test("tocar em um resultado abre a cidade", () =>
  comNavegador(16, async (navegador) => {
    for (const largura of [320, 390]) {
      const { pagina, campo, opcoes } = await noCelular(navegador, largura, 640);
      await campo.tap();
      await campo.pressSequentially("campinas");
      await opcoes.first().waitFor();
      const caixa = await pagina.locator("header [role=listbox]").boundingBox();
      assert.ok(caixa.x >= 0 && caixa.x + caixa.width <= largura, `${largura} px: a lista sai da tela`);
      assert.ok((await opcoes.first().boundingBox()).height >= 44, `${largura} px: resultado baixo demais para o dedo`);
      await opcoes.filter({ hasText: "São Paulo" }).first().tap();
      await pagina.waitForURL("**/municipio/3509502/");
      assert.equal(await pagina.locator("h1").innerText(), "Campinas");
    }
  }));

test("busca sem acento abre o primeiro resultado com Enter", () =>
  comNavegador(16, async (navegador) => {
    const { pagina, campo, opcoes } = await noCelular(navegador, 390, 800);
    await campo.tap();
    await campo.pressSequentially("niteroi");
    await opcoes.first().waitFor();
    await campo.press("Enter");
    await pagina.waitForURL("**/municipio/3303302/");
    // O lugar aberto fica entre as pesquisas recentes da próxima vez.
    await campo.tap();
    await opcoes.filter({ hasText: "Niterói" }).waitFor();
  }));

test("todos os resultados ficam ao alcance, também com o celular deitado", () =>
  comNavegador(16, async (navegador) => {
    for (const [largura, altura] of [
      [320, 568],
      [568, 320],
      [640, 360],
      [844, 390],
    ]) {
      const { pagina, campo, opcoes } = await noCelular(navegador, largura, altura);
      await campo.tap();
      await campo.pressSequentially("santa");
      await opcoes.first().waitFor();
      const quantas = await opcoes.count();
      assert.ok(quantas > 5, `a busca por santa trouxe só ${quantas} lugares`);
      for (let passo = 1; passo < quantas; passo++) await campo.press("ArrowDown");
      const ultima = pagina.locator("header [role=option][aria-selected=true]");
      assert.equal(await ultima.getAttribute("id"), await opcoes.last().getAttribute("id"));
      const { y, height } = await ultima.boundingBox();
      assert.ok(y >= 0 && y + height <= altura, `${largura} por ${altura}: o último resultado fica fora da tela`);
    }
  }));

test("a busca avisa quando não acha, e Esc fecha a lista", () =>
  comNavegador(16, async (navegador) => {
    const { pagina, campo, opcoes } = await noCelular(navegador, 390, 800);
    const aviso = pagina.locator("header [role=status]");
    await campo.tap();
    await campo.pressSequentially("xyzabc");
    await aviso.filter({ hasText: "Nenhum município ou estado encontrado." }).waitFor({ state: "attached" });
    assert.equal(await opcoes.count(), 0);
    await campo.fill("campinas");
    await opcoes.first().waitFor();
    await campo.press("Escape");
    assert.equal(await opcoes.count(), 0);
    assert.equal(await campo.getAttribute("aria-expanded"), "false");
  }));

test("se a lista de cidades não carregar, dá para tentar de novo", () =>
  comNavegador(16, async (navegador) => {
    const { pagina, campo, opcoes } = await noCelular(navegador, 390, 800);
    await pagina.route("**/busca.json", (rota) => rota.abort());
    await campo.tap();
    await campo.pressSequentially("recife");
    const repetir = pagina.locator("header").getByRole("button", { name: "Tentar de novo" });
    await repetir.waitFor();
    await pagina.unroute("**/busca.json");
    await repetir.tap();
    await opcoes.filter({ hasText: "Pernambuco" }).first().waitFor();
  }));

test("no toque, nenhum campo ou lista tem letra menor que 16 px, que faz o iPhone dar zoom", () =>
  comNavegador(16, async (navegador) => {
    for (const [largura, altura] of [
      [390, 844],
      [844, 390],
      [1024, 768],
    ]) {
      const { pagina } = await noCelular(navegador, largura, altura, "");
      for (const caminho of ["", "estados/", "municipios/", "comparar/", "uf/pe/", "municipio/3509502/"]) {
        await pagina.goto(endereco(caminho));
        const campos = pagina.locator("input:visible, select:visible");
        await campos.first().waitFor();
        const pequenos = await campos.evaluateAll((todos) =>
          todos.filter((campo) => parseFloat(getComputedStyle(campo).fontSize) < 16).map((campo) => campo.labels?.[0]?.innerText.split("\n")[0]),
        );
        assert.deepEqual(pequenos, [], `${largura} px, /${caminho}`);
      }
    }
  }));
