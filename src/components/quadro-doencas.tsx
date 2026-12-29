import { TabelasDoencas } from "@/components/tabelas-doencas";
import { avisoCausas } from "@/lib/avisos";
import { catalogoSinan, causasOrdenadas, type LugarDoencas } from "@/lib/doencas";

export function QuadroDoencas({
  lugar,
  ...resto
}: {
  lugar: LugarDoencas;
  populacao: number | null;
  titulo: string;
  nome: string;
  uf?: string;
  subtitulo?: boolean;
  aberto?: boolean;
}) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { causas_2024, causas_2025, ...numeros } = lugar;
  return (
    <TabelasDoencas
      {...resto}
      lugar={numeros}
      causas={causasOrdenadas(lugar, 2025)}
      avisoCausas={avisoCausas(causas_2025.mal_definidas, lugar.obitos_2025)}
      catalogo={catalogoSinan}
    />
  );
}
