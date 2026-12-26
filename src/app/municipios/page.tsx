import { Suspense } from "react";
import { Fonte } from "@/components/fonte";
import { ListaMunicipios } from "@/components/lista-municipios";
import { municipios, painel } from "@/lib/dados";

export default function MunicipiosPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-4xl tracking-tight">Municípios</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          {painel.brasil.municipios.toLocaleString("pt-BR")} municípios. A taxa de mortalidade infantil só entra no ranking
          quando houve pelo menos 300 nascidos vivos em 2025, porque em cidade pequena um único óbito muda muito o número.
          A lista mostra os óbitos e os nascimentos de cada cidade.
        </p>
        <p className="mt-2">
          <a href="/dados/municipios.csv" className="text-sm font-medium text-primary underline underline-offset-2">
            Baixar a tabela dos municípios
          </a>
        </p>
        <div className="mt-2">
          <Fonte itens={["sim", "sinasc", "leitos", "aps", "gasto", "populacao"]} />
        </div>
      </div>
      <Suspense fallback={<p className="text-muted-foreground">Carregando a lista.</p>}>
        <ListaMunicipios
          municipios={municipios.map((municipio) => ({
            id: municipio.id,
            nome: municipio.nome,
            uf: municipio.uf,
            populacao: municipio.populacao,
            nascidos_2025: municipio.nascidos_2025,
            obitos_infantis_2025: municipio.obitos_infantis_2025,
            obitos_neonatais_2025: municipio.obitos_neonatais_2025,
            tmi_2025: municipio.tmi_2025,
            tmn_2025: municipio.tmn_2025,
            leitos_sus_por_mil: municipio.leitos_sus_por_mil,
            aps_cobertura: municipio.aps_cobertura,
            gasto_por_habitante_2025: municipio.gasto_por_habitante_2025,
          }))}
        />
      </Suspense>
    </div>
  );
}
