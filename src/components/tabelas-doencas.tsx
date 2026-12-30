"use client";

// Componente de cliente para o HTML exportado levar só os números, e não a árvore inteira de novo.
import { Aviso } from "@/components/aviso";
import { BarrasPartes } from "@/components/barras-partes";
import { Expandir } from "@/components/expandir";
import { Fonte } from "@/components/fonte";
import { Link } from "@/components/link";
import { Situacao } from "@/components/situacao";
import type { CatalogoSinan, DoencaSinan, GrupoCausa, IndicadoresSinan, LugarDoencas } from "@/lib/doencas";
import { avisoArboviroses } from "@/lib/avisos";
import { decimal, inteiro, periodoAte, porCemMil } from "@/lib/formato";

function avisosDaDoenca(doenca: DoencaSinan, indicadores: IndicadoresSinan): string[] {
  const avisos = [];
  if (doenca.sem_amazonia) {
    avisos.push(
      indicadores.notificacoes_2025 === null
        ? "Aqui a malária é notificada no Sivep-Malária, que não entra neste painel."
        : "Só notificações do Sinan, fora da região amazônica, onde fica quase toda a malária do país.",
    );
  }
  if (doenca.mes_final_2025) {
    const periodo = periodoAte(doenca.mes_final_2025);
    avisos.push(
      `2025 vai de ${periodo}. No mesmo período de 2024: ${inteiro(indicadores.notificacoes_2024_periodo)}.`,
    );
  }
  if (doenca.obito_qualquer_causa) avisos.push("Óbito durante o tratamento, por qualquer causa.");
  return avisos;
}

