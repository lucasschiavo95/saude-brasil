import assert from "node:assert/strict";
import test from "node:test";
import { mesPorExtenso, taxaEmPalavras } from "../src/lib/formato";
import { despesaLiquidada } from "../src/lib/gasto";
import { estadosNaOrdem, formatar, lerSelecao, type EstadoExplorar } from "../src/lib/indicadores";

const estado = (sigla: string, nome: string, regiao: EstadoExplorar["regiao"], infantil: (number | null)[]): EstadoExplorar => ({
  sigla,
  nome,
  regiao,
  valores: { infantil },
});
const estados = [
  estado("SP", "São Paulo", "Sudeste", [10.9, 11.2]),
  estado("RR", "Roraima", "Norte", [21, 9]),
  estado("AC", "Acre", "Norte", [null, 17.8]),
];
const siglas = (consulta: string) => estadosNaOrdem(estados, lerSelecao(consulta)).map((item) => item.sigla);

test("a ordem segue o valor e o estado sem dado fica no fim nas duas direções", () => {
  assert.deepEqual(siglas(""), ["RR", "SP", "AC"]);
  assert.deepEqual(siglas("ordem=menor"), ["SP", "RR", "AC"]);
  assert.deepEqual(siglas("ordem=nome"), ["AC", "RR", "SP"]);
});

test("ano e região do endereço mudam a lista", () => {
  assert.deepEqual(siglas("ano=2024"), ["AC", "SP", "RR"]);
  assert.deepEqual(siglas("regiao=Norte&ano=2024"), ["AC", "RR"]);
});

test("escolha desconhecida no endereço cai no padrão", () => {
  const selecao = lerSelecao("indicador=nada&ano=1999&regiao=Lua&ordem=x");
  assert.equal(selecao.indicador.id, "infantil");
  assert.equal(selecao.ano, 0);
  assert.equal(selecao.regiao, null);
  assert.equal(selecao.ordem, "maior");
});

test("número sem dado vira travessão", () => {
  assert.equal(formatar(null, "percentual"), "—");
  assert.equal(formatar(99.66, "percentual"), "99,7%");
  assert.equal(formatar(1.7, "decimal2"), "1,70");
});

test("o mês dos leitos e o da atenção primária saem por extenso", () => {
  assert.equal(mesPorExtenso("202607"), "julho de 2026");
  assert.equal(mesPorExtenso("10/2026"), "outubro de 2026");
  assert.equal(mesPorExtenso("sem data"), "sem data");
});

test("a taxa vira uma frase do dia a dia, com o ano do número", () => {
  assert.equal(taxaEmPalavras(11.5, "1 ano", 2025), "Em 2025, cerca de 12 óbitos de menores de 1 ano foram registrados para cada mil nascidos vivos.");
  assert.equal(taxaEmPalavras(1.2, "5 anos", 2026), "Em 2026, cerca de 1 óbito de menores de 5 anos foi registrado para cada mil nascidos vivos.");
  assert.equal(taxaEmPalavras(0.3, "1 ano", 2025), null);
  assert.equal(taxaEmPalavras(null, "1 ano", 2025), null);
});

test("a despesa liquidada tem a mesma explicação em todas as páginas", () => {
  assert.equal(despesaLiquidada("a prefeitura"), "É a despesa liquidada: o que a prefeitura conferiu e reconheceu que deve pagar, mesmo que o pagamento venha depois.");
  assert.equal(despesaLiquidada("cada governo", 2025), "É a despesa liquidada de 2025: o que cada governo conferiu e reconheceu que deve pagar, mesmo que o pagamento venha depois.");
});
