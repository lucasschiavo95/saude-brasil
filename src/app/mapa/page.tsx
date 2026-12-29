import { Fonte } from "@/components/fonte";
import { MapaEstados } from "@/components/mapa-estados";
import { SeloPreliminar } from "@/components/selo-preliminar";
import { painel } from "@/lib/dados";
import { dadosParaExplorar } from "@/lib/explorar";
import { caminhosDosEstados } from "@/lib/malha";
import { metadados } from "@/lib/metadados";

export const metadata = metadados("Mapa dos estados", "Os 27 estados no mapa, pela mortalidade infantil de 2025 e outros indicadores.");

export default function MapaPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-4xl tracking-tight">Mapa dos estados</h1>
        <div className="mt-3">
          <SeloPreliminar />
        </div>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Cada estado aparece com a mortalidade infantil, a mortalidade neonatal, os leitos do SUS ou a atenção primária.
          O clique abre a página do estado, onde está o mapa dos municípios. O Distrito Federal é pequeno no mapa; a lista mostra o número dele.
        </p>
        <div className="mt-2">
          <Fonte itens={["sim", "sinasc", "leitos", "aps", "malha"]} />
        </div>
      </div>
      <MapaEstados
        referencias={dadosParaExplorar.referencias}
        caminhos={caminhosDosEstados()}
        estados={painel.estados.map((estado) => ({
          codigo: estado.codigo,
          sigla: estado.sigla,
          nome: estado.nome,
          tmi_2025: estado.tmi_2025,
          tmn_2025: estado.tmn_2025,
          aps_cobertura: estado.aps_cobertura,
          leitos_sus_por_mil: estado.leitos_sus_por_mil,
        }))}
      />
    </div>
  );
}
