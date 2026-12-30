import { Indicador } from "@/components/indicador";
import { painel } from "@/lib/dados";
import { mesPorExtenso, decimal, fraseVariacao, inteiro, margemDaTaxa, quantidade, taxaEmPalavras, textoCoberturaAps } from "@/lib/formato";
import type { Brasil, Estado, Municipio } from "@/lib/tipos";

/**
 * Ano dos nascimentos e das mortes. Escolhe o número e também aparece no texto: se mudar aqui e faltar o dado do ano novo,
 * a conferência de tipos acusa.
 */
const ANO = 2025;
const ANTERIOR = 2024;

function equipes(total: number): string {
  if (total === 0) return "Não há equipe de Saúde da Família no relatório.";
  return `${total === 1 ? "É" : "São"} ${quantidade(total, "equipe", "equipes")} de Saúde da Família.`;
}

/** Os cinco números principais de um lugar, com a mortalidade infantil em destaque. */
export function QuadroIndicadores({
  lugar,
  referencia,
  poucos = false,
}: {
  lugar: Brasil | Estado | Municipio;
  /** Lugar maior, para dar a medida: o estado para a cidade, o Brasil para o estado. */
  referencia?: { onde: string; tmi: number | null; tmn: number | null };
  /** Com poucos nascimentos, o cartão mostra os óbitos no lugar da taxa. */
  poucos?: boolean;
}) {
  const nascidos = `${inteiro(lugar[`nascidos_${ANO}`])} nascidos vivos`;
  const mes = mesPorExtenso(painel.brasil.leitos_competencia);
  const mesAps = mesPorExtenso(painel.brasil.aps_competencia);
  const doMunicipio = "id" in lugar;
  const margem = margemDaTaxa(lugar[`obitos_infantis_${ANO}`], lugar[`nascidos_${ANO}`]);

  function numero(taxa: number | null, obitos: number) {
    if (!lugar[`nascidos_${ANO}`]) return { valor: "—" };
    if (poucos) return { valor: inteiro(obitos), unidade: obitos === 1 ? "óbito" : "óbitos" };
    return { valor: decimal(taxa, 1), unidade: "por mil nascidos vivos" };
  }
  function comparado(nome: string, taxa: number | null | undefined) {
    return referencia && taxa ? ` ${referencia.onde}, a taxa ${nome} foi ${decimal(taxa, 1)}.` : "";
  }
  const taxaCorrespondente = (taxa: number | null) => (poucos && taxa !== null ? ` A taxa correspondente é ${decimal(taxa, 1)} por mil.` : "");

  // Com poucos nascimentos, a taxa em palavras daria uma impressão errada.
  const emPalavras = (taxa: number | null, idade: string) => {
    const frase = poucos ? null : taxaEmPalavras(taxa, idade, ANO);
    return frase ? `${frase} ` : "";
  };

  return (
    <section id="numeros" className="grid scroll-mt-36 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Indicador
        destaque
        preliminar
        titulo={`Mortalidade infantil em ${ANO}`}
        {...numero(lugar[`tmi_${ANO}`], lugar[`obitos_infantis_${ANO}`])}
        detalhe={`${poucos ? "Mortes" : `${quantidade(lugar[`obitos_infantis_${ANO}`], "óbito", "óbitos")}`} de menores de 1 ano, entre ${nascidos}.${poucos ? taxaCorrespondente(lugar[`tmi_${ANO}`]) : ` ${fraseVariacao(lugar[`tmi_${ANO}`], lugar[`tmi_${ANTERIOR}`], ANTERIOR) ?? ""}`}${comparado("infantil", referencia?.tmi)}`}
        comoLer={`${emPalavras(lugar[`tmi_${ANO}`], "1 ano")}A taxa divide as mortes de menores de 1 ano pelos nascidos vivos e multiplica por mil. ${margem ?? ""} Usa o registro do ano, sem corrigir o que deixou de ser registrado.`}
        ancora="mortalidade-infantil"
        fontes={["sim", "sinasc"]}
      />
      <Indicador
        preliminar
        titulo={`Mortalidade neonatal em ${ANO}`}
        {...numero(lugar[`tmn_${ANO}`], lugar[`obitos_neonatais_${ANO}`])}
        detalhe={`${poucos ? "Mortes" : quantidade(lugar[`obitos_neonatais_${ANO}`], "óbito", "óbitos")} nos primeiros 28 dias de vida.${taxaCorrespondente(lugar[`tmn_${ANO}`])}${comparado("neonatal", referencia?.tmn)}`}
        comoLer={`Depois dos 28 dias, até completar 1 ano, ${lugar[`obitos_pos_neonatais_${ANO}`] === 0 ? "não houve óbito" : `houve ${quantidade(lugar[`obitos_pos_neonatais_${ANO}`], "óbito", "óbitos")}`}. As duas faixas somam a mortalidade infantil.`}
        ancora="mortalidade-neonatal"
        fontes={["sim", "sinasc"]}
      />
      <Indicador
        preliminar
        titulo={`Menores de 5 anos em ${ANO}`}
        {...numero(lugar[`tm5_${ANO}`], lugar[`obitos_menores5_${ANO}`])}
        detalhe={`${poucos ? "Mortes" : quantidade(lugar[`obitos_menores5_${ANO}`], "óbito", "óbitos")} de crianças de 0 a 4 anos.${taxaCorrespondente(lugar[`tm5_${ANO}`])}`}
        comoLer={`${emPalavras(lugar[`tm5_${ANO}`], "5 anos")}A conta inclui os menores de 1 ano e também divide pelos nascidos vivos do ano.`}
        ancora="mortalidade-infantil"
        fontes={["sim", "sinasc"]}
      />
      <Indicador
        titulo="Leitos do SUS"
        valor={decimal(lugar.leitos_sus_por_mil, 2)}
        unidade="por mil habitantes"
        detalhe={
          lugar.leitos_sus === 0
            ? `Nenhum leito do SUS cadastrado em ${mes}. Moradores podem se internar em outra cidade.`
            : `${quantidade(lugar.leitos_sus, "leito", "leitos")} do SUS em ${mes}, de ${inteiro(lugar.leitos_existentes)} no total.`
        }
        comoLer="Divide os leitos pela população. O leito conta no município do hospital, que também atende quem mora fora."
        ancora="leitos"
        fontes={["leitos", "populacao"]}
      />
      <Indicador
        titulo="Atenção primária"
        valor={lugar.aps_cobertura === null ? "—" : `${decimal(lugar.aps_cobertura, 1)}%`}
        unidade={lugar.aps_cobertura === null ? undefined : "de cobertura potencial"}
        detalhe={
          lugar.aps_cobertura === null
            ? `Sem dado de cobertura em ${mesAps}.`
            : `Quantas pessoas as equipes podiam atender em ${mesAps}, em relação à população.${doMunicipio && lugar.aps_esf !== null ? ` ${equipes(lugar.aps_esf)}` : ""}`
        }
        comoLer={textoCoberturaAps(painel.brasil.aps_competencia)}
        ancora="atencao-primaria"
        fontes={["aps"]}
      />
    </section>
  );
}
