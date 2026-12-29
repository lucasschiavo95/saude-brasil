"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { semAcento } from "@/lib/formato";

export type OpcaoLugar = {
  chave: string;
  nome: string;
  detalhe: string;
};

export function EscolherLugar({
  rotulo,
  opcoes,
  valor,
  onEscolher,
}: {
  rotulo: string;
  opcoes: OpcaoLugar[];
  valor: string;
  onEscolher: (chave: string) => void;
}) {
  const escolhida = opcoes.find((opcao) => opcao.chave === valor);
  const [termo, setTermo] = useState(escolhida?.nome ?? "");
  const [aberto, setAberto] = useState(false);

  const resultados = useMemo(() => {
    const busca = semAcento(termo.trim());
    if (busca.length < 2) return [];
    return opcoes
      .map((opcao) => {
        const nome = semAcento(opcao.nome);
        const curto = nome.replace(/ \([a-z]{2}\)$/, "");
        let nota = 9;
        if (curto === busca || nome === busca || opcao.chave.toLowerCase() === busca) nota = 0;
        else if (curto.startsWith(busca) || nome.startsWith(busca)) nota = 1;
        else if (nome.includes(busca) || semAcento(opcao.detalhe).includes(busca)) nota = 2;
        return { opcao, nota };
      })
      .filter((linha) => linha.nota < 9)
      .sort((a, b) => a.nota - b.nota || a.opcao.nome.localeCompare(b.opcao.nome, "pt-BR"))
      .slice(0, 8)
      .map((linha) => linha.opcao);
  }, [opcoes, termo]);

  return (
    <label className="relative flex flex-col gap-1 text-sm">
      {rotulo}
      <Input
        value={termo}
        placeholder="Brasil, um estado ou um município"
        className="h-11 bg-card"
        autoComplete="off"
        onChange={(evento) => {
          setTermo(evento.target.value);
          setAberto(true);
        }}
        onFocus={() => setAberto(true)}
        onBlur={() => window.setTimeout(() => setAberto(false), 120)}
      />
      {aberto && resultados.length > 0 && (
        <ul className="absolute top-full z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl bg-card shadow-lg ring-1 ring-foreground/10">
          {resultados.map((opcao) => (
            <li key={opcao.chave}>
              <button
                type="button"
                className="flex w-full flex-col px-3 py-2 text-left hover:bg-muted"
                onMouseDown={(evento) => evento.preventDefault()}
                onClick={() => {
                  setTermo(opcao.nome);
                  setAberto(false);
                  onEscolher(opcao.chave);
                }}
              >
                <span className="font-medium">{opcao.nome}</span>
                <span className="text-muted-foreground">{opcao.detalhe}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </label>
  );
}
