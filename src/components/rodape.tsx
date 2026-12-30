import { Link } from "@/components/link";
import { painel } from "@/lib/dados";
import {
  atualizacaoChikungunya,
  atualizacaoDengue,
  atualizacaoVital2025,
  atualizacaoZika,
  repositorio,
} from "@/lib/fontes";

export function Rodape() {
  const data = new Date(`${painel.gerado_em}T00:00:00`).toLocaleDateString("pt-BR");
  const mesmoDia = atualizacaoDengue === atualizacaoChikungunya && atualizacaoDengue === atualizacaoZika;
  const arboviroses = mesmoDia
    ? `dengue, chikungunya e zika foram atualizados em ${atualizacaoDengue}`
    : `dengue foram atualizados em ${atualizacaoDengue}, os de chikungunya em ${atualizacaoChikungunya} e os de zika em ${atualizacaoZika}`;
  return (
    <footer className="mt-auto border-t border-border/80">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground">
        <p>
          Painel independente, sem vínculo com o governo. Números de fontes oficiais: Ministério da Saúde, IBGE e Tesouro Nacional. A base deste painel foi montada em {data}.
          {" "}
          <Link href="/metodologia" className="underline underline-offset-2 hover:text-foreground">
            Como ler e de onde vem cada número
          </Link>
          {" · "}
          <Link href="/metodologia#quem-faz" className="underline underline-offset-2 hover:text-foreground">
            Quem faz
          </Link>
        </p>
        <p>
          Mortalidade infantil municipal usa registros do SIM e do Sinasc, sem a correção de sub-registro da Ripsa.
          Os arquivos de óbitos e nascimentos de 2025 foram atualizados em {atualizacaoVital2025}. Os dados de {arboviroses}.
          As internações são as processadas em 2024 e em 2025. Esses arquivos ainda podem ser revistos.
        </p>
        <p>
          <a href={repositorio} className="underline underline-offset-2 hover:text-foreground" target="_blank" rel="noreferrer">
            Arquivos de origem e contas no repositório
          </a>
        </p>
      </div>
    </footer>
  );
}
