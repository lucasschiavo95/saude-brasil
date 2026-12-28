import { Link } from "@/components/link";

export default function NotFound() {
  return (
    <div className="flex max-w-xl flex-col gap-4 py-10">
      <h1 className="font-heading text-4xl">Página não encontrada</h1>
      <p className="text-muted-foreground">
        Esse município ou estado não está na base do painel. Use a busca no topo da página para achar a cidade.
      </p>
      <div className="flex flex-wrap gap-4 text-sm font-medium">
        <Link href="/" className="text-primary hover:underline">
          Voltar ao Brasil
        </Link>
        <Link href="/municipios" className="text-primary hover:underline">
          Ver municípios
        </Link>
      </div>
    </div>
  );
}
