"use client";

import { useId, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { procurar, type ItemBusca } from "@/lib/busca";

function rotuloDe(item: ItemBusca | undefined): string {
  if (!item) return "";
  return item.tipo === "municipio" ? `${item.nome} (${item.uf})` : item.nome;
}

export function EscolherLugar({
  rotulo,
  opcoes,
  valor,
  exceto,
  onEscolher,
}: {
  rotulo: string;
  opcoes: ItemBusca[];
  valor: string;
  /** Lugar já escolhido no outro campo. */
  exceto: string;
  onEscolher: (chave: string) => void;
}) {
  const id = useId();
  const escolhido = rotuloDe(opcoes.find((opcao) => opcao.id === valor));
  // Só existe enquanto a pessoa digita; fora disso o campo mostra o lugar escolhido.
  const [termo, setTermo] = useState<string | null>(null);
  const [ativo, setAtivo] = useState(0);
  const { lugares, parecidos, repetido } = useMemo(() => {
    const achados = procurar(opcoes, termo ?? "");
    const lugares = achados.lugares.filter((lugar) => lugar.id !== exceto);
    return { parecidos: achados.parecidos, lugares, repetido: achados.lugares.length > 0 && lugares.length === 0 };
  }, [opcoes, termo, exceto]);
  const mostrar = (termo ?? "").trim().length >= 2;

  function marcar(indice: number) {
    setAtivo(indice);
    document.getElementById(`${id}-${lugares[indice].id}`)?.scrollIntoView({ block: "nearest" });
  }

  function escolher(lugar: ItemBusca) {
    setTermo(null);
    setAtivo(0);
    onEscolher(lugar.id);
  }

  return (
    <div className="relative flex flex-col gap-1 text-sm">
      <label htmlFor={`${id}-campo`}>{rotulo}</label>
      <Input
        id={`${id}-campo`}
        role="combobox"
        aria-expanded={mostrar}
        aria-controls={`${id}-lista`}
        aria-autocomplete="list"
        aria-activedescendant={mostrar && lugares[ativo] ? `${id}-${lugares[ativo].id}` : undefined}
        value={termo ?? escolhido}
        placeholder="Brasil, um estado ou um município"
        className="h-11 bg-card"
        autoComplete="off"
        // Já selecionado, o nome anterior some quando a pessoa começa a digitar.
        onFocus={(evento) => evento.target.select()}
        onChange={(evento) => {
          setTermo(evento.target.value);
          setAtivo(0);
        }}
        onBlur={() => setTermo(null)}
        onKeyDown={(evento) => {
          if (evento.key === "Escape") {
            setTermo(null);
          } else if (mostrar && lugares.length > 0 && ["ArrowDown", "ArrowUp", "Enter"].includes(evento.key)) {
            evento.preventDefault();
            if (evento.key === "Enter") escolher(lugares[ativo] ?? lugares[0]);
            else marcar((ativo + (evento.key === "ArrowDown" ? 1 : lugares.length - 1)) % lugares.length);
          }
        }}
      />
      {mostrar && (
        <div className="absolute top-full z-20 mt-1 flex max-h-72 w-full flex-col overflow-hidden rounded-xl bg-card shadow-lg ring-1 ring-foreground/10">
          {lugares.length === 0 || parecidos ? (
            <p role="status" className="px-3 py-3 text-muted-foreground">
              {repetido ? "Esse lugar já está no outro campo." : lugares.length === 0 ? "Nenhum município ou estado encontrado." : "Não achamos esse nome. Você quis dizer:"}
            </p>
          ) : null}
          <ul id={`${id}-lista`} role="listbox" aria-label={rotulo} className="min-h-0 overflow-y-auto">
            {lugares.map((lugar, indice) => (
              <li
                key={lugar.id}
                id={`${id}-${lugar.id}`}
                role="option"
                aria-selected={indice === ativo}
                className={`flex min-h-11 cursor-pointer flex-col px-3 py-2 hover:bg-muted ${indice === ativo ? "bg-muted" : ""}`}
                onMouseDown={(evento) => evento.preventDefault()}
                onMouseEnter={() => setAtivo(indice)}
                onClick={() => escolher(lugar)}
              >
                <span className="font-medium">{rotuloDe(lugar)}</span>
                <span className="text-muted-foreground">{lugar.uf_nome}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
