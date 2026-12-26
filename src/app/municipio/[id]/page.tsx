import Link from "next/link";
import { notFound } from "next/navigation";
import { Indicador } from "@/components/indicador";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { estadoPorSigla, municipioPorId, municipios, painel } from "@/lib/dados";
import { competenciaLeitos, decimal, inteiro, reais, variacao } from "@/lib/formato";

export function generateStaticParams() {
  return municipios.map((municipio) => ({ id: municipio.id }));
}

export default async function MunicipioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const municipio = municipioPorId(id);
  if (!municipio) notFound();
  const estado = estadoPorSigla(municipio.uf);
  const mudanca = variacao(municipio.tmi_2025, municipio.tmi_2024);
  const poucos = municipio.nascidos_2025 < 300;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="text-sm text-muted-foreground">
          <Link href={`/uf/${municipio.uf.toLowerCase()}`} className="hover:underline">
            {municipio.uf_nome}
          </Link>
        </p>
        <h1 className="font-heading mt-2 text-4xl tracking-tight">{municipio.nome}</h1>
        <p className="mt-2 text-muted-foreground">
          {inteiro(municipio.populacao)} habitantes em 2025.
          {estado ? ` No estado, a mortalidade infantil registrada foi ${decimal(estado.tmi_2025, 1)} por mil.` : ""}
        </p>
      </div>

      {poucos && (
        <p className="rounded-xl bg-accent px-4 py-3 text-sm">
          Em 2025 houve {inteiro(municipio.nascidos_2025)} nascidos vivos. Com poucos nascimentos, a taxa oscila muito de um ano para outro. Os óbitos e os nascimentos abaixo são a leitura mais estável.
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Indicador
          titulo="Mortalidade infantil em 2025"
          valor={municipio.nascidos_2025 ? `${decimal(municipio.tmi_2025, 1)} por mil` : "—"}
          detalhe={`${inteiro(municipio.obitos_infantis_2025)} óbitos de menores de 1 ano e ${inteiro(municipio.nascidos_2025)} nascidos vivos. ${mudanca ? `${mudanca} ante 2024.` : ""}`}
        />
        <Indicador
          titulo="Menores de 5 anos"
          valor={municipio.nascidos_2025 ? `${decimal(municipio.tm5_2025, 1)} por mil` : "—"}
          detalhe={`${inteiro(municipio.obitos_menores5_2025)} óbitos de crianças de 0 a 4 anos.`}
        />
        <Indicador
          titulo="Leitos do SUS"
          valor={decimal(municipio.leitos_sus_por_mil, 2)}
          detalhe={`${inteiro(municipio.leitos_sus)} leitos SUS e ${inteiro(municipio.leitos_existentes)} leitos no total, em ${competenciaLeitos(painel.brasil.leitos_competencia)}.`}
        />
        <Indicador
          titulo="Atenção primária"
          valor={municipio.aps_cobertura === null ? "—" : `${decimal(municipio.aps_cobertura, 1)}%`}
          detalhe={
            municipio.aps_esf === null
              ? "Sem dado de cobertura nesta competência."
              : `${inteiro(municipio.aps_esf)} equipes de Saúde da Família. Cobertura potencial em ${painel.brasil.aps_competencia}.`
          }
        />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Gasto da prefeitura com saúde</CardTitle>
          <CardDescription>
            Despesa liquidada da função Saúde na declaração anual. Não inclui o gasto do governo do estado nem o da União no município.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">2025</p>
            <p className="font-heading text-2xl">{reais(municipio.gasto_2025)}</p>
            <p className="text-sm text-muted-foreground">
              {municipio.gasto_por_habitante_2025 === null ? "Sem declaração ou sem população" : `${reais(municipio.gasto_por_habitante_2025)} por habitante`}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">2024</p>
            <p className="font-heading text-2xl">{reais(municipio.gasto_2024)}</p>
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
        <p>
          2024: {inteiro(municipio.obitos_infantis_2024)} óbitos infantis, {inteiro(municipio.nascidos_2024)} nascidos vivos, taxa de {decimal(municipio.tmi_2024, 1)} por mil.
        </p>
        <p>
          Brasil em 2025: {decimal(painel.brasil.tmi_2025, 1)} óbitos infantis por mil nascidos vivos.
        </p>
      </section>
    </div>
  );
}
