"use client";

/** Se algo quebra na página, o aviso é em português e oferece uma saída. */
export default function Erro() {
  return (
    <div className="flex max-w-xl flex-col items-start gap-4 py-10">
      <h1 className="font-heading text-4xl">Esta página parou de funcionar</h1>
      <p className="text-muted-foreground">
        Se o navegador estiver traduzindo o site, desligue a tradução. Depois, carregue a página de novo.
      </p>
      <button
        type="button"
        className="min-h-11 font-medium text-primary underline underline-offset-2"
        onClick={() => window.location.reload()}
      >
        Carregar de novo
      </button>
    </div>
  );
}
