import Link from "next/link";

const links = [
  { href: "/", rotulo: "Brasil" },
  { href: "/estados", rotulo: "Estados" },
  { href: "/municipios", rotulo: "Municípios" },
  { href: "/metodologia", rotulo: "Como ler" },
];

export function Cabecalho() {
  return (
    <header className="border-b border-border/80 bg-card/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="font-heading text-lg font-semibold tracking-tight text-primary">
          Saúde no Brasil
        </Link>
        <nav className="flex flex-wrap gap-1 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-foreground/80 hover:bg-muted hover:text-foreground"
            >
              {link.rotulo}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
