"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { semAcento } from "@/lib/formato";

type Item = { id: string; nome: string; uf: string };

export function Busca({ itens }: { itens: Item[] }) {
  const router = useRouter();
  const [termo, setTermo] = useState("");
  const [aberto, setAberto] = useState(false);

  const resultados = useMemo(() => {
    const busca = semAcento(termo.trim());
    if (busca.length < 2) return [];
    return itens
      .filter((item) => semAcento(item.nome).includes(busca) || item.uf.toLowerCase() === busca)
      .slice(0, 8);
  }, [itens, termo]);

  return (
    <div className="relative w-full">
      <label htmlFor="busca-municipio" className="sr-only">
        Buscar município
      </label>
      <Input
        id="busca-municipio"
        value={termo}
        placeholder="Buscar município, como Campinas ou Niterói"
        autoComplete="off"
        className="h-12 bg-card text-base"
        onChange={(evento) => {
          setTermo(evento.target.value);
          setAberto(true);
        }}
        onFocus={() => setAberto(true)}
        onBlur={() => {
          window.setTimeout(() => setAberto(false), 120);
        }}
      />
      {aberto && termo.trim().length >= 2 && (
        <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl bg-card shadow-lg ring-1 ring-foreground/10">
          {resultados.length === 0 ? (
            <li className="px-4 py-3 text-sm text-muted-foreground">Nenhum município com esse nome.</li>
          ) : (
            resultados.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-sm hover:bg-muted"
                  onMouseDown={(evento) => evento.preventDefault()}
                  onClick={() => {
                    setTermo("");
                    setAberto(false);
                    router.push(`/municipio/${item.id}`);
                  }}
                >
                  <span>{item.nome}</span>
                  <span className="text-muted-foreground">{item.uf}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
