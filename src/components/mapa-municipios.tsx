"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { caminhoInterno, Link } from "@/components/link";
import { aoApontar, LinhaDoMapa } from "@/components/linha-do-mapa";
import { Input } from "@/components/ui/input";
import { normalizar } from "@/lib/busca";
import type { Referencias } from "@/components/tabela-comparacao";
import { decimal, inteiro, quantidade } from "@/lib/formato";
import type { CaminhoMunicipio } from "@/lib/malha-municipios";
import { NORONHA, quadroDoMapa } from "@/lib/quadro-mapa";

export type MunicipioNoMapa = {
  id: string;
  nome: string;
  nascidos_2025: number;
  obitos_infantis_2025: number;
  obitos_neonatais_2025: number;
  tmi_2025: number | null;
  tmn_2025: number | null;
  leitos_sus_por_mil: number | null;
  aps_cobertura: number | null;
};

const INDICADORES = [
  { chave: "infantil", rotulo: "Mortalidade infantil" },
  { chave: "neonatal", rotulo: "Mortalidade neonatal" },
  { chave: "leitos", rotulo: "Leitos do SUS" },
  { chave: "aps", rotulo: "Atenção primária" },
] as const;

type Chave = (typeof INDICADORES)[number]["chave"];

function valorDoMapa(municipio: MunicipioNoMapa, chave: Chave): number | null {
  if (chave === "infantil") return municipio.nascidos_2025 >= 300 ? municipio.tmi_2025 : null;
  if (chave === "neonatal") return municipio.nascidos_2025 >= 300 ? municipio.tmn_2025 : null;
  if (chave === "leitos") return municipio.leitos_sus_por_mil;
  return municipio.aps_cobertura;
}

function texto(municipio: MunicipioNoMapa, chave: Chave): string {
  if (chave === "infantil" || chave === "neonatal") {
    if (municipio.nascidos_2025 < 300) {
      const obitos = chave === "infantil" ? municipio.obitos_infantis_2025 : municipio.obitos_neonatais_2025;
      return `${municipio.nome}: ${quantidade(obitos, "óbito", "óbitos")} e ${inteiro(municipio.nascidos_2025)} nascidos vivos. Poucos nascimentos para comparar a taxa.`;
    }
    const taxa = chave === "infantil" ? municipio.tmi_2025 : municipio.tmn_2025;
    return `${municipio.nome}: ${decimal(taxa, 1)} por mil nascidos vivos.`;
  }
  if (chave === "leitos") return `${municipio.nome}: ${decimal(municipio.leitos_sus_por_mil, 2)} leitos do SUS por mil habitantes.`;
  return municipio.aps_cobertura === null
    ? `${municipio.nome}: sem dado de cobertura.`
    : `${municipio.nome}: ${decimal(municipio.aps_cobertura, 1)}% de cobertura potencial.`;
}

function cor(valor: number | null, minimo: number, maximo: number): string {
  if (valor === null) return "oklch(0.90 0.01 245)";
  const faixa = maximo - minimo || 1;
  const t = (valor - minimo) / faixa;
  const luz = 0.9 - t * 0.42;
  return `oklch(${luz.toFixed(3)} 0.08 245)`;
}

