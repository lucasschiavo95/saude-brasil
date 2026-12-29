import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { resumoRegioes } from "../src/lib/regioes";
import type { Estado } from "../src/lib/tipos";

const { brasil, estados } = JSON.parse(readFileSync(new URL("../src/data/painel.json", import.meta.url), "utf-8"));

test("as cinco regiões reúnem os 27 estados e fecham com o Brasil", () => {
  const regioes = resumoRegioes(estados as Estado[]);
  assert.equal(regioes.length, 5);
  for (const campo of ["nascidos_2025", "obitos_infantis_2025", "obitos_neonatais_2025"] as const) {
    const soma = (lista: Record<typeof campo, number>[]) => lista.reduce((total, item) => total + item[campo], 0);
    assert.equal(soma(regioes), soma(estados));
    // Registro sem estado só entra no Brasil.
    assert.ok(brasil[campo] >= soma(regioes));
  }
  for (const regiao of regioes) {
    assert.ok(Math.abs((regiao.obitos_infantis_2025 / regiao.nascidos_2025) * 1000 - (regiao.tmi_2025 ?? 0)) <= 0.005);
  }
});
