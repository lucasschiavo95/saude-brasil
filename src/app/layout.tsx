import { Fraunces, Source_Sans_3 } from "next/font/google";
import { Cabecalho } from "@/components/cabecalho";
import { Rodape } from "@/components/rodape";
import { scriptDaFalha } from "@/lib/falha";
import { metadados } from "@/lib/metadados";
import { scriptDoTema } from "@/lib/tema";
import "./globals.css";

const sans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin"],
});

const heading = Fraunces({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata = metadados(
  "Saúde no Brasil",
  "Painel independente com mortalidade infantil e neonatal, nascimentos, doenças de notificação, causas de morte, internações do SUS, leitos, atenção primária e gasto com saúde no Brasil, nos estados e nos municípios.",
);

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${sans.variable} ${heading.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptDoTema }} />
        <script dangerouslySetInnerHTML={{ __html: scriptDaFalha }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2"
        >
          Pular para o conteúdo
        </a>
        <Cabecalho />
        <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 scroll-mt-36 px-4 py-8">
          {children}
        </main>
        <Rodape />
        <div
          id="aviso-de-falha"
          role="alert"
          hidden
          suppressHydrationWarning
          className="sticky bottom-0 z-40 border-t bg-card px-4 py-2 text-sm shadow-lg print:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4">
            <p>Parte da página não carregou. A busca e os botões podem não funcionar.</p>
            <button id="carregar-de-novo" type="button" className="min-h-11 font-medium text-primary underline underline-offset-2">
              Carregar de novo
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
