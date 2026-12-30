import assert from "node:assert/strict";
import test from "node:test";
import { avisoArboviroses, avisoCausas, avisoMunicipioNovo } from "../src/lib/avisos";
import { csv, csvComFonte, nomeDeArquivo } from "../src/lib/exportar";
import { comRecente, lerRecentes } from "../src/lib/recentes";

const lugar = (id: string) => ({ id, nome: id, uf: "SP", uf_nome: "São Paulo", populacao: 1, href: `/municipio/${id}` });

test("a tabela baixada abre no Excel em português, protege ponto e vírgula e aspas e arredonda em duas casas", () => {
  assert.equal(csv(["lugar", "valor"], [['Feira; "BA"', 1.5], ["Acre, Norte", 9272.8183]]), '\uFEFFlugar;valor\n"Feira; ""BA""";1,5\nAcre, Norte;9272,82\n');
  assert.equal(csv(["a", "b"], [[null, 0]]), "\uFEFFa;b\n;0\n");
  assert.equal(nomeDeArquivo("Dengue, Centro-Oeste, 2025"), "dengue-centro-oeste-2025");
});

test("as pesquisas recentes não repetem lugar e param em cinco", () => {
  const ids = ["1111111", "2222222", "3333333", "4444444", "5555555", "6666666", "2222222"];
  const lista = ids.reduce((atual, id) => comRecente(atual, lugar(id)), [] as ReturnType<typeof lugar>[]);
  assert.deepEqual(lista.map((item) => item.id), ["2222222", "6666666", "5555555", "4444444", "3333333"]);
});

test("histórico estragado ou com endereço de fora é ignorado", () => {
  assert.deepEqual(lerRecentes("{quebrado"), []);
  assert.deepEqual(lerRecentes(null), []);
  assert.deepEqual(lerRecentes(JSON.stringify([null, { ...lugar("1111111"), href: "https://exemplo.com" }])), []);
  assert.equal(lerRecentes(JSON.stringify([lugar("1111111")])).length, 1);
});

test("o aviso só aparece onde muda a leitura", () => {
  assert.match(avisoArboviroses("ES") ?? "", /parcial/);
  assert.equal(avisoArboviroses("SP"), null);
  assert.equal(avisoArboviroses(undefined), null);
  assert.match(avisoCausas(20, 100) ?? "", /^20,0%/);
  assert.equal(avisoCausas(5, 100), null);
  assert.equal(avisoCausas(20, 40), null);
  assert.match(avisoMunicipioNovo("5101837") ?? "", /instalado em janeiro de 2025/);
  assert.equal(avisoMunicipioNovo("5106240"), null);
});

test("a tabela baixada leva a fonte e a ressalva em cada linha", () => {
  const texto = csvComFonte({ titulo: "t", cabecalho: ["lugar"], linhas: [["Acre"], ["Pará"]], fonte: "SIM", observacao: "Pode mudar, sim." });
  assert.equal(texto, '\uFEFFlugar;fonte;observacao\nAcre;SIM;Pode mudar, sim.\nPará;SIM;Pode mudar, sim.\n');
});