export function TabelasDoencas({
  lugar,
  causas,
  catalogo,
  populacao,
  titulo,
  nome,
  uf,
  avisoCausas,
  subtitulo = false,
  aberto = false,
}: {
  lugar: Omit<LugarDoencas, "causas_2024" | "causas_2025">;
  causas: { grupo: GrupoCausa; obitos: number }[];
  catalogo: CatalogoSinan;
  populacao: number | null;
  titulo: string;
  /** Nome do lugar na imagem e na tabela baixadas. */
  nome: string;
  uf?: string;
  avisoCausas: string | null;
  subtitulo?: boolean;
  /** Mostra as outras doenças notificadas já abertas. */
  aberto?: boolean;
}) {
  const Titulo = subtitulo ? "h3" : "h2";
  const avisoUf = avisoArboviroses(uf);
  const incidencia = porCemMil(lugar.dengue_provaveis_2025, populacao);
  const arboviroses = [
    {
      nome: "Chikungunya",
      casos_2024: lugar.chikungunya_provaveis_2024,
      casos_2025: lugar.chikungunya_provaveis_2025,
      confirmados_2025: lugar.chikungunya_confirmados_2025,
      obitos_2025: lugar.chikungunya_obitos_2025,
    },
    {
      nome: "Zika",
      casos_2024: lugar.zika_provaveis_2024,
      casos_2025: lugar.zika_provaveis_2025,
      confirmados_2025: lugar.zika_confirmados_2025,
      obitos_2025: lugar.zika_obitos_2025,
    },
  ];
  const outrasDoencas = catalogo.sinan_doencas.map((doenca) => {
    const indicadores = lugar.sinan[doenca.id];
    return {
      doenca,
      indicadores,
      avisos: avisosDaDoenca(doenca, indicadores),
      // Sem taxa para ano incompleto: ela pareceria menor do que é.
      taxaNotificacoes:
        indicadores.notificacoes_2025 === null || doenca.mes_final_2025
          ? null
          : porCemMil(indicadores.notificacoes_2025, populacao),
    };
  });

  const hiv = lugar.sinan_hiv_aids;
  const periodoHiv = periodoAte(catalogo.sinan_hiv_aids_metadados.mes_final_2024);
  const seriesHiv = [
    { nome: "HIV", ano2023: hiv.hiv_2023, periodo2023: hiv.hiv_2023_periodo, periodo2024: hiv.hiv_2024_periodo },
    { nome: "Aids, registrada no Sinan", ano2023: hiv.aids_2023, periodo2023: hiv.aids_2023_periodo, periodo2024: hiv.aids_2024_periodo },
  ];

  return (
    <section className="flex flex-col gap-4">
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Titulo className="font-heading text-2xl">{titulo}</Titulo>
          <Situacao tipo="Preliminar" />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Casos e mortes contam na cidade onde a pessoa morava. A causa da morte é a doença ou o acidente que deu início ao
          que levou à morte. Perdas antes do nascimento não entram.{" "}
          <Link href="/metodologia" className="underline underline-offset-2 hover:text-foreground">
            Como ler estas contas
          </Link>
        </p>
      </div>
      {avisoUf ? <Aviso texto={avisoUf} ancora="arboviroses" /> : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Casos prováveis de dengue em 2025</p>
          <p className="font-heading text-2xl">{inteiro(lugar.dengue_provaveis_2025)}</p>
          <p className="text-sm text-muted-foreground">
            {incidencia === null ? "Sem população para a taxa" : `${decimal(incidencia, 1)} por 100 mil habitantes`}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">Suspeitas registradas e não descartadas, incluindo as confirmadas.</p>
        </div>
        <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Casos prováveis em 2024</p>
          <p className="font-heading text-2xl">{inteiro(lugar.dengue_provaveis_2024)}</p>
        </div>
        <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Dengue confirmada em 2025</p>
          <p className="font-heading text-2xl">{inteiro(lugar.dengue_confirmados_2025)}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Por exame ou pela avaliação dos sintomas e da situação local.
          </p>
        </div>
        <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Óbitos por dengue em 2025</p>
          <p className="font-heading text-2xl">{inteiro(lugar.dengue_obitos_2025)}</p>
          <p className="text-sm text-muted-foreground">
            Sinais de alarme ou dengue grave: {inteiro(lugar.dengue_alarme_ou_grave_2025)}
          </p>
        </div>
      </div>
      <Fonte itens={["dengue", "populacao"]} />
      <div id="causas" className="flex scroll-mt-36 flex-col gap-3">
        <div>
          <h3 className="font-heading text-xl">Principais causas de morte em 2025</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Parte dos {inteiro(lugar.obitos_2025)} óbitos não fetais. Em 2024 foram {inteiro(lugar.obitos_2024)}. Em cidade
            pequena, poucos óbitos mudam muito a conta.
          </p>
        </div>
        {avisoCausas ? <Aviso texto={avisoCausas} ancora="causas" /> : null}
        <BarrasPartes
          titulo={`Principais causas de morte em 2025, ${nome}`}
          fonte="SIM, Ministério da Saúde"
          ressalva={avisoCausas}
          partes={causas.map(({ grupo, obitos }) => ({ ...grupo, quantidade: obitos }))}
          total={lugar.obitos_2025}
          populacao={populacao}
          base={100000}
          textos={{
            grupo: "Causa básica",
            quantidade: "Óbitos",
            taxa: "Por 100 mil habitantes",
            parte: "Parte dos óbitos",
            vazio: "Nenhum óbito registrado em 2025.",
          }}
        />
        <Fonte itens={["sim", "populacao"]} />
      </div>
      <Expandir
        titulo="Chikungunya e zika"
        resumo={`Casos prováveis, confirmações e óbitos${avisoUf ? ". Número parcial neste estado" : ""}`}
      >
        <div>
          {avisoUf ? <Aviso texto={avisoUf} ancora="arboviroses" /> : null}
          <p className="mt-1 text-sm text-muted-foreground">
            Caso provável é a suspeita registrada e não descartada, incluindo as confirmadas. Casos prováveis em 2024 e 2025;
            confirmações e óbitos em 2025. A taxa usa a população do IBGE em 2025. Na zika, uma nota do Ministério da Saúde
            de 2026 usa um critério mais restrito, que dá um total menor.{" "}
            <Link href="/metodologia#arboviroses" className="underline underline-offset-2 hover:text-foreground">
              Entenda a diferença
            </Link>
          </p>
        </div>
        <ul className="flex flex-col gap-3 md:hidden">
          {arboviroses.map((arbovirose) => {
            const incidenciaDoenca = porCemMil(arbovirose.casos_2025, populacao);
            return (
              <li key={arbovirose.nome} className="rounded-lg bg-muted/50 px-4 py-3 ring-1 ring-foreground/10">
                <p className="font-medium">{arbovirose.nome}</p>
                <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <dt className="text-muted-foreground">Prováveis em 2024</dt>
                    <dd>{inteiro(arbovirose.casos_2024)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Prováveis em 2025</dt>
                    <dd>{inteiro(arbovirose.casos_2025)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Confirmados em 2025</dt>
                    <dd>{inteiro(arbovirose.confirmados_2025)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Casos prováveis por 100 mil</dt>
                    <dd>{incidenciaDoenca === null ? "—" : decimal(incidenciaDoenca, 1)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Óbitos em 2025</dt>
                    <dd>{inteiro(arbovirose.obitos_2025)}</dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
        <div className="hidden overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10 md:block" tabIndex={0} role="region" aria-label="Tabela de dengue, chikungunya e zika">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th className="px-4 py-3 font-medium">Doença</th>
                <th className="px-4 py-3 font-medium">Prováveis em 2024</th>
                <th className="px-4 py-3 font-medium">Prováveis em 2025</th>
                <th className="px-4 py-3 font-medium">Confirmados em 2025</th>
                <th className="px-4 py-3 font-medium">Por 100 mil habitantes</th>
                <th className="px-4 py-3 font-medium">Óbitos em 2025</th>
              </tr>
            </thead>
            <tbody>
              {arboviroses.map((arbovirose) => (
                <tr key={arbovirose.nome} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{arbovirose.nome}</td>
                  <td className="px-4 py-3">{inteiro(arbovirose.casos_2024)}</td>
                  <td className="px-4 py-3">{inteiro(arbovirose.casos_2025)}</td>
                  <td className="px-4 py-3">{inteiro(arbovirose.confirmados_2025)}</td>
                  <td className="px-4 py-3">
                    {decimal(porCemMil(arbovirose.casos_2025, populacao), 1)}
                  </td>
                  <td className="px-4 py-3">{inteiro(arbovirose.obitos_2025)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Fonte itens={["chikungunya", "zika", "populacao"]} />
      </Expandir>
      <Expandir
        titulo="Outras doenças notificadas"
        resumo="Tuberculose, hanseníase, malária, meningite, coqueluche, sífilis e leptospirose. Malária e sífilis com dado parcial"
        aberto={aberto}
      >
        <div>
          <p className="mt-1 text-sm text-muted-foreground">
            Notificação é o registro de um caso suspeito ou confirmado, feito pelo serviço de saúde. Nem toda notificação é
            confirmada depois. Os registros são do Sinan, de 2024 e 2025. A taxa é de notificações por 100 mil habitantes, e não de casos
            confirmados. Os arquivos preliminares podem mudar. A confirmação e o óbito só aparecem quando o arquivo traz essas
            informações. Quando o arquivo de 2025 não cobre o ano todo, a linha avisa e não traz taxa. O traço (—) marca o que o arquivo não informa.
          </p>
        </div>
        <ul className="flex flex-col gap-3 md:hidden">
          {outrasDoencas.map(({ doenca, indicadores, avisos, taxaNotificacoes }) => (
            <li key={doenca.id} className="rounded-lg bg-muted/50 px-4 py-3 ring-1 ring-foreground/10">
              <p className="font-medium">{doenca.nome}</p>
              <p className="text-xs text-muted-foreground">
                2024 {doenca.status_2024}; 2025 {doenca.status_2025}
              </p>
              {avisos.map((aviso) => (
                <p key={aviso} className="mt-1 text-xs">
                  {aviso}
                </p>
              ))}
              <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">Notificações em 2024</dt>
                  <dd>{inteiro(indicadores.notificacoes_2024)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Notificações em 2025</dt>
                  <dd>{inteiro(indicadores.notificacoes_2025)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Confirmados em 2025</dt>
                  <dd>{inteiro(indicadores.confirmados_2025)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Notificações por 100 mil</dt>
                  <dd>{decimal(taxaNotificacoes, 1)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Óbitos registrados em 2025</dt>
                  <dd>{inteiro(indicadores.obitos_2025)}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10 md:block" tabIndex={0} role="region" aria-label="Tabela das doenças de notificação">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th className="px-4 py-3 font-medium">Doença</th>
                <th className="px-4 py-3 font-medium">Notificações em 2024</th>
                <th className="px-4 py-3 font-medium">Notificações em 2025</th>
                <th className="px-4 py-3 font-medium">Confirmados em 2024</th>
                <th className="px-4 py-3 font-medium">Confirmados em 2025</th>
                <th className="px-4 py-3 font-medium">Notificações por 100 mil</th>
                <th className="px-4 py-3 font-medium">Óbitos em 2024</th>
                <th className="px-4 py-3 font-medium">Óbitos em 2025</th>
              </tr>
            </thead>
            <tbody>
              {outrasDoencas.map(({ doenca, indicadores, avisos, taxaNotificacoes }) => (
                <tr key={doenca.id} className="border-b last:border-0">
                  <td className="px-4 py-3">
                    <span className="font-medium">{doenca.nome}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      2024 {doenca.status_2024}; 2025 {doenca.status_2025}
                    </span>
                    {avisos.map((aviso) => (
                      <span key={aviso} className="mt-1 block max-w-64 text-xs">
                        {aviso}
                      </span>
                    ))}
                  </td>
                  <td className="px-4 py-3">{inteiro(indicadores.notificacoes_2024)}</td>
                  <td className="px-4 py-3">{inteiro(indicadores.notificacoes_2025)}</td>
                  <td className="px-4 py-3">{inteiro(indicadores.confirmados_2024)}</td>
                  <td className="px-4 py-3">{inteiro(indicadores.confirmados_2025)}</td>
                  <td className="px-4 py-3">{decimal(taxaNotificacoes, 1)}</td>
                  <td className="px-4 py-3">{inteiro(indicadores.obitos_2024)}</td>
                  <td className="px-4 py-3">{inteiro(indicadores.obitos_2025)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">
          Bases coletadas em {catalogo.sinan_extracao}. As fichas notificadas não equivalem necessariamente a pessoas únicas.
        </p>
        <Fonte itens={["sinan", "populacao"]} />
      </Expandir>
      <Expandir
        titulo="HIV e aids"
        resumo="Casos por ano de diagnóstico. O arquivo de 2024 só vai até junho"
      >
        <div>
          <p className="mt-1 text-sm text-muted-foreground">
            Casos por ano de diagnóstico e município de residência. HIV soma as fichas de adultos e crianças. A série de aids
            conta apenas registros cuja origem é o Sinan. As duas séries são apresentadas separadas e não devem ser somadas,
            pois descrevem etapas diferentes da epidemia. O arquivo de 2024 só vai até junho, então compare apenas as colunas de{" "}
            {periodoHiv}, que contam os casos diagnosticados e notificados nesses meses. O total de 2023 inclui também os casos
            notificados depois. Os dados são preliminares, e não há arquivo nacional de 2025 nesta coleta. O boletim nacional mais recente também combina HIV com Siscel/Siclom e aids com SIM, Siscel/Siclom; seus totais podem diferir.
          </p>
        </div>
        <ul className="flex flex-col gap-3 md:hidden">
          {seriesHiv.map((serie) => (
            <li key={serie.nome} className="rounded-lg bg-muted/50 px-4 py-3 ring-1 ring-foreground/10">
              <p className="font-medium">{serie.nome}</p>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">2023, {periodoHiv}</dt>
                  <dd>{inteiro(serie.periodo2023)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">2024, {periodoHiv}</dt>
                  <dd>{inteiro(serie.periodo2024)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">2023, ano todo</dt>
                  <dd>{inteiro(serie.ano2023)}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10 md:block" tabIndex={0} role="region" aria-label="Tabela de HIV e aids">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th className="px-4 py-3 font-medium">Série</th>
                <th className="px-4 py-3 font-medium">2023, {periodoHiv}</th>
                <th className="px-4 py-3 font-medium">2024, {periodoHiv}</th>
                <th className="px-4 py-3 font-medium">2023, ano todo</th>
                <th className="px-4 py-3 font-medium">Situação dos dados</th>
              </tr>
            </thead>
            <tbody>
              {seriesHiv.map((serie) => (
                <tr key={serie.nome} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{serie.nome}</td>
                  <td className="px-4 py-3">{inteiro(serie.periodo2023)}</td>
                  <td className="px-4 py-3">{inteiro(serie.periodo2024)}</td>
                  <td className="px-4 py-3">{inteiro(serie.ano2023)}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    2023 {catalogo.sinan_hiv_aids_metadados.status_2023}; 2024 {catalogo.sinan_hiv_aids_metadados.status_2024}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">
          Extração em {catalogo.sinan_hiv_aids_metadados.extracao}. A base nacional de aids também integra registros do SIM e
          Siscel/Siclom; esses registros foram excluídos desta série. Registros sem código municipal reconhecido podem ficar nos totais Brasil/UF sem detalhe municipal.
        </p>
        <Fonte itens={["sinan", "hiv_aids"]} />
      </Expandir>
    </section>
  );
}
