import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { Cabecalho } from "@/components/cabecalho";
import { Rodape } from "@/components/rodape";
import { indiceBusca } from "@/lib/dados";
import "./globals.css";

const sans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin"],
});

const heading = Fraunces({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Saúde no Brasil",
  description:
    "Painel independente com mortalidade infantil e neonatal, nascimentos, dengue, chikungunya, zika, causas de morte, internações do SUS, leitos, atenção primária e gasto com saúde no Brasil, nos estados e nos municípios.",
};

const temaInicial = `(function(){try{var salvo=localStorage.getItem("tema");var escuro=salvo==="escuro"||(salvo!=="claro"&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(escuro)document.documentElement.classList.add("dark");}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${sans.variable} ${heading.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: temaInicial }} />
        <meta property="og:title" content="Saúde no Brasil" />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2"
        >
          Pular para o conteúdo
        </a>
        <Cabecalho itens={indiceBusca} />
        <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 scroll-mt-60 px-4 py-8">
          {children}
        </main>
        <Rodape />
      </body>
    </html>
  );
}
