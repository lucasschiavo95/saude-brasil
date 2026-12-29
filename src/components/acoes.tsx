"use client";

import { useState } from "react";
import { Download, Image as ImagemIcone, Share2 } from "lucide-react";
import type { Imagem } from "@/lib/exportar";

const classeBotao =
  "flex min-h-11 items-center gap-2 rounded-lg bg-card px-4 text-sm font-medium text-foreground ring-1 ring-foreground/10 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

/** No celular abre as opções do aparelho; no computador copia o link. */
export function Compartilhar({ rotulo = "Compartilhar" }: { rotulo?: string }) {
  const [aviso, setAviso] = useState("");

  async function compartilhar() {
    const url = window.location.href;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (erro) {
        // Fechar a janela do aparelho é uma escolha, e não uma falha.
        if (erro instanceof DOMException && erro.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setAviso("Link copiado.");
    } catch {
      setAviso("Não foi possível copiar. Copie o endereço da página.");
    }
  }

  return (
    <>
      <button type="button" className={classeBotao} onClick={compartilhar}>
        <Share2 aria-hidden className="size-4" />
        {rotulo}
      </button>
      <span role="status" className="self-center text-sm text-muted-foreground empty:hidden">
        {aviso}
      </span>
    </>
  );
}

/** O conteúdo só é montado no clique. */
export function Baixar({ imagem, tabela }: { imagem?: () => Imagem; tabela: () => [titulo: string, cabecalho: string[], linhas: (string | number | null)[][]] }) {
  const [falhou, setFalhou] = useState(false);

  async function executar(acao: (exportar: typeof import("@/lib/exportar")) => unknown) {
    setFalhou(false);
    try {
      await acao(await import("@/lib/exportar"));
    } catch {
      setFalhou(true);
    }
  }

  return (
    <>
      {imagem ? (
        <button type="button" className={classeBotao} onClick={() => executar((exportar) => exportar.baixarImagem(imagem()))}>
          <ImagemIcone aria-hidden className="size-4" />
          Baixar imagem
        </button>
      ) : null}
      <button type="button" className={classeBotao} onClick={() => executar((exportar) => exportar.baixarCsv(...tabela()))}>
        <Download aria-hidden className="size-4" />
        Baixar tabela
      </button>
      <span role="status" className="self-center text-sm text-muted-foreground empty:hidden">
        {falhou ? "Não foi possível baixar. Tente de novo." : ""}
      </span>
    </>
  );
}
