// Passa o axe-core pelas páginas do site: contraste, nomes para o leitor de tela, títulos, tabelas e formulários.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { comNavegador, servirSite } from "./apoio.mjs";

const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const PAGINAS = [
  "",
  "estados/",
  "mapa/",
  "municipios/",
  "comparar/",
  "comparar/?a=SP&b=RJ",
  "doencas/",
  "internacoes/",
  "metodologia/",
  "uf/ba/",
  "municipio/3509502/",
  "municipio/3205309/",
  "404.html",
];
const TELAS = [
  { nome: "claro, no computador", viewport: { width: 1280, height: 900 }, colorScheme: "light" },
  { nome: "noturno, no computador", viewport: { width: 1280, height: 900 }, colorScheme: "dark" },
  { nome: "claro, no tablet", viewport: { width: 768, height: 1024 }, colorScheme: "light" },
  { nome: "claro, no celular", viewport: { width: 390, height: 800 }, colorScheme: "light" },
  { nome: "noturno, no celular", viewport: { width: 390, height: 800 }, colorScheme: "dark" },
];

const endereco = servirSite();

/** Roda o axe-core na página e devolve uma linha para cada problema. */
async function problemas(pagina, onde) {
  await pagina.evaluate(() => document.fonts.ready);
  if (!(await pagina.evaluate(() => "axe" in window))) await pagina.addScriptTag({ content: AXE });
  const achados = await pagina.evaluate(async () => {
    const { violations } = await window.axe.run(document, { resultTypes: ["violations"] });
    return violations.flatMap(({ id, help, nodes }) => nodes.map((no) => `${id} (${help}): ${no.html.slice(0, 120)}`));
  });
  return achados.map((achado) => `${onde}: ${achado}`);
}

for (const { nome, viewport, colorScheme } of TELAS) {
  test(`nenhum problema de acessibilidade no modo ${nome}`, () =>
    comNavegador(16, async (navegador) => {
      const contexto = await navegador.newContext({ viewport, colorScheme });
      const pagina = await contexto.newPage();
      const achados = [];
      for (const caminho of PAGINAS) {
        await pagina.goto(endereco(caminho));
        // O que fica fechado também conta: abre as explicações, menos os menus, que cobrem a página.
        await pagina.evaluate(() => document.querySelectorAll("main details").forEach((bloco) => (bloco.open = true)));
        achados.push(...(await problemas(pagina, caminho || "início")));
      }

      await pagina.goto(endereco("estados/"));
      await pagina.locator("header summary:visible").first().click();
      achados.push(...(await problemas(pagina, "menu aberto")));
      await pagina.keyboard.press("Escape");
      const campo = pagina.locator("header").getByRole("combobox");
      for (const termo of ["santa", "xyzabc"]) {
        await campo.fill(termo);
        await pagina.locator("header [role=status]").filter({ hasText: /opções|Nenhum/ }).waitFor({ state: "attached" });
        achados.push(...(await problemas(pagina, `busca por ${termo}`)));
        await campo.fill("");
      }
      assert.deepEqual(achados, []);
    }));
}
