"use client";

import { useMemo, useState } from "react";
import { caminhoInterno, Link } from "@/components/link";
import { aoApontar, LinhaDoMapa } from "@/components/linha-do-mapa";
import type { Referencias } from "@/components/tabela-comparacao";
import { decimal } from "@/lib/formato";
import { tamanhoMapa, type CaminhoEstado } from "@/lib/malha";

export type EstadoNoMapa = {
  codigo: number;
  sigla: string;
  nome: string;
  tmi_2025: number | null;
  tmn_2025: number | null;
  aps_cobertura: number | null;
  leitos_sus_por_mil: number | null;
};

const INDICADORES = [
  { chave: "tmi_2025", rotulo: "Mortalidade infantil", unidade: " por mil nascidos vivos", casas: 1, mes: null, explica: "" },
  { chave: "tmn_2025", rotulo: "Mortalidade neonatal", unidade: " por mil nascidos vivos", casas: 1, mes: null, explica: "São as mortes nos primeiros 28 dias de vida. " },
  { chave: "leitos_sus_por_mil", rotulo: "Leitos do SUS", unidade: " por mil habitantes", casas: 2, mes: "leitos", explica: "" },
  { chave: "aps_cobertura", rotulo: "Atenção primária", unidade: "% de cobertura potencial", casas: 1, mes: "aps", explica: "É quantas pessoas as equipes podem atender, e não quem foi atendido. Pode passar de 100%. " },
] as const;

type Chave = (typeof INDICADORES)[number]["chave"];

function cor(valor: number | null, minimo: number, maximo: number): string {
  if (valor === null) return "oklch(0.90 0.01 245)";
  const faixa = maximo - minimo || 1;
  const t = (valor - minimo) / faixa;
  const luz = 0.90 - t * 0.42;
  return `oklch(${luz.toFixed(3)} 0.08 245)`;
}

export function MapaEstados({
  estados,
  caminhos,
  referencias,
}: {
  estados: EstadoNoMapa[];
  caminhos: CaminhoEstado[];
  referencias: Referencias;
}) {
  const [chave, setChave] = useState<Chave>("tmi_2025");
  const [ativo, setAtivo] = useState<string | null>(null);
  const indicador = INDICADORES.find((item) => item.chave === chave) ?? INDICADORES[0];
  const porCodigo = useMemo(() => new Map(estados.map((estado) => [estado.codigo, estado])), [estados]);
  const valores = estados.map((estado) => estado[chave]).filter((valor): valor is number => valor !== null);
  const minimo = Math.min(...valores);
  const maximo = Math.max(...valores);
  const ordenados = [...estados].sort((a, b) => (b[chave] ?? -1) - (a[chave] ?? -1));
  const destacado = estados.find((estado) => estado.sigla === ativo) ?? null;
  const texto = (estado: EstadoNoMapa) => `${estado.nome}: ${decimal(estado[chave], indicador.casas)}${indicador.unidade}.`;

  return (
    // Fora da tradução do navegador: ela troca os textos por cópias, e o número antigo ficaria na tela.
    <div translate="no" className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Indicador do mapa">
        {INDICADORES.map((item) => (
          <button
            key={item.chave}
            type="button"
            aria-pressed={item.chave === chave}
            className={`min-h-11 rounded-lg px-3 py-2 text-sm ${item.chave === chave ? "bg-primary text-primary-foreground" : "bg-card ring-1 ring-foreground/10"}`}
            onClick={() => setChave(item.chave)}
          >
            {item.rotulo}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        <strong className="font-medium text-foreground">
          {indicador.rotulo} em {indicador.mes ? referencias[indicador.mes] : "2025"}.
        </strong>{" "}
        {indicador.explica}A cor mais escura marca o número maior. Isso não diz, sozinho, se o resultado é melhor ou pior.
      </p>
      <LinhaDoMapa
        dica="Passe o mouse, use o teclado ou toque em um estado."
        texto={destacado && texto(destacado)}
        possiveis={estados.map(texto)}
      />
      <div className="grid items-start gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-xl bg-card p-3 ring-1 ring-foreground/10">
          <svg
            viewBox={`0 0 ${tamanhoMapa.largura} ${tamanhoMapa.altura}`}
            role="group"
            aria-label={`Mapa dos estados por ${indicador.rotulo.toLowerCase()}`}
            className="h-auto w-full"
          >
            {caminhos.map((caminho) => {
              const estado = porCodigo.get(caminho.codigo);
              if (!estado) return null;
              const valor = estado[chave];
              return (
                <a
                  key={estado.sigla}
                  href={caminhoInterno(`/uf/${estado.sigla.toLowerCase()}`)}
                  aria-label={`${estado.nome}: ${decimal(valor, indicador.casas)}${indicador.unidade}`}
                  {...aoApontar((apontado) => setAtivo(apontado ? estado.sigla : null))}
                  onFocus={() => setAtivo(estado.sigla)}
                  onBlur={() => setAtivo(null)}
                >
                  <path
                    d={caminho.d}
                    fill={cor(valor, minimo, maximo)}
                    stroke="oklch(0.99 0.005 245)"
                    strokeWidth={ativo === estado.sigla ? 2.4 : 1}
                  />
                </a>
              );
            })}
          </svg>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <span>{decimal(minimo, indicador.casas)}</span>
            <span className="h-2 flex-1 rounded-full bg-gradient-to-r from-[oklch(0.90_0.08_245)] to-[oklch(0.48_0.08_245)]" />
            <span>{decimal(maximo, indicador.casas)}</span>
          </div>
        </div>
        <ol className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
          {ordenados.map((estado) => (
            <li key={estado.sigla}>
              <Link
                href={`/uf/${estado.sigla.toLowerCase()}`}
                className="flex items-center justify-between gap-3 px-4 py-2 text-sm hover:bg-muted"
                {...aoApontar((apontado) => setAtivo(apontado ? estado.sigla : null))}
                onFocus={() => setAtivo(estado.sigla)}
                onBlur={() => setAtivo(null)}
              >
                <span>{estado.nome}</span>
                <span className="text-muted-foreground">
                  {decimal(estado[chave], indicador.casas)}{indicador.unidade}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
