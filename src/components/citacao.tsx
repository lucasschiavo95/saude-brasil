"use client";

import { useState, useSyncExternalStore } from "react";
import { Copy } from "lucide-react";
import { classeBotao } from "@/components/acoes";
import { citacao, dataDeAcesso } from "@/lib/citacao";

const semMudanca = () => () => {};

/** Mostra a citação com a data de hoje no aparelho de quem lê e copia no clique. */
export function Citacao({ ano, endereco }: { ano: string; endereco: string }) {
  const acesso = useSyncExternalStore(semMudanca, () => dataDeAcesso(new Date()), () => "dia, mês e ano");
  const [aviso, setAviso] = useState("");
  const texto = citacao(ano, endereco, acesso);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setAviso("Citação copiada.");
    } catch {
      setAviso("Não foi possível copiar. Selecione o texto acima.");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p id="citacao" className="rounded-xl bg-card px-4 py-3 break-words ring-1 ring-foreground/10">{texto}</p>
      <div className="flex flex-wrap gap-2 print:hidden">
        <button type="button" className={classeBotao} onClick={copiar}>
          <Copy aria-hidden className="size-4" />
          Copiar citação
        </button>
        <span role="status" className="self-center text-sm text-muted-foreground empty:hidden">
          {aviso}
        </span>
      </div>
    </div>
  );
}
