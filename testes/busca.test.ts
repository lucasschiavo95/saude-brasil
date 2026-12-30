import assert from "node:assert/strict";
import test from "node:test";
import { buscarMunicipios, expandirIndice, procurar } from "../src/lib/busca";
import { fraseVariacao, margemDaTaxa, pesoInformado, quantidade } from "../src/lib/formato";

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

test("margem da taxa e peso informado", () => {
  assert.equal(
    margemDaTaxa(133, 11662),
    "A margem aproximada de 95% vai de 9,5 a 13,5 por mil nascidos vivos.",
  );
  assert.equal(
    margemDaTaxa(0, 300),
    "A margem aproximada de 95% vai de 0,0 a 12,2 por mil nascidos vivos.",
  );
  assert.equal(margemDaTaxa(1, 0), null);
  assert.equal(pesoInformado(230, 230), "Peso informado em 100,0% dos nascimentos: 230 de 230.");
});

test("índice enxuto vira a lista da busca, com o nome do estado e o endereço", () => {
  const lista = expandirIndice({
    estados: [["SP", "São Paulo", 46081801]],
    municipios: [["3509502", "Campinas", "SP", 1200000]],
  });
  assert.equal(lista[0]?.href, "/uf/sp");
  const [campinas] = buscarMunicipios(lista, "campinas sp");
  assert.equal(campinas?.uf_nome, "São Paulo");
  assert.equal(campinas?.href, "/municipio/3509502");
});

test("busca aceita pontuação, apóstrofo e o jeito comum de escrever a cidade", () => {
  const lugares = [
    ...itens,
    { id: "2110203", nome: "Olho d'Água das Cunhãs", uf: "MA", uf_nome: "Maranhão", populacao: 19000 },
    { id: "3530706", nome: "Mogi Guaçu", uf: "SP", uf_nome: "São Paulo", populacao: 153000 },
    { id: "4318002", nome: "São Borja", uf: "RS", uf_nome: "Rio Grande do Sul", populacao: 60000 },
  ];
  for (const termo of ["Campinas - SP", "campinas/sp", "Campinas (SP)", "campinas, são paulo"]) {
    assert.deepEqual(buscarMunicipios(lugares, termo).map((item) => item.id), ["3509502"], termo);
  }
  for (const termo of ["olho dagua", "olho d agua", "olho d’água"]) {
    assert.equal(buscarMunicipios(lugares, termo)[0]?.id, "2110203", termo);
  }
  assert.equal(buscarMunicipios(lugares, "mogi sp")[0]?.id, "3530706");
  assert.equal(buscarMunicipios(lugares, "mogi-guaçu")[0]?.id, "3530706");
  assert.equal(buscarMunicipios(lugares, "rj")[0]?.nome, "Niterói");
});

test("a cidade aparece também com a grafia que não é a oficial", () => {
  const lugares = [
    { id: "3303807", nome: "Paraty", uf: "RJ", uf_nome: "Rio de Janeiro", populacao: 47000 },
    { id: "2923704", nome: "Paratinga", uf: "BA", uf_nome: "Bahia", populacao: 30000 },
    { id: "3550001", nome: "São Luiz do Paraitinga", uf: "SP", uf_nome: "São Paulo", populacao: 10000 },
  ];
  for (const termo of ["parati", "Paraty", "parati rj"]) assert.equal(buscarMunicipios(lugares, termo)[0]?.id, "3303807", termo);
  assert.equal(buscarMunicipios(lugares, "sao luis do paraitinga")[0]?.id, "3550001");
});

test("nome completo com o estado traz a própria cidade em primeiro", () => {
  const lugares = [
    { id: "2914802", nome: "Itabuna", uf: "BA", uf_nome: "Bahia", populacao: 190000 },
    { id: "2932507", nome: "Una", uf: "BA", uf_nome: "Bahia", populacao: 18000 },
  ];
  for (const termo of ["una ba", "Una (BA)", "una bahia"]) assert.equal(buscarMunicipios(lugares, termo)[0]?.id, "2932507", termo);
});

test("erro de digitação sugere nomes parecidos, e texto sem sentido não", () => {
  assert.deepEqual(procurar(itens, "niteori"), { lugares: [itens[3]], parecidos: true });
  assert.deepEqual(procurar(itens, "canpinas").lugares, [itens[2]]);
  assert.equal(procurar(itens, "niteroi").parecidos, false);
  assert.deepEqual(procurar(itens, "xyzabc").lugares, []);
});

test("a busca acha o lugar mesmo sem o de, o do ou o dos", () => {
  const lugares = [
    { id: "3304557", nome: "Rio de Janeiro", uf: "RJ", uf_nome: "Rio de Janeiro", populacao: 6700000 },
    { id: "3549904", nome: "São José dos Campos", uf: "SP", uf_nome: "São Paulo", populacao: 720000 },
    { id: "3543907", nome: "Rio Claro", uf: "SP", uf_nome: "São Paulo", populacao: 200000 },
  ];
  for (const termo of ["rio janeiro", "Rio do Janeiro"]) {
    assert.deepEqual(buscarMunicipios(lugares, termo).map((item) => item.id), ["3304557"], termo);
  }
  assert.deepEqual(buscarMunicipios(lugares, "sao jose campos").map((item) => item.id), ["3549904"]);
  assert.deepEqual(buscarMunicipios(lugares, "da"), []);
});
