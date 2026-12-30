import assert from "node:assert/strict";
import { test } from "node:test";
import { citacao, dataDeAcesso } from "@/lib/citacao";

test("a data de acesso segue a ABNT: mês abreviado com ponto, e maio por inteiro", () => {
  assert.equal(dataDeAcesso(new Date(2026, 11, 30)), "30 dez. 2026");
  assert.equal(dataDeAcesso(new Date(2027, 4, 5)), "5 maio 2027");
  assert.equal(dataDeAcesso(new Date(2027, 0, 1)), "1 jan. 2027");
});

test("a citação traz autor, título, ano, endereço e acesso", () => {
  assert.equal(
    citacao("2026", "https://exemplo.org/", "30 dez. 2026"),
    "SCHIAVO, Lucas. Saúde no Brasil. [S. l.], 2026. Disponível em: https://exemplo.org/. Acesso em: 30 dez. 2026.",
  );
});
