"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Baixar, Compartilhar } from "@/components/acoes";
import { Link } from "@/components/link";
import {
  estadosNaOrdem,
  formatar,
  INDICADORES,
  lerSelecao,
  REGIOES,
  REVISAVEL,
  type EstadoExplorar,
  type Ordem,
  type Selecao,
} from "@/lib/indicadores";

// A escolha mora no endereço da página, para o link poder ser guardado e enviado.
const MUDOU = "explorar-mudou";

function ouvir(avisar: () => void) {
  window.addEventListener("popstate", avisar);
  window.addEventListener(MUDOU, avisar);
  return () => {
    window.removeEventListener("popstate", avisar);
    window.removeEventListener(MUDOU, avisar);
  };
}

function escolher(mudancas: Record<string, string | null>) {
  const url = new URL(window.location.href);
  for (const [chave, valor] of Object.entries(mudancas)) {
    if (valor) url.searchParams.set(chave, valor);
    else url.searchParams.delete(chave);
  }
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event(MUDOU));
}

/** O valor de cada uma das quatro listas, na ordem em que aparecem. */
function valoresDasListas({ indicador, ano, regiao, ordem }: Selecao): string[] {
  return [indicador.id, String(ano), regiao ?? "", ordem];
}

const classeSelect =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground pointer-coarse:text-base focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none";

