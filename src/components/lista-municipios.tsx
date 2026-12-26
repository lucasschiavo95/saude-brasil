"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { decimal, inteiro, reais, semAcento } from "@/lib/formato";

type Linha = {
  id: string;
  nome: string;
  uf: string;
  populacao: number | null;
  nascidos_2025: number;
  obitos_infantis_2025: number;
  tmi_2025: number | null;
  leitos_sus_por_mil: number | null;
  aps_cobertura: number | null;
  gasto_por_habitante_2025: number | null;
};

const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

export function ListaMunicipios({ municipios }: { municipios: Linha[] }) {
  const parametros = useSearchParams();
  const ufInicial = parametros.get("uf")?.toUpperCase() ?? "todos";
  const [termo, setTermo] = useState("");
  const [uf, setUf] = useState(UFS.includes(ufInicial) ? ufInicial : "todos");
  const [ordem, setOrdem] = useState("nome");

  const linhas = useMemo(() => {
    const busca = semAcento(termo.trim());
    const filtradas = municipios.filter((municipio) => {
      if (uf !== "todos" && municipio.uf !== uf) return false;
      if (busca && !semAcento(municipio.nome).includes(busca)) return false;
      return true;
    });
    return filtradas.sort((a, b) => {
      if (ordem === "mortalidade") {
        const taxaA = a.nascidos_2025 >= 300 ? (a.tmi_2025 ?? -1) : -1;
        const taxaB = b.nascidos_2025 >= 300 ? (b.tmi_2025 ?? -1) : -1;
        return taxaB - taxaA;
      }
      if (ordem === "leitos") return (b.leitos_sus_por_mil ?? -1) - (a.leitos_sus_por_mil ?? -1);
      if (ordem === "gasto") return (b.gasto_por_habitante_2025 ?? -1) - (a.gasto_por_habitante_2025 ?? -1);
      return a.nome.localeCompare(b.nome, "pt-BR");
    });
  }, [municipios, termo, uf, ordem]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 md:grid-cols-3">
        <Input
          value={termo}
          onChange={(evento) => setTermo(evento.target.value)}
          placeholder="Filtrar pelo nome"
          aria-label="Filtrar município pelo nome"
        />
        <select
          className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
          value={uf}
          onChange={(evento) => setUf(evento.target.value)}
          aria-label="Filtrar por estado"
        >
          <option value="todos">Todos os estados</option>
          {UFS.map((sigla) => (
            <option key={sigla} value={sigla}>
              {sigla}
            </option>
          ))}
        </select>
        <select
          className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
          value={ordem}
          onChange={(evento) => setOrdem(evento.target.value)}
          aria-label="Ordenar municípios"
        >
          <option value="nome">Ordem alfabética</option>
          <option value="mortalidade">Maior mortalidade infantil</option>
          <option value="leitos">Mais leitos SUS por mil</option>
          <option value="gasto">Maior gasto da prefeitura por habitante</option>
        </select>
      </div>
      <p className="text-sm text-muted-foreground">
        {linhas.length === 1 ? "1 município nesta lista." : `${inteiro(linhas.length)} municípios nesta lista.`}
      </p>
      {linhas.length === 0 ? (
        <p className="rounded-xl bg-card px-4 py-8 text-center text-muted-foreground ring-1 ring-foreground/10">
          Nenhum município encontrado com esse filtro.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th className="px-4 py-3 font-medium">Município</th>
                <th className="px-4 py-3 font-medium">População</th>
                <th className="px-4 py-3 font-medium">Óbitos infantis</th>
                <th className="px-4 py-3 font-medium">Taxa</th>
                <th className="px-4 py-3 font-medium">Leitos SUS / mil</th>
                <th className="px-4 py-3 font-medium">Atenção primária</th>
                <th className="px-4 py-3 font-medium">Gasto / hab.</th>
              </tr>
            </thead>
            <tbody>
              {linhas.slice(0, 200).map((municipio) => (
                <tr key={municipio.id} className="border-b last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/municipio/${municipio.id}`} className="font-medium hover:underline">
                      {municipio.nome}
                    </Link>
                    <span className="ml-2 text-muted-foreground">{municipio.uf}</span>
                  </td>
                  <td className="px-4 py-3">{inteiro(municipio.populacao)}</td>
                  <td className="px-4 py-3">{inteiro(municipio.obitos_infantis_2025)}</td>
                  <td className="px-4 py-3">
                    {municipio.nascidos_2025 >= 300 ? decimal(municipio.tmi_2025, 1) : "poucos nascimentos"}
                  </td>
                  <td className="px-4 py-3">{decimal(municipio.leitos_sus_por_mil, 2)}</td>
                  <td className="px-4 py-3">{decimal(municipio.aps_cobertura, 1)}%</td>
                  <td className="px-4 py-3">{reais(municipio.gasto_por_habitante_2025)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {linhas.length > 200 && (
            <p className="px-4 py-3 text-sm text-muted-foreground">
              A tabela mostra os 200 primeiros desta ordem. Use o nome ou o estado para achar os demais.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
