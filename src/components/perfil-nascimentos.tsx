"use client";

// Componente de cliente para o HTML exportado levar só os números, e não a árvore inteira de novo.
import { Fonte } from "@/components/fonte";
import { Situacao } from "@/components/situacao";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DetalheVital } from "@/lib/tipos";
import { decimal, inteiro, pesoInformado, quantidade } from "@/lib/formato";

function item(rotulo: string, valor: number | null, detalhe: string) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{rotulo}</p>
      <p className="font-heading text-2xl">{valor === null ? "—" : `${decimal(valor, 1)}%`}</p>
      <p className="text-sm text-muted-foreground">{detalhe}</p>
    </div>
  );
}

export function PerfilNascimentos({
  dados,
  poucos,
}: {
  dados: DetalheVital & { nascidos_2025: number };
  poucos?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <CardTitle>Como foram os nascimentos em 2025</CardTitle>
          <Situacao tipo="Preliminar" />
        </div>
        <CardDescription>
          Cada porcentagem usa só os nascimentos em que aquele dado foi preenchido.
          {pesoInformado(dados.peso_informado_2025, dados.nascidos_2025) ? ` ${pesoInformado(dados.peso_informado_2025, dados.nascidos_2025)}` : ""}
          {poucos ? " Com poucos nascimentos, a porcentagem muda muito de um ano para outro." : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        {item(
          "Baixo peso ao nascer",
          dados.baixo_peso_pct_2025,
          `${quantidade(dados.baixo_peso_2025, "bebê", "bebês")} com menos de 2.500 gramas, entre ${inteiro(dados.peso_informado_2025)} com peso informado.`,
        )}
        {item(
          "Nascimento antes de 37 semanas",
          dados.prematuros_pct_2025,
          `${quantidade(dados.prematuros_2025, "nascimento", "nascimentos")} antes do termo, entre ${inteiro(dados.gestacao_informada_2025)} com a duração da gestação informada.`,
        )}
        {item(
          "Sete ou mais consultas de pré-natal",
          dados.prenatal_7mais_pct_2025,
          `${quantidade(dados.prenatal_7mais_2025, "nascimento", "nascimentos")} com sete consultas ou mais, entre ${inteiro(dados.consultas_informadas_2025)} com o número de consultas informado.`,
        )}
        {item(
          "Parto cesáreo",
          dados.cesareas_pct_2025,
          `${quantidade(dados.cesareas_2025, "cesárea", "cesáreas")}, entre ${inteiro(dados.parto_informado_2025)} com o tipo de parto informado.`,
        )}
      </CardContent>
      <CardContent>
        <Fonte itens={["sinasc"]} />
      </CardContent>
    </Card>
  );
}