export function ExplorarEstados({
  estados,
  brasil,
  referencias,
  limite = 10,
}: {
  estados: EstadoExplorar[];
  brasil: EstadoExplorar["valores"];
  referencias: Record<string, string>;
  limite?: number;
}) {
  const consulta = useSyncExternalStore(ouvir, () => window.location.search, () => "");
  const [todos, setTodos] = useState(false);
  const selecao = lerSelecao(consulta);
  const listas = useRef<HTMLDivElement>(null);

  // Com a internet lenta, a pessoa escolhe antes de o gráfico funcionar: a lista dizia "Dengue" sobre as barras da
  // mortalidade infantil. O que ela já escolheu vale assim que o gráfico funciona.
  useLayoutEffect(() => {
    const doInicio = valoresDasListas(lerSelecao(""));
    const doEndereco = valoresDasListas(lerSelecao(window.location.search));
    listas.current?.querySelectorAll("select").forEach((lista, posicao) => {
      if (lista.value !== doInicio[posicao] && lista.value !== doEndereco[posicao]) {
        lista.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }, []);
  const { indicador, ano, regiao, ordem } = selecao;

  const linhas = estadosNaOrdem(estados, selecao);
  const visiveis = todos ? linhas : linhas.slice(0, limite);
  const media = brasil[indicador.id]?.[ano] ?? null;
  // A escala é a do país inteiro, para a barra não mudar de tamanho ao filtrar a região.
  const maximo = Math.max(media ?? 0, ...estados.map((estado) => estado.valores[indicador.id]?.[ano] ?? 0)) || 1;
  const quando = indicador.anos[ano] ?? referencias[indicador.id];
  const titulo = `${indicador.nome}${regiao ? `, ${regiao}` : ""}, ${quando}`;
  const unidade = indicador.unidade.replace(/^./, (letra) => letra.toUpperCase());
  const parcial = (sigla: string) => indicador.parciais?.includes(sigla) ?? false;

  return (
    // Fora da tradução do navegador: ela troca os textos por cópias, e o número antigo ficaria na tela.
    <div translate="no" className="flex flex-col gap-4">
      <div ref={listas} className="grid grid-cols-2 gap-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="col-span-2 flex flex-col gap-1 text-sm lg:col-span-1">
          Indicador
          <select
            className={classeSelect}
            value={indicador.id}
            onChange={(evento) => escolher({ indicador: evento.target.value, ano: null })}
          >
            {INDICADORES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Período
          <select
            className={classeSelect}
            value={ano}
            disabled={indicador.anos.length < 2}
            onChange={(evento) => escolher({ ano: String(indicador.anos[Number(evento.target.value)]) })}
          >
            {indicador.anos.length === 0 ? (
              <option value={0}>{quando}</option>
            ) : (
              indicador.anos.map((item, posicao) => (
                <option key={item} value={posicao}>
                  {item}
                </option>
              ))
            )}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Região
          <select
            className={classeSelect}
            value={regiao ?? ""}
            onChange={(evento) => escolher({ regiao: evento.target.value || null })}
          >
            <option value="">Todas</option>
            {REGIOES.map((nome) => (
              <option key={nome} value={nome}>
                {nome}
              </option>
            ))}
          </select>
        </label>
        <label className="col-span-2 flex flex-col gap-1 text-sm lg:col-span-1">
          Ordem
          <select
            className={classeSelect}
            value={ordem}
            onChange={(evento) => escolher({ ordem: evento.target.value as Ordem })}
          >
            <option value="maior">Do maior para o menor</option>
            <option value="menor">Do menor para o maior</option>
            <option value="nome">Ordem alfabética</option>
          </select>
        </label>
      </div>

      <div className="rounded-xl bg-card px-2 py-4 ring-1 ring-foreground/10 sm:px-4">
        <div className="px-2" aria-live="polite">
          <h3 className="font-heading text-xl">
            {titulo}
          </h3>
          <p className="text-sm text-muted-foreground">{unidade}</p>
        </div>
        {media === null ? null : (
          <p className="mt-2 flex items-center gap-2 px-2 text-sm">
            <span aria-hidden className="h-4 border-l-2 border-dashed border-muted-foreground" />
            Brasil: {formatar(media, indicador.formato)}
          </p>
        )}
        <ol className="mt-2">
          {visiveis.map((estado) => (
            <li key={estado.sigla}>
              <Link
                href={`/uf/${estado.sigla.toLowerCase()}`}
                className="group grid min-h-9 grid-cols-[minmax(0,6.5rem)_1fr_4.5rem] items-center gap-3 rounded-lg px-2 text-sm hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none sm:grid-cols-[10rem_1fr_5rem]"
              >
                <span className="leading-tight group-hover:underline">
                  {estado.nome}
                  {parcial(estado.sigla) ? "*" : ""}
                </span>
                <span aria-hidden className="relative flex h-9 items-center">
                  {estado.valor === null ? null : (
                    <span
                      className="h-4 rounded-r bg-primary group-hover:opacity-85"
                      style={{ width: `${(estado.valor / maximo) * 100}%` }}
                    />
                  )}
                  {media === null ? null : (
                    <span
                      className="absolute inset-y-0 -ml-0.5 bg-card px-0.5 group-hover:bg-muted"
                      style={{ left: `${(media / maximo) * 100}%` }}
                    >
                      <span className="block h-full border-l-2 border-dashed border-muted-foreground" />
                    </span>
                  )}
                </span>
                <span className="text-right font-medium tabular-nums">{formatar(estado.valor, indicador.formato)}</span>
              </Link>
            </li>
          ))}
        </ol>
        {linhas.length > limite ? (
          <button
            type="button"
            className="mt-3 ml-2 min-h-11 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-muted"
            aria-expanded={todos}
            onClick={() => setTodos(!todos)}
          >
            {todos ? `Mostrar só ${limite}` : `Mostrar os ${linhas.length} estados`}
          </button>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <Compartilhar rotulo="Compartilhar esta escolha" />
        <Baixar
          imagem={() => ({
            tipo: "barras",
            titulo,
            subtitulo: unidade,
            barras: visiveis.map((estado) => ({
              nome: `${estado.nome}${parcial(estado.sigla) ? "*" : ""}`,
              valor: estado.valor,
              texto: formatar(estado.valor, indicador.formato),
            })),
            referencia:
              media === null ? undefined : { valor: media, texto: `Brasil: ${formatar(media, indicador.formato)}` },
            rodape: [
              ...(visiveis.length < linhas.length
                ? [`${visiveis.length} dos ${linhas.length} estados, ${{ maior: "do maior para o menor", menor: "do menor para o maior", nome: "em ordem alfabética" }[ordem]}.`]
                : []),
              ...(indicador.nota ? [indicador.nota] : []),
              ...(quando === 2025 ? [REVISAVEL] : []),
              `Fonte: ${indicador.fonte}.`,
            ],
          })}
          tabela={() => ({
            titulo,
            cabecalho: ["estado", "sigla", "regiao", "indicador", "unidade", "periodo", "valor", "numero_parcial"],
            linhas: linhas.map((estado) => [
              estado.nome,
              estado.sigla,
              estado.regiao,
              indicador.nome,
              indicador.unidade,
              quando,
              estado.valor,
              parcial(estado.sigla) ? "sim" : "não",
            ]),
            fonte: indicador.fonte,
            observacao: [indicador.nota, quando === 2025 ? REVISAVEL : ""].filter(Boolean).join(" "),
          })}
        />
      </div>
      <p className="text-sm text-muted-foreground">
        {indicador.nota ? `${indicador.nota} ` : ""}
        Número maior ou menor descreve o registro e não prova, sozinho, serviço melhor ou pior.
      </p>
    </div>
  );
}
