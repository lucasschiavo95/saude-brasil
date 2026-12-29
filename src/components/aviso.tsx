import { TriangleAlert } from "lucide-react";
import { Link } from "@/components/link";

/** Ressalva que muda a leitura do número logo abaixo. */
export function Aviso({ texto, ancora }: { texto: string; ancora: string }) {
  return (
    <p className="flex gap-2 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
      <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>
        {texto}{" "}
        <Link href={`/metodologia#${ancora}`} className="underline underline-offset-2">
          Entenda
        </Link>
      </span>
    </p>
  );
}
