"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/components/link";
import type { Referencias } from "@/components/tabela-comparacao";
import { useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { normalizar } from "@/lib/busca";
import { decimal, inteiro, reais } from "@/lib/formato";
import { formatar } from "@/lib/indicadores";

type Linha = {
  id: string;
  nome: string;
  uf: string;
  populacao: number | null;
  nascidos_2025: number;
  obitos_infantis_2025: number;
  obitos_neonatais_2025: number;
  tmi_2025: number | null;
  tmn_2025: number | null;
  leitos_sus_por_mil: number | null;
  aps_cobertura: number | null;
  gasto_por_habitante_2025: number | null;
};

const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];
const ORDENS = ["nome", "mortalidade", "neonatal", "leitos", "aps", "populacao", "gasto"] as const;
const PAGINA = 40;
const GUARDADA = "lista-municipios";

type Posicao = { endereco: string; limite: number; altura: number };

/** Onde a pessoa estava na lista, se ela chegou aqui pelo botão de voltar ou recarregando a página. */
function posicaoGuardada(): Posicao | null {
  const [entrada] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (entrada?.type !== "back_forward" && entrada?.type !== "reload") return null;
  try {
    const posicao = JSON.parse(sessionStorage.getItem(GUARDADA) ?? "null") as Posicao | null;
    return posicao?.endereco === window.location.pathname + window.location.search ? posicao : null;
  } catch {
    return null;
  }
}

function taxaVisivel(municipio: Linha, neonatal: boolean): string {
  if (municipio.nascidos_2025 < 300) return "poucos nascimentos";
  const taxa = neonatal ? municipio.tmn_2025 : municipio.tmi_2025;
  return `${decimal(taxa, 1)} por mil nascidos vivos`;
}

