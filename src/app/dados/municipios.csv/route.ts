import { municipios } from "@/lib/dados";
import { doencas } from "@/lib/doencas";

export const dynamic = "force-static";

function campo(valor: string | number | null): string {
  if (valor === null) return "";
  const texto = String(valor);
  if (/[",\n]/.test(texto)) return `"${texto.replaceAll('"', '""')}"`;
  return texto;
}

export function GET() {
  const mesHiv = doencas.sinan_hiv_aids_metadados.mes_final_2024;
  const cabecalho = [
    "id",
    "nome",
    "uf",
    "populacao_2025",
    "nascidos_2025",
    "obitos_infantis_2025",
    "mortalidade_infantil_2025",
    "obitos_neonatais_2025",
    "obitos_pos_neonatais_2025",
    "mortalidade_neonatal_2025",
    "obitos_menores5_2025",
    "mortalidade_menores5_2025",
    "baixo_peso_2025",
    "baixo_peso_pct_2025",
    "prematuros_2025",
    "prematuros_pct_2025",
    "prenatal_7mais_2025",
    "prenatal_7mais_pct_2025",
    "cesareas_2025",
    "cesareas_pct_2025",
    "dengue_provaveis_2024",
    "dengue_provaveis_2025",
    "dengue_confirmados_2025",
    "dengue_obitos_2025",
    "dengue_sinais_alarme_ou_grave_2025",
    "chikungunya_provaveis_2024",
    "chikungunya_provaveis_2025",
    "chikungunya_confirmados_2025",
    "chikungunya_obitos_2025",
    "zika_provaveis_2024",
    "zika_provaveis_2025",
    "zika_confirmados_2025",
    "zika_obitos_2025",
    ...doencas.sinan_doencas.flatMap((doenca) => {
      const ano2025 = doenca.mes_final_2025 ? `2025_mes_1_a_${doenca.mes_final_2025}` : "2025";
      const obitos = doenca.obito_qualquer_causa ? "obitos_qualquer_causa" : "obitos";
      return [
        `${doenca.id}_notificacoes_2024`,
        ...(doenca.mes_final_2025 ? [`${doenca.id}_notificacoes_2024_mes_1_a_${doenca.mes_final_2025}`] : []),
        `${doenca.id}_notificacoes_${ano2025}`,
        `${doenca.id}_confirmados_2024`,
        `${doenca.id}_confirmados_${ano2025}`,
        `${doenca.id}_${obitos}_2024`,
        `${doenca.id}_${obitos}_${ano2025}`,
      ];
    }),
    "hiv_casos_diagnosticados_2023",
    `hiv_casos_diagnosticados_2023_mes_1_a_${mesHiv}`,
    `hiv_casos_diagnosticados_2024_mes_1_a_${mesHiv}`,
    "aids_casos_diagnosticados_sinan_2023",
    `aids_casos_diagnosticados_sinan_2023_mes_1_a_${mesHiv}`,
    `aids_casos_diagnosticados_sinan_2024_mes_1_a_${mesHiv}`,
    "leitos_sus",
    "leitos_sus_por_mil_habitantes",
    "cobertura_aps",
    "gasto_prefeitura_2025",
    "gasto_prefeitura_por_habitante_2025",
  ];
  const linhas = municipios.map((municipio) => {
    const arboviroses = doencas.municipios[municipio.id];
    return [
      municipio.id,
      municipio.nome,
      municipio.uf,
      municipio.populacao,
      municipio.nascidos_2025,
      municipio.obitos_infantis_2025,
      municipio.nascidos_2025 >= 300 ? municipio.tmi_2025 : null,
      municipio.obitos_neonatais_2025,
      municipio.obitos_pos_neonatais_2025,
      municipio.nascidos_2025 >= 300 ? municipio.tmn_2025 : null,
      municipio.obitos_menores5_2025,
      municipio.nascidos_2025 >= 300 ? municipio.tm5_2025 : null,
      municipio.baixo_peso_2025,
      municipio.nascidos_2025 >= 300 ? municipio.baixo_peso_pct_2025 : null,
      municipio.prematuros_2025,
      municipio.nascidos_2025 >= 300 ? municipio.prematuros_pct_2025 : null,
      municipio.prenatal_7mais_2025,
      municipio.nascidos_2025 >= 300 ? municipio.prenatal_7mais_pct_2025 : null,
      municipio.cesareas_2025,
      municipio.nascidos_2025 >= 300 ? municipio.cesareas_pct_2025 : null,
      arboviroses.dengue_provaveis_2024,
      arboviroses.dengue_provaveis_2025,
      arboviroses.dengue_confirmados_2025,
      arboviroses.dengue_obitos_2025,
      arboviroses.dengue_alarme_ou_grave_2025,
      arboviroses.chikungunya_provaveis_2024,
      arboviroses.chikungunya_provaveis_2025,
      arboviroses.chikungunya_confirmados_2025,
      arboviroses.chikungunya_obitos_2025,
      arboviroses.zika_provaveis_2024,
      arboviroses.zika_provaveis_2025,
      arboviroses.zika_confirmados_2025,
      arboviroses.zika_obitos_2025,
      ...doencas.sinan_doencas.flatMap((doenca) => {
        const indicadores = arboviroses.sinan[doenca.id];
        return [
          indicadores.notificacoes_2024,
          ...(doenca.mes_final_2025 ? [indicadores.notificacoes_2024_periodo ?? null] : []),
          indicadores.notificacoes_2025,
          indicadores.confirmados_2024,
          indicadores.confirmados_2025,
          indicadores.obitos_2024,
          indicadores.obitos_2025,
        ];
      }),
      arboviroses.sinan_hiv_aids.hiv_2023,
      arboviroses.sinan_hiv_aids.hiv_2023_periodo,
      arboviroses.sinan_hiv_aids.hiv_2024_periodo,
      arboviroses.sinan_hiv_aids.aids_2023,
      arboviroses.sinan_hiv_aids.aids_2023_periodo,
      arboviroses.sinan_hiv_aids.aids_2024_periodo,
      municipio.leitos_sus,
      municipio.leitos_sus_por_mil,
      municipio.aps_cobertura,
      municipio.gasto_2025,
      municipio.gasto_por_habitante_2025,
    ]
      .map(campo)
      .join(",")
  });
  const csv = `\uFEFF${cabecalho.join(",")}\n${linhas.join("\n")}\n`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="municipios-saude-2025.csv"',
    },
  });
}
