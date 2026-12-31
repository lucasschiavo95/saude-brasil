"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { caminhoInterno } from "@/components/link";
import { Input } from "@/components/ui/input";
import { expandirIndice, procurar, type IndiceCompacto, type ItemBusca } from "@/lib/busca";
import { inteiro, quantidade } from "@/lib/formato";
import { apagarRecentes, guardarRecente, recentes } from "@/lib/recentes";

let indice: Promise<ItemBusca[]> | null = null;

function carregarIndice(): Promise<ItemBusca[]> {
  indice ??= fetch(caminhoInterno("/dados/busca.json"))
    .then((resposta) => {
      if (!resposta.ok) throw new Error(`busca.json: ${resposta.status}`);
      return resposta.json() as Promise<IndiceCompacto>;
    })
    .then(expandirIndice)
    .catch((erro) => {
      // Sem guardar a falha: a próxima tentativa baixa de novo.
      indice = null;
      throw erro;
    });
  return indice;
}

export function Busca({
  id,
  placeholder = "Buscar cidade ou estado",
  grande = false,
}: {
  id?: string;
  placeholder?: string;
  grande?: boolean;
}) {
  const listaId = useId();
  const campoId = id ?? "busca-municipio";
  const [termo, setTermo] = useState("");
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const [itens, setItens] = useState<ItemBusca[] | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [guardados, setGuardados] = useState<ItemBusca[]>([]);
  const campo = useRef<HTMLInputElement>(null);

  const buscando = termo.trim().length >= 2;
  const achados = useMemo(() => procurar(itens ?? [], termo), [itens, termo]);
  // Antes de digitar, a lista mostra os últimos lugares abertos por aqui.
  const resultados = buscando ? achados.lugares : termo.trim() ? [] : guardados;
  const mostrar = aberto && (buscando || resultados.length > 0);

  let aviso = "";
  if (buscando) {
    if (falhou) aviso = "Não foi possível carregar a lista de cidades.";
    else if (!itens) aviso = "Carregando a lista de cidades.";
    else if (resultados.length === 0) aviso = "Nenhum município ou estado encontrado. A busca é só por lugar. Dengue, internações e outros temas ficam no menu.";
    else if (achados.parecidos) aviso = "Não achamos esse nome. Você quis dizer:";
  }

  function carregar() {
    if (itens) return;
    setFalhou(false);
    carregarIndice().then(setItens, () => setFalhou(true));
  }

  // Com a internet lenta, a pessoa toca no campo e digita antes de a busca funcionar. Assim que ela funciona, retoma dali.
  useEffect(() => {
    if (document.activeElement === campo.current) campo.current?.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  }, []);

  function marcar(indice: number) {
    setAtivo(indice);
    document.getElementById(`${listaId}-${resultados[indice].id}`)?.scrollIntoView({ block: "nearest" });
  }

  function abrir(item: ItemBusca) {
    guardarRecente(item);
    setTermo("");
    setAberto(false);
    setAtivo(0);
    campo.current?.blur();
    window.location.assign(caminhoInterno(item.href ?? `/municipio/${item.id}`));
  }

  return (
    // Fora da tradução do navegador: ela troca os textos por cópias, e a sugestão antiga ficaria na tela.
    <div translate="no" className="relative w-full">
      <label htmlFor={campoId} className="sr-only">
        Buscar município ou estado
      </label>
      <Search
        aria-hidden
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground ${grande ? "left-4 size-6" : "left-3 size-5"}`}
      />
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
        className={grande ? "h-16 rounded-xl border-primary/40 bg-card pl-13 text-lg shadow-sm md:text-lg" : "h-11 bg-card pl-10 text-base pointer-fine:md:text-sm"}
        onChange={(evento) => {
          setTermo(evento.target.value);
          carregar();
          setAberto(true);
          setAtivo(0);
        }}
        onFocus={(evento) => {
          setTermo(evento.target.value);
          setGuardados(recentes());
          setAtivo(0);
          setAberto(true);
          carregar();
        }}
        onBlur={() => {
          window.setTimeout(() => setAberto(false), 120);
        }}
        onKeyDown={(evento) => {
          if (!mostrar || resultados.length === 0) return;
          if (evento.key === "ArrowDown") {
            evento.preventDefault();
            marcar((ativo + 1) % resultados.length);
          } else if (evento.key === "ArrowUp") {
            evento.preventDefault();
            marcar((ativo - 1 + resultados.length) % resultados.length);
          } else if (evento.key === "Enter") {
            evento.preventDefault();
            abrir(resultados[ativo] ?? resultados[0]);
          } else if (evento.key === "Escape") {
            setAberto(false);
          }
        }}
      />
      {/* Sempre na página, para o leitor de tela anunciar a mudança. */}
      <p role="status" className="sr-only">
        {mostrar && buscando ? `${aviso} ${resultados.length ? quantidade(resultados.length, "opção", "opções") : ""}` : ""}
      </p>
      {mostrar && (
        // No cabeçalho, que não rola com a página, a lista precisa caber no que sobra da tela com o celular deitado.
        <div
          className={`absolute z-20 mt-2 flex w-full flex-col overflow-hidden rounded-xl bg-card shadow-lg ring-1 ring-foreground/10 ${grande ? "max-h-80" : "max-h-[min(20rem,calc(100dvh-8rem))]"}`}
        >
          {buscando ? null : (
            <div className="flex items-center justify-between gap-3 border-b pl-4 text-sm text-muted-foreground">
              <span>Pesquisas recentes</span>
              <button
                type="button"
                className="min-h-11 px-4 font-medium text-primary hover:underline"
                onMouseDown={(evento) => evento.preventDefault()}
                onClick={() => {
                  apagarRecentes();
                  setGuardados([]);
                }}
              >
                Apagar
              </button>
            </div>
          )}
          {aviso ? (
            <div className="flex flex-wrap items-center justify-between gap-x-3 px-4 py-3 text-sm text-muted-foreground">
              <p>{aviso}</p>
              {falhou ? (
                <button
                  type="button"
                  className="min-h-11 font-medium text-primary underline underline-offset-2"
                  onMouseDown={(evento) => evento.preventDefault()}
                  onClick={carregar}
                >
                  Tentar de novo
                </button>
              ) : null}
            </div>
          ) : null}
          {/* Quem rola é a própria lista, ligada ao campo: as setas do teclado levam a todos os resultados. */}
          <ul id={listaId} role="listbox" aria-label={buscando ? "Lugares encontrados" : "Pesquisas recentes"} className="min-h-0 overflow-y-auto">
            {resultados.map((item, indice) => (
              <li
                key={item.id}
                id={`${listaId}-${item.id}`}
                role="option"
                aria-selected={indice === ativo}
                className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-muted ${indice === ativo ? "bg-muted" : ""}`}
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
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
