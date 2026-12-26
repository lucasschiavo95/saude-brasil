import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col gap-3 py-16">
      <h1 className="font-heading text-4xl">Página não encontrada</h1>
      <p className="text-muted-foreground">Esse município ou estado não está na base do painel.</p>
      <Link href="/" className="font-medium text-primary hover:underline">
        Voltar ao Brasil
      </Link>
    </div>
  );
}