export function MapaMunicipios({
  caminhos,
  municipios,
  semContorno,
  referencias,
}: {
  caminhos: CaminhoMunicipio[];
  municipios: MunicipioNoMapa[];
  semContorno: string[];
  referencias: Referencias;
}) {
  const [chave, setChave] = useState<Chave>("infantil");
  const [ativo, setAtivo] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const campo = useRef<HTMLInputElement>(null);

  // Com a internet lenta, a pessoa digita antes de o mapa funcionar. Assim que ele funciona, lê o que já está no campo.
  useEffect(() => {
    if (campo.current?.value) campo.current.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  }, []);
  const porId = useMemo(() => new Map(municipios.map((municipio) => [municipio.id, municipio])), [municipios]);
  const achados = useMemo(() => {
    const termo = normalizar(busca);
    if (termo.length < 2) return [];
    return municipios
      .filter((municipio) => normalizar(municipio.nome).includes(termo))
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
      .slice(0, 6);
  }, [busca, municipios]);
  const { viewBox, ilha } = useMemo(() => quadroDoMapa(caminhos), [caminhos]);
  const idsAchados = new Set(achados.map((municipio) => municipio.id));
  const valores = municipios.map((municipio) => valorDoMapa(municipio, chave)).filter((valor): valor is number => valor !== null);
  const minimo = valores.length ? Math.min(...valores) : 0;
  const maximo = valores.length ? Math.max(...valores) : 0;
  const destacado = municipios.find((municipio) => municipio.id === ativo) ?? null;

  return (
    // Fora da tradução do navegador: ela troca os textos por cópias, e o número antigo ficaria na tela.
    <div translate="no" className="flex flex-col gap-3">
      <label className="flex max-w-md flex-col gap-1 text-sm">
        Encontrar município
        <Input
          ref={campo}
          value={busca}
          onFocus={(evento) => setBusca(evento.target.value)}
          onChange={(evento) => setBusca(evento.target.value)}
          placeholder="Digite o nome da cidade"
          className="h-11 bg-card"
        />
      </label>
      {achados.length > 0 ? (
        <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
          {achados.map((municipio) => (
            <li key={municipio.id}>
              <Link
                href={`/municipio/${municipio.id}`}
                className="flex items-center justify-between gap-3 px-4 py-2 text-sm hover:bg-muted"
                {...aoApontar((apontado) => setAtivo(apontado ? municipio.id : null))}
                onFocus={() => setAtivo(municipio.id)}
                onBlur={() => setAtivo(null)}
              >
                <span>{municipio.nome}</span>
                <span className="text-muted-foreground">{texto(municipio, chave).replace(`${municipio.nome}: `, "")}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Indicador do mapa municipal">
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
          {INDICADORES.find((item) => item.chave === chave)?.rotulo} em {chave === "leitos" || chave === "aps" ? referencias[chave] : "2025"}.
        </strong>{" "}
        {chave === "neonatal" ? "São as mortes nos primeiros 28 dias de vida. " : ""}
        {chave === "infantil" || chave === "neonatal"
          ? "A cor mais escura marca a taxa maior. A cidade com menos de 300 nascidos vivos fica em cinza."
          : chave === "leitos"
            ? "A cor mais escura marca mais leitos do SUS por mil habitantes. O leito conta no município do hospital."
            : "A cor mais escura marca onde as equipes podem atender a maior parte da população. É a capacidade, e não quem foi atendido. Pode passar de 100%."}
      </p>
      <LinhaDoMapa
        dica="Toque em um município, use o teclado ou busque pelo nome."
        texto={destacado && texto(destacado, chave)}
        possiveis={municipios.map((municipio) => texto(municipio, chave))}
      />
      {/* Um estado pode ter centenas de cidades no mapa, e cada uma é uma parada da tecla Tab. */}
      <a
        href="#depois-do-mapa"
        className="sr-only focus:not-sr-only focus:self-start focus:rounded-lg focus:bg-card focus:px-3 focus:py-2 focus:text-sm"
      >
        Pular o mapa
      </a>
      <div className="mx-auto w-full max-w-[560px] rounded-xl bg-card p-3 ring-1 ring-foreground/10">
        <svg
          viewBox={viewBox}
          role="group"
          aria-label="Mapa dos municípios do estado"
          className="mx-auto block h-auto max-h-[520px] w-full max-w-[520px]"
        >
          {ilha ? (
            <rect x={ilha.x} y={ilha.y} width={ilha.largura} height={ilha.altura} rx={3} className="fill-none stroke-muted-foreground" strokeWidth={0.6} />
          ) : null}
          {caminhos.map((caminho) => {
            const municipio = porId.get(caminho.id);
            if (!municipio) return null;
            return (
              <a
                key={municipio.id}
                href={caminhoInterno(`/municipio/${municipio.id}`)}
                aria-label={texto(municipio, chave)}
                {...aoApontar((apontado) => setAtivo(apontado ? municipio.id : null))}
                onFocus={() => setAtivo(municipio.id)}
                onBlur={() => setAtivo(null)}
              >
                <path
                  d={caminho.d}
                  transform={caminho.id === NORONHA ? ilha?.mover : undefined}
                  vectorEffect="non-scaling-stroke"
                  fill={cor(valorDoMapa(municipio, chave), minimo, maximo)}
                  stroke={ativo === municipio.id || idsAchados.has(municipio.id) ? "oklch(0.35 0.08 245)" : "oklch(0.99 0.005 245)"}
                  strokeWidth={ativo === municipio.id || idsAchados.has(municipio.id) ? 1.8 : 0.4}
                />
              </a>
            );
          })}
        </svg>
        <span id="depois-do-mapa" className="block scroll-mt-36" />
        {valores.length > 0 ? (
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <span>{decimal(minimo, chave === "leitos" ? 2 : 1)}</span>
            <span className="h-2 flex-1 rounded-full bg-gradient-to-r from-[oklch(0.90_0.08_245)] to-[oklch(0.48_0.08_245)]" />
            <span>{decimal(maximo, chave === "leitos" ? 2 : 1)}</span>
          </div>
        ) : null}
      </div>
      {ilha ? <p className="text-sm text-muted-foreground">Fernando de Noronha aparece no quadrinho, maior e mais perto da costa do que é.</p> : null}
      {semContorno.length > 0 ? (
        <p className="text-sm text-muted-foreground">
          {semContorno.join(", ")} ainda não aparece no contorno municipal do IBGE. A página da cidade continua disponível pela busca.
        </p>
      ) : null}
    </div>
  );
}
