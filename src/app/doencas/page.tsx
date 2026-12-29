import { Link } from "@/components/link";
import { Fonte } from "@/components/fonte";
import { QuadroDoencas } from "@/components/quadro-doencas";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { TabelaOrdenavel } from "@/components/tabela-ordenavel";
import { painel } from "@/lib/dados";
import { doencas, doencasDoEstado } from "@/lib/doencas";
import { UF_COM_ESUS } from "@/lib/avisos";
import { porCemMil } from "@/lib/formato";
import { metadados } from "@/lib/metadados";

export const metadata = metadados("Doenças e causas de morte", "Dengue, chikungunya, zika, tuberculose, sífilis, HIV e outras doenças notificadas, e as principais causas de morte no Brasil e nos estados.");

export default function DoencasPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-heading text-4xl tracking-tight">Doenças</h1>
        <div className="mt-3">
          <SeloPreliminar />
        </div>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Dengue, chikungunya, zika, tuberculose, sífilis, HIV e outras doenças notificadas, e as causas de morte registradas.
          No Espírito Santo, o número de dengue, chikungunya e zika é parcial.
        </p>
        <details className="mt-3 max-w-2xl text-sm text-muted-foreground">
          <summary className="w-fit cursor-pointer py-2 font-medium text-foreground underline underline-offset-2">
            Fontes, datas e limites
          </summary>
          <div className="mt-2 flex flex-col gap-2">
            <p>
              As bases de dengue foram atualizadas em {doencas.atualizacao_dengue}; as de chikungunya, em{" "}
              {doencas.atualizacao_chikungunya}; e as de zika, em {doencas.atualizacao_zika}. Os demais arquivos do Sinan foram
              coletados em {doencas.sinan_extracao}.
            </p>
            <p>
              No Espírito Santo, desde 2020, dengue, chikungunya e zika também são registradas no e-SUS Vigilância em Saúde. Os arquivos do
              Sinan usados aqui não incluem esses registros.
            </p>
            <Fonte itens={["dengue", "chikungunya", "zika", "sinan", "sim", "populacao"]} />
          </div>
        </details>
      </div>

      <QuadroDoencas lugar={doencas.brasil} nome="Brasil" populacao={painel.brasil.populacao} titulo="Brasil, 2025" aberto />

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">Estados: dengue, chikungunya e zika em 2025</h2>
        <p className="text-sm text-muted-foreground">
          Casos prováveis em 2025. Toque no título de uma coluna para ordenar. * O número do Espírito Santo é parcial, porque
          o estado também registra casos no e-SUS. A tabela descreve os registros do ano e não
          prova, sozinha, falha do serviço.
        </p>
        <TabelaOrdenavel
          primeira="Estado"
          legenda="Dengue, chikungunya e zika nos 27 estados em 2025"
          ordenarPor="dengue-taxa"
          colunas={[
            { id: "dengue-taxa", nome: "Dengue por 100 mil", formato: "decimal1" },
            { id: "dengue", nome: "Dengue, casos", formato: "inteiro" },
            { id: "chik-taxa", nome: "Chikungunya por 100 mil", formato: "decimal1" },
            { id: "chik", nome: "Chikungunya, casos", formato: "inteiro" },
            { id: "zika-taxa", nome: "Zika por 100 mil", formato: "decimal1" },
            { id: "zika", nome: "Zika, casos", formato: "inteiro" },
          ]}
          linhas={painel.estados.map((estado) => {
            const lugar = doencasDoEstado(estado.sigla);
            return {
              chave: estado.sigla,
              nome: `${estado.nome}${estado.sigla === UF_COM_ESUS ? "*" : ""}`,
              href: `/uf/${estado.sigla.toLowerCase()}`,
              valores: [
                lugar?.dengue_provaveis_2025,
                lugar?.chikungunya_provaveis_2025,
                lugar?.zika_provaveis_2025,
              ].flatMap((casos) => (casos === undefined ? [null, null] : [porCemMil(casos, estado.populacao), casos])),
            };
          })}
        />
        <Link href="/estados?indicador=dengue" className="text-sm font-medium text-primary underline underline-offset-2">
          Ver a dengue em gráfico, com 2024 e por região
        </Link>
        <Fonte itens={["dengue", "chikungunya", "zika", "populacao"]} />
      </section>
    </div>
  );
}
