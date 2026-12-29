import { painel } from "@/lib/dados";
import { doencas, type LugarDoencas } from "@/lib/doencas";
import { competenciaLeitos, porCemMil } from "@/lib/formato";
import type { EstadoExplorar } from "@/lib/indicadores";
import { internacoes, type LugarInternacoes } from "@/lib/internacoes";
import { regiaoDaUf } from "@/lib/regioes";
import type { Brasil, Estado } from "@/lib/tipos";

function valores(
  lugar: Estado | Brasil,
  gasto: number | null,
  doenca: LugarDoencas | undefined,
  internacao: LugarInternacoes | undefined,
): EstadoExplorar["valores"] {
  const taxa = (casos: number | undefined) => (casos === undefined ? null : porCemMil(casos, lugar.populacao));
  const internados = (casos: number | undefined) => {
    const valor = taxa(casos);
    return valor === null ? null : valor / 10;
  };
  return {
    infantil: [lugar.tmi_2025, lugar.tmi_2024],
    neonatal: [lugar.tmn_2025],
    menores5: [lugar.tm5_2025],
    leitos: [lugar.leitos_sus_por_mil],
    aps: [lugar.aps_cobertura],
    dengue: [taxa(doenca?.dengue_provaveis_2025), taxa(doenca?.dengue_provaveis_2024)],
    chikungunya: [taxa(doenca?.chikungunya_provaveis_2025), taxa(doenca?.chikungunya_provaveis_2024)],
    internacoes: [internados(internacao?.internacoes_2025), internados(internacao?.internacoes_2024)],
    gasto: [gasto],
  };
}

const { brasil } = painel;

export const dadosParaExplorar = {
  estados: painel.estados.map((estado): EstadoExplorar => ({
    sigla: estado.sigla,
    nome: estado.nome,
    regiao: regiaoDaUf(estado.sigla),
    valores: valores(
      estado,
      estado.gasto_estado_por_habitante_2025,
      doencas.estados[estado.sigla],
      internacoes.estados[estado.sigla],
    ),
  })),
  brasil: valores(
    brasil,
    brasil.gasto_estados_2025 === null ? null : brasil.gasto_estados_2025 / brasil.populacao,
    doencas.brasil,
    internacoes.brasil,
  ),
  /** Data de referência do que não é contado por ano. */
  referencias: {
    leitos: competenciaLeitos(brasil.leitos_competencia),
    aps: brasil.aps_competencia,
  } as Record<string, string>,
};
