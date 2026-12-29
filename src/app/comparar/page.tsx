import { Suspense } from "react";
import { CompararLugares } from "@/components/comparar-lugares";
import { Fonte } from "@/components/fonte";
import { linhaBrasil, linhaEstado, linhaMunicipio } from "@/lib/comparacao";
import { municipios, painel } from "@/lib/dados";
import { metadados } from "@/lib/metadados";

export const metadata = metadados("Comparar lugares", "Coloque lado a lado duas cidades, dois estados ou uma cidade e o Brasil.");

export default function CompararPage() {
  const linhas = Object.fromEntries(
    [linhaBrasil(), ...painel.estados.map(linhaEstado), ...municipios.map(linhaMunicipio)].map((linha) => [linha.chave, linha]),
  );
  const opcoes = [
    { chave: "BR", nome: "Brasil", detalhe: "País" },
    ...painel.estados.map((estado) => ({ chave: estado.sigla, nome: estado.nome, detalhe: "Estado" })),
    ...municipios.map((municipio) => ({
      chave: municipio.id,
      nome: `${municipio.nome} (${municipio.uf})`,
      detalhe: municipio.uf_nome,
    })),
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-4xl tracking-tight">Comparar lugares</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Coloque lado a lado o Brasil, um estado ou um município. A taxa de mortalidade infantil só aparece quando houve pelo menos 300 nascidos vivos em 2025.
        </p>
        <div className="mt-2">
          <Fonte itens={["sim", "sinasc", "leitos", "aps", "gasto", "populacao"]} />
        </div>
      </div>
      <Suspense fallback={<p className="text-muted-foreground">Carregando a comparação.</p>}>
        <CompararLugares opcoes={opcoes} linhas={linhas} />
      </Suspense>
    </div>
  );
}
