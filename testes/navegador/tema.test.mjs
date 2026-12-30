// Troca entre o modo claro e o noturno e confere se a escolha fica.
import assert from "node:assert/strict";
import { test } from "node:test";
import { comNavegador, servirSite } from "./apoio.mjs";

const endereco = servirSite();
const OUTRO = { claro: "noturno", noturno: "claro" };

/** Confere o modo na tela: a classe, a cor do fundo e o nome do botão, que oferece o modo contrário. */
async function conferir(pagina, modo, quando) {
  const escuro = await pagina.evaluate(() => document.documentElement.classList.contains("dark"));
  assert.equal(escuro ? "noturno" : "claro", modo, quando);
  await pagina.getByRole("button", { name: `Usar o modo ${OUTRO[modo]}`, exact: true }).waitFor({ timeout: 3000 });
  const luz = await pagina.evaluate(() => {
    const tela = document.createElement("canvas").getContext("2d");
    tela.fillStyle = getComputedStyle(document.body).backgroundColor;
    tela.fillRect(0, 0, 1, 1);
    return tela.getImageData(0, 0, 1, 1).data[1];
  });
  assert.ok(modo === "claro" ? luz > 200 : luz < 60, `${quando}: o fundo não combina com o modo ${modo}`);
}
const trocar = (pagina) => pagina.getByRole("button", { name: /^Usar o modo/ }).click();

for (const [colorScheme, doAparelho] of [
  ["light", "claro"],
  ["dark", "noturno"],
]) {
  test(`com o aparelho no modo ${doAparelho}, a escolha da pessoa vale e fica guardada`, () =>
    comNavegador(16, async (navegador) => {
      const contexto = await navegador.newContext({ colorScheme });
      const pagina = await contexto.newPage();
      await pagina.goto(endereco(""));
      await conferir(pagina, doAparelho, "ao abrir");
      await trocar(pagina);
      await conferir(pagina, OUTRO[doAparelho], "depois de trocar");
      await pagina.reload();
      await conferir(pagina, OUTRO[doAparelho], "depois de atualizar a página");
      await pagina.goto(endereco("municipio/3509502/"));
      await conferir(pagina, OUTRO[doAparelho], "em outra página");
      await trocar(pagina);
      await pagina.goBack();
      await conferir(pagina, doAparelho, "ao voltar para a página anterior");
    }));
}

test("outra aba aberta acompanha a troca", () =>
  comNavegador(16, async (navegador) => {
    const contexto = await navegador.newContext({ colorScheme: "light" });
    const [uma, outra] = [await contexto.newPage(), await contexto.newPage()];
    await uma.goto(endereco("estados/"));
    await outra.goto(endereco("mapa/"));
    await trocar(uma);
    await outra.waitForFunction(() => document.documentElement.classList.contains("dark"));
    await conferir(outra, "noturno", "na outra aba");
  }));

test("a página abre no modo guardado e o botão funciona antes de o JavaScript do site carregar", () =>
  comNavegador(16, async (navegador) => {
    const contexto = await navegador.newContext({ colorScheme: "light" });
    const pagina = await contexto.newPage();
    await pagina.goto(endereco(""));
    await trocar(pagina);
    await pagina.route("**/*.js", (rota) => rota.abort());
    await pagina.reload();
    await conferir(pagina, "noturno", "sem o JavaScript do site");
    await trocar(pagina);
    await conferir(pagina, "claro", "ao trocar sem o JavaScript do site");
  }));

test("sem acesso à memória do navegador, a troca funciona e não dá erro", () =>
  comNavegador(16, async (navegador) => {
    const contexto = await navegador.newContext({ colorScheme: "light" });
    await contexto.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("bloqueado", "SecurityError");
        },
      }),
    );
    const pagina = await contexto.newPage();
    const erros = [];
    pagina.on("pageerror", (erro) => erros.push(erro.message));
    await pagina.goto(endereco(""));
    await trocar(pagina);
    await conferir(pagina, "noturno", "com a memória bloqueada");
    assert.deepEqual(erros, []);
  }));

test("no papel, a página sai no modo claro e com o fundo do número principal", () =>
  comNavegador(16, async (navegador) => {
    const contexto = await navegador.newContext({ colorScheme: "dark" });
    const pagina = await contexto.newPage();
    await pagina.goto(endereco("municipio/3509502/"));
    await conferir(pagina, "noturno", "na tela");
    const cores = () =>
      pagina.evaluate(() => {
        const cartao = document.querySelector("main .bg-primary.ring-1");
        return [getComputedStyle(document.body).color, getComputedStyle(cartao).backgroundColor, getComputedStyle(cartao).printColorAdjust];
      });
    const noturno = await cores();
    await pagina.emulateMedia({ media: "print" });
    const papel = await cores();
    await pagina.emulateMedia({ media: "print", colorScheme: "light" });
    await pagina.evaluate(() => document.documentElement.classList.remove("dark"));
    assert.deepEqual(papel, await cores());
    assert.notEqual(papel[0], noturno[0]);
    assert.equal(papel[2], "exact");
  }));

test("no alto contraste, as barras dos gráficos aparecem", () =>
  comNavegador(16, async (navegador) => {
    for (const colorScheme of ["light", "dark"]) {
      const contexto = await navegador.newContext({ colorScheme, forcedColors: "active" });
      const pagina = await contexto.newPage();
      for (const caminho of ["estados/", "municipio/3509502/", "comparar/?a=SP&b=RJ"]) {
        await pagina.goto(endereco(caminho));
        const barra = pagina.locator("main span.bg-primary").first();
        await barra.waitFor();
        const [cor, fundo] = await barra.evaluate((item) => [getComputedStyle(item).backgroundColor, getComputedStyle(document.body).backgroundColor]);
        assert.notEqual(cor, fundo, `${caminho} (${colorScheme})`);
      }
    }
  }));
