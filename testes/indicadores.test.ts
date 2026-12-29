import assert from "node:assert/strict";
import test from "node:test";
import { mesPorExtenso } from "../src/lib/formato";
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
