"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EscolherLugar, type OpcaoLugar } from "@/components/escolher-lugar";
import { TabelaComparacao } from "@/components/tabela-comparacao";
import type { LinhaComparacao } from "@/lib/comparacao";

export function CompararLugares({
  opcoes,
  linhas,
}: {
  opcoes: OpcaoLugar[];
  linhas: Record<string, LinhaComparacao>;
}) {
  const parametros = useSearchParams();
  const router = useRouter();
  const caminho = usePathname();
  const [a, setA] = useState(parametros.get("a") ?? "");
  const [b, setB] = useState(parametros.get("b") ?? "");

  const escolhidas = useMemo(() => [linhas[a], linhas[b]].filter(Boolean), [a, b, linhas]);

  function atualizar(proximaA: string, proximaB: string) {
    setA(proximaA);
    setB(proximaB);
    const consulta = new URLSearchParams();
    if (proximaA) consulta.set("a", proximaA);
    if (proximaB) consulta.set("b", proximaB);
    const texto = consulta.toString();
    router.replace(texto ? `${caminho}?${texto}` : caminho, { scroll: false });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 md:grid-cols-2">
        <EscolherLugar rotulo="Primeiro lugar" opcoes={opcoes} valor={a} onEscolher={(chave) => atualizar(chave, b)} />
        <EscolherLugar rotulo="Segundo lugar" opcoes={opcoes} valor={b} onEscolher={(chave) => atualizar(a, chave)} />
      </div>
      {escolhidas.length < 2 ? (
        <p className="rounded-xl bg-card px-4 py-8 text-center text-muted-foreground ring-1 ring-foreground/10">
          Escolha dois lugares para ver os números lado a lado.
        </p>
      ) : (
        <TabelaComparacao linhas={escolhidas} />
      )}
      <p className="text-sm text-muted-foreground">
        O gasto da comparação é o das prefeituras, por habitante. No estado e no Brasil, ele soma as prefeituras que declararam. O gasto do governo estadual fica de fora, porque é outra conta.
      </p>
    </div>
  );
}
