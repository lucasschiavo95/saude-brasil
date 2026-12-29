import { TabelasInternacoes } from "@/components/tabelas-internacoes";
import {
  gruposDeInternacao,
  mediaDePermanencia,
  mortalidadeHospitalar,
  type LugarInternacoes,
} from "@/lib/internacoes";

export function QuadroInternacoes({
  lugar,
  ...resto
}: {
  lugar: LugarInternacoes;
  populacao: number | null;
  titulo: string;
  nome: string;
  subtitulo?: boolean;
}) {
  return (
    <TabelasInternacoes
      {...resto}
      lugar={{
        internacoes_2024: lugar.internacoes_2024,
        internacoes_2025: lugar.internacoes_2025,
        obitos_2025: lugar.obitos_2025,
        valor_2025: lugar.valor_2025,
      }}
      permanencia={mediaDePermanencia(lugar, 2025)}
      mortalidade={mortalidadeHospitalar(lugar, 2025)}
      grupos={gruposDeInternacao(lugar, 2025)}
    />
  );
}
