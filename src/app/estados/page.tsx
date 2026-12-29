import { ExplorarEstados } from "@/components/explorar-estados";
import { Fonte } from "@/components/fonte";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { TabelaOrdenavel } from "@/components/tabela-ordenavel";
import { painel } from "@/lib/dados";
import { dadosParaExplorar } from "@/lib/explorar";
import { resumoRegioes } from "@/lib/regioes";
import { metadados } from "@/lib/metadados";

export const metadata = metadados("Os 27 estados em gráfico e tabela", "Compare os estados por mortalidade infantil, dengue, internações, leitos do SUS, atenção primária e gasto, por ano e região.");

export default function EstadosPage() {
  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="font-heading text-4xl tracking-tight">Os 27 estados</h1>
        <div className="mt-3">
          <SeloPreliminar />
        </div>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Escolha um indicador e veja os estados em ordem. Toque no nome para abrir a página do estado.
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="sr-only">Gráfico dos estados</h2>
        <ExplorarEstados {...dadosParaExplorar} limite={27} />
        <Fonte itens={["sim", "sinasc", "leitos", "aps", "dengue", "chikungunya", "sih", "gasto", "populacao"]} />
      </section>

      <section id="tabela" className="flex scroll-mt-36 flex-col gap-3">
        <div>
          <h2 className="font-heading text-2xl">Todos os números em tabela</h2>
          <p className="text-sm text-muted-foreground">
            Toque no título de uma coluna para ordenar. As taxas de mortalidade são por mil nascidos vivos; a neonatal conta os primeiros 28 dias de vida. Baixo peso é menos de 2,5 kg e usa os
            nascimentos com peso informado. Leitos de {dadosParaExplorar.referencias.leitos} e atenção primária de{" "}
            {dadosParaExplorar.referencias.aps}, que mostra quantas pessoas as equipes podem atender; as outras colunas são de 2025.
          </p>
        </div>
        <TabelaOrdenavel
          primeira="Estado"
          legenda="Indicadores dos 27 estados"
          ordenarPor="tmi"
          colunas={[
            { id: "tmi", nome: "Mortalidade infantil", formato: "decimal1" },
            { id: "tmn", nome: "Neonatal", formato: "decimal1" },
            { id: "tm5", nome: "Menores de 5 anos", formato: "decimal1" },
            { id: "peso", nome: "Baixo peso", formato: "percentual" },
            { id: "leitos", nome: "Leitos do SUS por mil habitantes", formato: "decimal2" },
            { id: "aps", nome: "Atenção primária", formato: "percentual" },
            { id: "gasto", nome: "Gasto do estado", formato: "reais" },
            { id: "populacao", nome: "População", formato: "inteiro" },
          ]}
          linhas={painel.estados.map((estado) => ({
            chave: estado.sigla,
            nome: estado.nome,
            href: `/uf/${estado.sigla.toLowerCase()}`,
            valores: [
              estado.tmi_2025,
              estado.tmn_2025,
              estado.tm5_2025,
              estado.baixo_peso_pct_2025,
              estado.leitos_sus_por_mil,
              estado.aps_cobertura,
              estado.gasto_estado_2025,
              estado.populacao,
            ],
          }))}
        />
      </section>

      <section id="regioes" className="flex scroll-mt-36 flex-col gap-3">
        <div>
          <h2 className="font-heading text-2xl">As cinco regiões em 2025</h2>
          <p className="text-sm text-muted-foreground">
            A taxa de cada região soma os óbitos e os nascimentos dos estados. Não é a média das taxas estaduais.
          </p>
        </div>
        <TabelaOrdenavel
          primeira="Região"
          legenda="Indicadores das cinco regiões"
          ordenarPor="tmi"
          colunas={[
            { id: "tmi", nome: "Mortalidade infantil", formato: "decimal1" },
            { id: "tmn", nome: "Neonatal", formato: "decimal1" },
            { id: "peso", nome: "Baixo peso", formato: "percentual" },
            { id: "cesareas", nome: "Cesáreas", formato: "percentual" },
            { id: "nascidos", nome: "Nascidos vivos", formato: "inteiro" },
          ]}
          linhas={resumoRegioes(painel.estados).map((regiao) => ({
            chave: regiao.nome,
            nome: regiao.nome,
            valores: [
              regiao.tmi_2025,
              regiao.tmn_2025,
              regiao.baixo_peso_pct_2025,
              regiao.cesareas_pct_2025,
              regiao.nascidos_2025,
            ],
          }))}
        />
        <Fonte itens={["sim", "sinasc"]} />
      </section>
    </div>
  );
}
