// O navegador que traduz a página troca cada texto por uma cópia. O que muda no clique não pode quebrar nem ficar velho.
import assert from "node:assert/strict";
import { test } from "node:test";
import { comNavegador, servirSite } from "./apoio.mjs";

const endereco = servirSite();

/** Faz o que o tradutor do Chrome faz, respeitando translate="no". */
const traduzir = () => {
  const passeio = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const textos = [];
  while (passeio.nextNode()) {
    const pai = passeio.currentNode.parentElement;
    if (passeio.currentNode.data.trim() && !pai.closest('[translate="no"], script, style')) textos.push(passeio.currentNode);
  }
  for (const texto of textos) {
    const fora = document.createElement("font");
    const dentro = document.createElement("font");
    dentro.textContent = `${texto.data}~`;
    fora.append(dentro);
    texto.replaceWith(fora);
  }
  return textos.length;
};

test("com a página traduzida, os números continuam mudando", () =>
  comNavegador(16, async (navegador) => {
    const pagina = await navegador.newPage({ viewport: { width: 390, height: 844 } });
    pagina.setDefaultTimeout(8000);
    const erros = [];
    pagina.on("pageerror", (erro) => erros.push(String(erro)));
    const abrir = async (caminho) => {
      await pagina.goto(endereco(caminho), { waitUntil: "networkidle" });
      assert.ok((await pagina.evaluate(traduzir)) > 10);
    };

    await abrir("estados/");
    const listas = pagina.locator("main select");
    for (const indicador of ["Dengue", "Leitos do SUS", "Mortalidade infantil"]) await listas.nth(0).selectOption({ label: indicador });
    await listas.nth(2).selectOption("Sul");
    await pagina.getByRole("heading", { name: "Mortalidade infantil, Sul, 2025" }).waitFor();
    assert.equal(await pagina.locator("main ol li").count(), 3);

    await abrir("comparar/?a=PI&b=BR");
    const campo = pagina.getByLabel("Primeiro lugar");
    await campo.fill("Bahia");
    await pagina.locator("main [role=option]").first().click();
    await pagina.getByText(/^Mortalidade infantil em 2025: Bahia/).waitFor();

    await abrir("municipios/");
    await pagina.locator("#lista input").first().fill("joinville");
    await pagina.locator("#lista a", { hasText: "Joinville" }).first().waitFor();

    await abrir("uf/ce/");
    await pagina.getByRole("button", { name: "Leitos do SUS" }).click();
    await pagina.getByText(/^Leitos do SUS em /).first().waitFor();
    await pagina.getByLabel("Encontrar município").fill("sobral");
    await pagina.locator("main li a", { hasText: "Sobral" }).first().waitFor();

    const busca = pagina.locator("header input[role=combobox]:visible");
    for (const termo of ["xyzxyz", "natal"]) await busca.fill(termo);
    await pagina.locator("header [role=option]").first().waitFor();
    assert.deepEqual(erros, []);
  }));
