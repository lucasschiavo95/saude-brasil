"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { Baixar } from "@/components/acoes";
import type { PontoRipsa } from "@/lib/tipos";
import { decimal } from "@/lib/formato";

const FONTE = "Ripsa, Ministério da Saúde";
const RESSALVA = "Estimativa que corrige as mortes não registradas. Não deve ser emendada com a taxa registrada.";

export function Serie({ pontos, rotulo, titulo }: { pontos: PontoRipsa[]; rotulo: string; titulo: string }) {
  const comTaxa = pontos.filter((ponto): ponto is PontoRipsa & { taxa: number } => ponto.taxa !== null);
  const ultimo = comTaxa.length - 1;
  const [escolhido, setEscolhido] = useState<number | null>(null);
  if (comTaxa.length < 2) {
    return <p className="text-sm text-muted-foreground">Sem série publicada para este lugar.</p>;
  }

  const indice = escolhido ?? ultimo;
  const topo = Math.ceil(Math.max(...comTaxa.map((ponto) => ponto.taxa)) / 10) * 10;
  const primeiroAno = comTaxa[0].ano;
  const anos = comTaxa[ultimo].ano - primeiroAno;
  const x = (ano: number) => ((ano - primeiroAno) / anos) * 100;
  const y = (taxa: number) => 100 - (taxa / topo) * 100;
  const ponto = comTaxa[indice];

  function mover(evento: PointerEvent<HTMLDivElement>) {
    const caixa = evento.currentTarget.getBoundingClientRect();
    const ano = primeiroAno + ((evento.clientX - caixa.left) / caixa.width) * anos;
    let perto = 0;
    comTaxa.forEach((item, posicao) => {
      if (Math.abs(item.ano - ano) < Math.abs(comTaxa[perto].ano - ano)) perto = posicao;
    });
    setEscolhido(perto);
  }

  function tecla(evento: KeyboardEvent) {
    const passo = { ArrowLeft: -1, ArrowRight: 1 }[evento.key];
    if (!passo) return;
    evento.preventDefault();
    setEscolhido(Math.min(ultimo, Math.max(0, indice + passo)));
  }

  return (
    <div>
      <p className="text-sm text-muted-foreground">{rotulo}</p>
      {/* Fora da tradução do navegador: ela troca os textos por cópias, e o ano antigo ficaria na tela. */}
      <p translate="no" className="mt-1">
        <span className="text-2xl font-semibold">{decimal(ponto.taxa, 1)}</span>{" "}
        <span className="text-muted-foreground">em {ponto.ano}</span>
      </p>
      <div className="mt-3 grid grid-cols-[auto_1fr] gap-x-2">
        <div aria-hidden className="relative w-6 text-right text-xs text-muted-foreground tabular-nums">
          {[topo, topo / 2, 0].map((valor) => (
            <span key={valor} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(valor)}%` }}>
              {valor}
            </span>
          ))}
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label={`${rotulo}. Use as setas para trocar o ano.`}
          aria-valuemin={primeiroAno}
          aria-valuemax={comTaxa[ultimo].ano}
          aria-valuenow={ponto.ano}
          aria-valuetext={`${ponto.ano}: ${decimal(ponto.taxa, 1)}`}
          className="relative h-40 touch-pan-y rounded-sm focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          onPointerMove={mover}
          onPointerDown={mover}
          onPointerLeave={() => setEscolhido(null)}
          onKeyDown={tecla}
        >
          {[topo, topo / 2, 0].map((valor) => (
            <span key={valor} className="absolute inset-x-0 border-t border-border" style={{ top: `${y(valor)}%` }} />
          ))}
          <span className="absolute inset-y-0 border-l border-muted-foreground" style={{ left: `${x(ponto.ano)}%` }} />
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            <polyline
              points={comTaxa.map((item) => `${x(item.ano)},${y(item.taxa)}`).join(" ")}
              fill="none"
              className="stroke-primary"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span
            className="absolute size-3 -translate-1/2 rounded-full bg-primary ring-2 ring-card"
            style={{ left: `${x(ponto.ano)}%`, top: `${y(ponto.taxa)}%` }}
          />
        </div>
        <div aria-hidden className="col-start-2 mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{primeiroAno}</span>
          <span>{comTaxa[ultimo].ano}</span>
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium text-primary">Ver a série completa em números</summary>
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
          {pontos.map((item) => (
            <li key={item.ano}>
              <span className="text-muted-foreground">{item.ano}</span> {decimal(item.taxa, 1)}
            </li>
          ))}
        </ul>
      </details>
      <div className="mt-3 flex flex-wrap gap-2">
        <Baixar
          imagem={() => ({
            tipo: "linha",
            titulo,
            subtitulo: rotulo,
            pontos: comTaxa.map((item) => ({ ano: item.ano, valor: item.taxa })),
            formatar: (valor) => decimal(valor, 1),
            rodape: [RESSALVA, `Fonte: ${FONTE}.`],
          })}
          tabela={() => ({
            titulo,
            cabecalho: ["ano", "taxa_estimada_por_mil"],
            linhas: pontos.map((item) => [item.ano, item.taxa]),
            fonte: FONTE,
            observacao: RESSALVA,
          })}
        />
      </div>
    </div>
  );
}