export function ListaMunicipios({ municipios, referencias }: { municipios: Linha[]; referencias: Referencias }) {
  const parametros = useSearchParams();
  const ufInicial = parametros.get("uf")?.toUpperCase() ?? "todos";
  const ordemInicial = parametros.get("ordem") ?? "nome";
  const [termo, setTermo] = useState(parametros.get("q") ?? "");
  const [uf, setUf] = useState(UFS.includes(ufInicial) ? ufInicial : "todos");
  const [ordem, setOrdem] = useState(ORDENS.includes(ordemInicial as (typeof ORDENS)[number]) ? ordemInicial : "nome");
  const [limite, setLimite] = useState(PAGINA);
  const consultaEscrita = useRef<string | null>(null);
  const voltarPara = useRef<Posicao | null>(null);

  useEffect(() => {
    const consulta = parametros.toString();
    if (consultaEscrita.current === consulta) return;
    const ufParam = parametros.get("uf")?.toUpperCase() ?? "todos";
    const ordemParam = parametros.get("ordem") ?? "nome";
    setUf(UFS.includes(ufParam) ? ufParam : "todos");
    setOrdem(ORDENS.includes(ordemParam as (typeof ORDENS)[number]) ? ordemParam : "nome");
    setTermo(parametros.get("q") ?? "");
    setLimite(PAGINA);
  }, [parametros]);

  // A lista só existe depois que a página carrega, tarde demais para o navegador descer até ela sozinho.
  useEffect(() => {
    if (window.location.hash === "#lista") document.getElementById("lista")?.scrollIntoView();
    // Pelo mesmo motivo, quem volta de uma cidade cairia no começo da lista.
    voltarPara.current = posicaoGuardada();
    if (voltarPara.current) setLimite(voltarPara.current.limite);
  }, []);

  useEffect(() => {
    if (voltarPara.current && limite >= voltarPara.current.limite) {
      window.scrollTo({ top: voltarPara.current.altura, behavior: "instant" });
      voltarPara.current = null;
    }
    const guardar = () => {
      const posicao: Posicao = { endereco: window.location.pathname + window.location.search, limite, altura: window.scrollY };
      try {
        sessionStorage.setItem(GUARDADA, JSON.stringify(posicao));
      } catch {
        // Sem acesso à memória do navegador, a lista abre do começo.
      }
    };
    window.addEventListener("pagehide", guardar);
    return () => window.removeEventListener("pagehide", guardar);
  }, [limite]);

  useEffect(() => {
    const proximos = new URLSearchParams();
    if (uf !== "todos") proximos.set("uf", uf);
    if (termo.trim()) proximos.set("q", termo.trim());
    if (ordem !== "nome") proximos.set("ordem", ordem);
    const consulta = proximos.toString();
    consultaEscrita.current = consulta;
    const url = new URL(window.location.href);
    url.search = consulta;
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [ordem, termo, uf]);

  const linhas = useMemo(() => {
    const busca = normalizar(termo);
    const filtradas = municipios.filter((municipio) => {
      if (uf !== "todos" && municipio.uf !== uf) return false;
      if (busca && !normalizar(municipio.nome).includes(busca)) return false;
      return true;
    });
    return filtradas.sort((a, b) => {
      if (ordem === "mortalidade") {
        const taxaA = a.nascidos_2025 >= 300 ? (a.tmi_2025 ?? -1) : -1;
        const taxaB = b.nascidos_2025 >= 300 ? (b.tmi_2025 ?? -1) : -1;
        return taxaB - taxaA;
      }
      if (ordem === "neonatal") {
        const taxaA = a.nascidos_2025 >= 300 ? (a.tmn_2025 ?? -1) : -1;
        const taxaB = b.nascidos_2025 >= 300 ? (b.tmn_2025 ?? -1) : -1;
        return taxaB - taxaA;
      }
      if (ordem === "leitos") return (b.leitos_sus_por_mil ?? -1) - (a.leitos_sus_por_mil ?? -1);
      if (ordem === "aps") return (b.aps_cobertura ?? -1) - (a.aps_cobertura ?? -1);
      if (ordem === "populacao") return (b.populacao ?? -1) - (a.populacao ?? -1);
      if (ordem === "gasto") return (b.gasto_por_habitante_2025 ?? -1) - (a.gasto_por_habitante_2025 ?? -1);
      return a.nome.localeCompare(b.nome, "pt-BR");
    });
  }, [municipios, termo, uf, ordem]);

  const visiveis = linhas.slice(0, limite);
  const neonatal = ordem === "neonatal";

  return (
    // Fora da tradução do navegador: ela troca os textos por cópias, e o número antigo ficaria na tela.
    <div id="lista" translate="no" className="flex scroll-mt-36 flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm">
          Nome
          <Input
            value={termo}
            onChange={(evento) => {
              setTermo(evento.target.value);
              setLimite(PAGINA);
            }}
            placeholder="Filtrar pelo nome"
            className="h-11 bg-card"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Estado
          <select
            className="h-11 rounded-lg border border-input bg-card px-2.5 text-sm text-foreground pointer-coarse:text-base"
            value={uf}
            onChange={(evento) => {
              setUf(evento.target.value);
              setLimite(PAGINA);
            }}
          >
            <option value="todos">Todos os estados</option>
            {UFS.map((sigla) => (
              <option key={sigla} value={sigla}>
                {sigla}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Ordenar por
          <select
            className="h-11 rounded-lg border border-input bg-card px-2.5 text-sm text-foreground pointer-coarse:text-base"
            value={ordem}
            onChange={(evento) => {
              setOrdem(evento.target.value);
              setLimite(PAGINA);
            }}
          >
            <option value="nome">Ordem alfabética</option>
            <option value="mortalidade">Maior mortalidade infantil</option>
            <option value="neonatal">Maior mortalidade neonatal</option>
            <option value="leitos">Mais leitos do SUS por mil habitantes</option>
            <option value="aps">Maior cobertura da atenção primária</option>
            <option value="populacao">Maior população</option>
            <option value="gasto">Maior gasto da prefeitura por habitante</option>
          </select>
        </label>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {linhas.length === 1 ? "1 município nesta lista." : `${inteiro(linhas.length)} municípios nesta lista.`}
        {linhas.length > visiveis.length ? ` Mostrando ${inteiro(visiveis.length)}.` : ""}
      </p>
      <p className="text-sm text-muted-foreground">
        Leitos de {referencias.leitos} e atenção primária de {referencias.aps}. Os outros números são de 2025.
      </p>
      {linhas.length === 0 ? (
        <p className="rounded-xl bg-card px-4 py-8 text-center text-muted-foreground ring-1 ring-foreground/10">
          Nenhum município encontrado com esse filtro.
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-3 md:hidden">
            {visiveis.map((municipio) => (
              <li key={municipio.id} className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
                <Link href={`/municipio/${municipio.id}`} className="font-medium hover:underline">
                  {municipio.nome}
                </Link>
                <span className="ml-2 text-sm text-muted-foreground">{municipio.uf}</span>
                <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <dt className="text-muted-foreground">{neonatal ? "Mortalidade neonatal" : "Mortalidade infantil"}</dt>
                    <dd>{taxaVisivel(municipio, neonatal)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Óbitos infantis</dt>
                    <dd>{inteiro(municipio.obitos_infantis_2025)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Óbitos nos primeiros 28 dias</dt>
                    <dd>{inteiro(municipio.obitos_neonatais_2025)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Nascidos vivos</dt>
                    <dd>{inteiro(municipio.nascidos_2025)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Leitos do SUS por mil</dt>
                    <dd>{decimal(municipio.leitos_sus_por_mil, 2)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Atenção primária</dt>
                    <dd>{formatar(municipio.aps_cobertura, "percentual")}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">População</dt>
                    <dd>{inteiro(municipio.populacao)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Gasto por habitante</dt>
                    <dd>{reais(municipio.gasto_por_habitante_2025)}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10 md:block" tabIndex={0} role="region" aria-label="Tabela dos municípios">
            <table className="w-full min-w-[920px] text-sm">
              <thead className="text-left text-muted-foreground">
                <tr className="border-b">
                  <th scope="col" className="sticky left-0 bg-card px-4 py-3 font-medium">Município</th>
                  <th scope="col" className="px-4 py-3 font-medium">População</th>
                  <th scope="col" className="px-4 py-3 font-medium">Óbitos infantis</th>
                  <th scope="col" className="px-4 py-3 font-medium">Óbitos neonatais</th>
                  <th scope="col" className="px-4 py-3 font-medium">Nascidos vivos</th>
                  <th scope="col" className="px-4 py-3 font-medium">{neonatal ? "Taxa neonatal por mil nascidos vivos" : "Taxa por mil nascidos vivos"}</th>
                  <th scope="col" className="px-4 py-3 font-medium">Leitos do SUS por mil</th>
                  <th scope="col" className="px-4 py-3 font-medium">Atenção primária</th>
                  <th scope="col" className="px-4 py-3 font-medium">Gasto / hab.</th>
                </tr>
              </thead>
              <tbody>
                {visiveis.map((municipio) => (
                  <tr key={municipio.id} className="border-b last:border-0">
                    <th scope="row" className="sticky left-0 bg-card px-4 py-3 text-left font-normal">
                      <Link href={`/municipio/${municipio.id}`} className="font-medium hover:underline">
                        {municipio.nome}
                      </Link>
                      <span className="ml-2 text-muted-foreground">{municipio.uf}</span>
                    </th>
                    <td className="px-4 py-3">{inteiro(municipio.populacao)}</td>
                    <td className="px-4 py-3">{inteiro(municipio.obitos_infantis_2025)}</td>
                    <td className="px-4 py-3">{inteiro(municipio.obitos_neonatais_2025)}</td>
                    <td className="px-4 py-3">{inteiro(municipio.nascidos_2025)}</td>
                    <td className="px-4 py-3">{taxaVisivel(municipio, neonatal)}</td>
                    <td className="px-4 py-3">{decimal(municipio.leitos_sus_por_mil, 2)}</td>
                    <td className="px-4 py-3">{formatar(municipio.aps_cobertura, "percentual")}</td>
                    <td className="px-4 py-3">{reais(municipio.gasto_por_habitante_2025)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {linhas.length > visiveis.length && (
            <button
              type="button"
              className="min-h-11 self-start rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              onClick={() => setLimite((atual) => atual + PAGINA)}
            >
              Mostrar mais municípios
            </button>
          )}
        </>
      )}
    </div>
  );
}
