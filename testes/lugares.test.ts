import assert from "node:assert/strict";
import { test } from "node:test";
import malha from "../src/data/malha-municipios.json" with { type: "json" };
import painel from "../src/data/painel.json" with { type: "json" };
import { margemDaTaxa, pesoInformado } from "../src/lib/formato.ts";
import { doEstado, naCidade, noEstado } from "../src/lib/lugares.ts";
import { NORONHA, quadroDoMapa } from "../src/lib/quadro-mapa.ts";

test("cada estado leva o artigo certo", () => {
  const certas = (
    "do Acre|de Alagoas|do Amapá|do Amazonas|da Bahia|do Ceará|do Distrito Federal|do Espírito Santo|de Goiás|do Maranhão|de Mato Grosso|" +
    "de Mato Grosso do Sul|de Minas Gerais|do Pará|da Paraíba|do Paraná|de Pernambuco|do Piauí|do Rio de Janeiro|do Rio Grande do Norte|" +
    "do Rio Grande do Sul|de Rondônia|de Roraima|de Santa Catarina|de São Paulo|de Sergipe|do Tocantins"
  ).split("|");
  assert.deepEqual(painel.estados.map(({ sigla, nome }) => doEstado(sigla, nome)).sort(), certas.sort());
  assert.equal(noEstado("BA", "Bahia"), "na Bahia");
  assert.equal(noEstado("PE", "Pernambuco"), "em Pernambuco");
  assert.equal(naCidade("3304557", "Rio de Janeiro"), "no Rio de Janeiro");
  assert.equal(naCidade("2611606", "Recife"), "em Recife");
});

test("o mapa de cada estado ocupa o quadro, sem cortar nenhuma cidade", () => {
  for (const [uf, caminhos] of Object.entries(malha as Record<string, { id: string; d: string }[]>)) {
    const { viewBox, ilha } = quadroDoMapa(caminhos);
    const [x, y, largura, altura] = viewBox.split(" ").map(Number);
    let [minX, maxX] = [Infinity, -Infinity];
    for (const { id, d } of caminhos) {
      if (id === NORONHA) continue;
      for (const [, a, b] of d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)) {
        assert.ok(+a >= x && +a <= x + largura && +b >= y && +b <= y + altura, `${uf}: ${id} fora do quadro`);
        minX = Math.min(minX, +a);
        maxX = Math.max(maxX, +a);
      }
    }
    assert.ok((maxX - minX) / largura > 0.95, `${uf}: sobra espaço no mapa`);
    assert.equal(Boolean(ilha), uf === "26");
  }
});

test("a margem some quando passaria de mil por mil, e 100% só aparece quando é tudo", () => {
  assert.equal(margemDaTaxa(1, 5), null);
  assert.match(margemDaTaxa(13, 633) ?? "", /de 10,9 a 35,1/);
  assert.match(pesoInformado(112953, 112959) ?? "", /em mais de 99,9% dos/);
});
