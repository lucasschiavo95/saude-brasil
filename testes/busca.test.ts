import assert from "node:assert/strict";
import test from "node:test";
import { buscarMunicipios } from "../src/lib/busca";
import { fraseVariacao, quantidade } from "../src/lib/formato";

const itens = [
  { id: "2201903", nome: "Campinas do Piauí", uf: "PI", uf_nome: "Piauí", populacao: 5000 },
  { id: "4303004", nome: "Campinas do Sul", uf: "RS", uf_nome: "Rio Grande do Sul", populacao: 6000 },
  { id: "3509502", nome: "Campinas", uf: "SP", uf_nome: "São Paulo", populacao: 1200000 },
  { id: "3303302", nome: "Niterói", uf: "RJ", uf_nome: "Rio de Janeiro", populacao: 500000 },
];

test("Campinas exata vem antes dos nomes que só começam igual", () => {
  const resultado = buscarMunicipios(itens, "Campinas");
  assert.equal(resultado[0]?.nome, "Campinas");
  assert.equal(resultado[0]?.uf, "SP");
});

test("busca ignora acento e aceita a sigla do estado", () => {
  const resultado = buscarMunicipios(itens, "niteroi rj");
  assert.equal(resultado[0]?.nome, "Niterói");
});

test("termo curto não devolve lista", () => {
  assert.deepEqual(buscarMunicipios(itens, "c"), []);
});

test("estado pelo nome ou pela sigla vem na busca", () => {
  const comEstado = [
    { id: "uf-SP", nome: "São Paulo", uf: "SP", uf_nome: "Estado", populacao: 46000000, tipo: "estado" as const },
    { id: "3550308", nome: "São Paulo", uf: "SP", uf_nome: "São Paulo", populacao: 12000000, tipo: "municipio" as const },
  ];
  assert.equal(buscarMunicipios(comEstado, "são paulo")[0]?.tipo, "estado");
  assert.equal(buscarMunicipios(comEstado, "sp")[0]?.nome, "São Paulo");
});

test("plural e variação da taxa", () => {
  assert.equal(quantidade(1, "óbito", "óbitos"), "1 óbito");
  assert.equal(quantidade(2, "óbito", "óbitos"), "2 óbitos");
  assert.equal(fraseVariacao(12.2, 12.5, 2024), "A taxa caiu 2,4% em relação a 2024.");
});
