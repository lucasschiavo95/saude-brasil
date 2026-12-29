import type { Metadata } from "next";
import { site } from "@/lib/fontes";

/** Título e prévia do link de cada página. As redes só aceitam a imagem com o endereço completo. */
export function metadados(titulo: string, descricao: string): Metadata {
  return {
    title: titulo,
    description: descricao,
    openGraph: {
      title: titulo,
      description: descricao,
      siteName: "Saúde no Brasil",
      locale: "pt_BR",
      type: "website",
      images: [{ url: `${site}/og.jpg`, width: 1200, height: 630, type: "image/jpeg" }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export function metadadosDoLugar(nome: string): Metadata {
  return metadados(
    `${nome}: saúde em números`,
    `${nome}, com dados oficiais de 2025: mortalidade infantil, doenças, causas de morte, internações do SUS, leitos e gasto com saúde.`,
  );
}
