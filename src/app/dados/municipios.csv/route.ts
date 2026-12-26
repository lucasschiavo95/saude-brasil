import { municipios } from "@/lib/dados";

function campo(valor: string | number | null): string {
  if (valor === null) return "";
  const texto = String(valor);
  if (/[",\n]/.test(texto)) return `"${texto.replaceAll('"', '""')}"`;
  return texto;
}

export function GET() {
  const cabecalho = [
    "id",
    "nome",
    "uf",
    "populacao_2025",
    "nascidos_2025",
    "obitos_infantis_2025",
    "mortalidade_infantil_2025",
    "obitos_menores5_2025",
    "mortalidade_menores5_2025",
    "leitos_sus",
    "leitos_sus_por_mil_habitantes",
    "cobertura_aps",
    "gasto_prefeitura_2025",
    "gasto_prefeitura_por_habitante_2025",
  ];
  const linhas = municipios.map((municipio) =>
    [
      municipio.id,
      municipio.nome,
      municipio.uf,
      municipio.populacao,
      municipio.nascidos_2025,
      municipio.obitos_infantis_2025,
      municipio.nascidos_2025 >= 300 ? municipio.tmi_2025 : null,
      municipio.obitos_menores5_2025,
      municipio.nascidos_2025 >= 300 ? municipio.tm5_2025 : null,
      municipio.leitos_sus,
      municipio.leitos_sus_por_mil,
      municipio.aps_cobertura,
      municipio.gasto_2025,
      municipio.gasto_por_habitante_2025,
    ]
      .map(campo)
      .join(","),
  );
  const csv = `\uFEFF${cabecalho.join(",")}\n${linhas.join("\n")}\n`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="municipios-saude-2025.csv"',
    },
  });
}
