import assert from "node:assert/strict";
import { test } from "node:test";
import { decimal, diferencaNaTela } from "@/lib/formato";

test("a diferença é a dos números que aparecem na tela", () => {
  // Brasil e Brasília: a conta com duas casas dá 2,55 e aparecia como 2,5, ao lado de 12,2 e 9,6.
  assert.equal(diferencaNaTela(12.18, 9.63), 2.6);
  assert.equal(diferencaNaTela(9.63, 12.18), 2.6);
  assert.equal(diferencaNaTela(9.61, 9.64), 0);
  assert.equal(diferencaNaTela(1012.34, 12.3), 1000);
  assert.equal(decimal(diferencaNaTela(21, 12.18)), "8,8");
});
