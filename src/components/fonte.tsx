import { fontes } from "@/lib/fontes";

export function Fonte({ itens }: { itens: (keyof typeof fontes)[] }) {
  return (
    <p className="text-sm text-muted-foreground">
      Fonte:{" "}
      {itens.map((chave, indice) => {
        const fonte = fontes[chave];
        return (
          <span key={chave}>
            {indice > 0 ? " e " : ""}
            <a href={fonte.url} className="underline underline-offset-2 hover:text-foreground" target="_blank" rel="noreferrer">
              {fonte.nome}
            </a>
          </span>
        );
      })}
    </p>
  );
}
