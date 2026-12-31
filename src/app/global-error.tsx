"use client";

import Erro from "./error";
import "./globals.css";

/** Quando a falha é no cabeçalho ou no rodapé, esta página entra no lugar da inteira. */
export default function ErroGeral() {
  return (
    <html lang="pt-BR">
      <body className="bg-background px-4 text-foreground">
        <title>Saúde no Brasil</title>
        <Erro />
      </body>
    </html>
  );
}
