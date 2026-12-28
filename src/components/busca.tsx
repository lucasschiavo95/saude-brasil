"use client";

import { useId, useMemo, useRef, useState } from "react";
import { caminhoInterno } from "@/components/link";
import { Input } from "@/components/ui/input";
import { buscarMunicipios, type ItemBusca } from "@/lib/busca";
import { inteiro } from "@/lib/formato";

export function Busca({
  itens,
  id,
  placeholder = "Buscar município ou estado",
}: {
  itens: ItemBusca[];
  id?: string;
  placeholder?: string;
}) {
  const listaId = useId();
  const campoId = id ?? "busca-municipio";
  const [termo, setTermo] = useState("");
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const campo = useRef<HTMLInputElement>(null);

  const resultados = useMemo(() => buscarMunicipios(itens, termo), [itens, termo]);
  const mostrar = aberto && termo.trim().length >= 2;

  function abrir(item: ItemBusca) {
    setTermo("");
    setAberto(false);
    setAtivo(0);
    campo.current?.blur();
    window.location.assign(caminhoInterno(item.href ?? `/municipio/${item.id}`));
  }

  return (
    <div className="relative w-full">
      <label htmlFor={campoId} className="sr-only">
        Buscar município ou estado
      </label>
      <Input
        ref={campo}
        id={campoId}
        role="combobox"
        aria-expanded={mostrar}
        aria-controls={listaId}
        aria-autocomplete="list"
        aria-activedescendant={mostrar && resultados[ativo] ? `${listaId}-${resultados[ativo].id}` : undefined}
        value={termo}
        placeholder={placeholder}
        autoComplete="off"
        className="h-12 bg-card text-base"
        onChange={(evento) => {
          setTermo(evento.target.value);
          setAberto(true);
          setAtivo(0);
        }}
        onFocus={() => setAberto(true)}
        onBlur={() => {
          window.setTimeout(() => setAberto(false), 120);
        }}
        onKeyDown={(evento) => {
          if (!mostrar || resultados.length === 0) return;
          if (evento.key === "ArrowDown") {
            evento.preventDefault();
            setAtivo((atual) => (atual + 1) % resultados.length);
          } else if (evento.key === "ArrowUp") {
            evento.preventDefault();
            setAtivo((atual) => (atual - 1 + resultados.length) % resultados.length);
          } else if (evento.key === "Enter") {
            evento.preventDefault();
            abrir(resultados[ativo] ?? resultados[0]);
          } else if (evento.key === "Escape") {
            setAberto(false);
          }
        }}
      />
      {mostrar && (
        <ul
          id={listaId}
          role="listbox"
          className="absolute z-20 mt-2 max-h-80 w-full overflow-auto rounded-xl bg-card shadow-lg ring-1 ring-foreground/10"
        >
          {resultados.length === 0 ? (
            <li className="px-4 py-3 text-sm text-muted-foreground">Nenhum município com esse nome.</li>
          ) : (
            resultados.map((item, indice) => (
              <li key={item.id} id={`${listaId}-${item.id}`} role="option" aria-selected={indice === ativo}>
                <button
                  type="button"
                  className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm hover:bg-muted ${indice === ativo ? "bg-muted" : ""}`}
                  onMouseDown={(evento) => evento.preventDefault()}
                  onMouseEnter={() => setAtivo(indice)}
                  onClick={() => abrir(item)}
                >
                  <span>
                    <span className="block font-medium">{item.nome}</span>
                    <span className="text-muted-foreground">
                      {item.tipo === "estado" ? "Estado" : item.uf_nome}
                      {item.populacao ? ` · ${inteiro(item.populacao)} habitantes` : ""}
                    </span>
                  </span>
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
