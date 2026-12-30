import { site } from "./fontes";
import { semAcento } from "./formato";

// Cores do modo claro: a imagem sai igual, qualquer que seja o modo da tela.
const COR = { fundo: "#ffffff", texto: "#1b2530", apoio: "#4c5a69", barra: "#17496b", linha: "#c9d3dd" };
const LARGURA = 1080;
const MARGEM = 56;

export type Celula = string | number | null | undefined;

/** Ponto e vírgula entre as colunas e vírgula nos decimais, como o Excel em português espera. */
export function csv(cabecalho: string[], linhas: Celula[][]): string {
  const campo = (valor: Celula) => {
    if (typeof valor === "number") return String(Math.round(valor * 100) / 100).replace(".", ",");
    const texto = valor ?? "";
    return /[";\n]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto;
  };
  return `\uFEFF${[cabecalho, ...linhas].map((linha) => linha.map(campo).join(";")).join("\n")}\n`;
}

export function nomeDeArquivo(titulo: string): string {
  return semAcento(titulo).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

function baixar(arquivo: Blob, nome: string) {
  const url = URL.createObjectURL(arquivo);
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  link.click();
  // O navegador ainda lê o endereço depois do clique.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export type Tabela = {
  titulo: string;
  cabecalho: string[];
  linhas: Celula[][];
  fonte: string;
  observacao: string;
};

/** Fonte e ressalva vão em toda linha: a planilha circula sem a página e continua fácil de filtrar. */
export function csvComFonte({ cabecalho, linhas, fonte, observacao }: Tabela): string {
  return csv([...cabecalho, "fonte", "observacao"], linhas.map((linha) => [...linha, fonte, observacao]));
}

export function baixarCsv(tabela: Tabela) {
  baixar(new Blob([csvComFonte(tabela)], { type: "text/csv;charset=utf-8" }), `${nomeDeArquivo(tabela.titulo)}.csv`);
}

export type Imagem = {
  titulo: string;
  subtitulo: string;
  /** Fonte e ressalvas: vão dentro da imagem, porque ela circula sem a página. */
  rodape: string[];
} & (
  | { tipo: "barras"; barras: { nome: string; valor: number | null; texto: string }[]; referencia?: { valor: number; texto: string } }
  | { tipo: "linha"; pontos: { ano: number; valor: number }[]; formatar: (valor: number) => string }
);

export async function baixarImagem(imagem: Imagem) {
  const tela = document.createElement("canvas");
  const pincel = tela.getContext("2d");
  if (!pincel) throw new Error("canvas indisponível");
  await document.fonts.ready;
  const familia = getComputedStyle(document.body).fontFamily;
  const fonte = (tamanho: number, peso = 400) => {
    pincel.font = `${peso} ${tamanho}px ${familia}`;
  };
  const quebrar = (texto: string, largura: number) => {
    const linhas = [""];
    for (const palavra of texto.split(" ")) {
      const tentativa = `${linhas.at(-1)} ${palavra}`.trim();
      if (linhas.at(-1) && pincel.measureText(tentativa).width > largura) linhas.push(palavra);
      else linhas[linhas.length - 1] = tentativa;
    }
    return linhas;
  };

  const util = LARGURA - 2 * MARGEM;
  fonte(40, 600);
  const titulo = quebrar(imagem.titulo, util);
  fonte(24);
  const subtitulo = quebrar(imagem.subtitulo, util);
  fonte(20);
  const rodape = [...imagem.rodape, site.replace("https://", "")].flatMap((texto) => quebrar(texto, util));
  const colunaNome = 330;
  fonte(24);
  const barras =
    imagem.tipo === "barras" ? imagem.barras.map((barra) => ({ ...barra, linhas: quebrar(barra.nome, colunaNome - 20) })) : [];
  const alturaBarra = (linhas: string[]) => Math.max(44, linhas.length * 28 + 16);
  const referencia = imagem.tipo === "barras" ? imagem.referencia : undefined;
  const topo = MARGEM + titulo.length * 48 + subtitulo.length * 32 + (referencia ? 40 : 0) + 24;
  const corpo = imagem.tipo === "barras" ? barras.reduce((soma, barra) => soma + alturaBarra(barra.linhas), 0) : 460;

  tela.width = LARGURA;
  tela.height = topo + corpo + 40 + rodape.length * 28 + MARGEM;
  pincel.fillStyle = COR.fundo;
  pincel.fillRect(0, 0, tela.width, tela.height);
  pincel.textBaseline = "top";

  let y = MARGEM;
  const escrever = (linhas: string[], tamanho: number, altura: number, cor: string, peso = 400) => {
    fonte(tamanho, peso);
    pincel.fillStyle = cor;
    for (const linha of linhas) {
      pincel.fillText(linha, MARGEM, y);
      y += altura;
    }
  };
  const tracejada = (x: number, de: number, ate: number) => {
    pincel.strokeStyle = COR.apoio;
    pincel.lineWidth = 3;
    pincel.setLineDash([8, 6]);
    pincel.beginPath();
    pincel.moveTo(x, de);
    pincel.lineTo(x, ate);
    pincel.stroke();
    pincel.setLineDash([]);
  };
  escrever(titulo, 40, 48, COR.texto, 600);
  escrever(subtitulo, 24, 32, COR.apoio);
  if (referencia) {
    y += 8;
    tracejada(MARGEM + 2, y, y + 26);
    fonte(24);
    pincel.fillStyle = COR.texto;
    pincel.fillText(referencia.texto, MARGEM + 18, y);
  }

  y = topo;
  pincel.textBaseline = "middle";
  if (imagem.tipo === "barras") {
    const inicio = MARGEM + colunaNome;
    const espaco = util - colunaNome - 130;
    const maximo = Math.max(referencia?.valor ?? 0, ...barras.map((barra) => barra.valor ?? 0)) || 1;
    for (const barra of barras) {
      const altura = alturaBarra(barra.linhas);
      const meio = y + altura / 2;
      fonte(24);
      pincel.fillStyle = COR.texto;
      barra.linhas.forEach((linha, posicao) => {
        pincel.fillText(linha, MARGEM, meio + (posicao - (barra.linhas.length - 1) / 2) * 28);
      });
      pincel.fillStyle = COR.barra;
      pincel.beginPath();
      pincel.roundRect(inicio, meio - 12, ((barra.valor ?? 0) / maximo) * espaco, 24, [0, 5, 5, 0]);
      pincel.fill();
      fonte(24, 600);
      pincel.fillStyle = COR.texto;
      pincel.textAlign = "right";
      pincel.fillText(barra.texto, LARGURA - MARGEM, meio);
      pincel.textAlign = "left";
      y += altura;
    }
    if (referencia) {
      const x = inicio + (referencia.valor / maximo) * espaco;
      pincel.fillStyle = COR.fundo;
      pincel.fillRect(x - 5, topo, 10, corpo);
      tracejada(x, topo, topo + corpo);
    }
  } else {
    const { pontos, formatar } = imagem;
    const maximo = Math.ceil(Math.max(...pontos.map((ponto) => ponto.valor)) / 10) * 10 || 1;
    const esquerda = MARGEM + 60;
    const direita = LARGURA - MARGEM - 90;
    const base = topo + corpo - 60;
    const px = (ano: number) => esquerda + ((ano - pontos[0].ano) / (pontos.at(-1)!.ano - pontos[0].ano || 1)) * (direita - esquerda);
    const py = (valor: number) => base - (valor / maximo) * (base - topo - 40);
    fonte(22);
    for (const marca of [0, maximo / 2, maximo]) {
      pincel.strokeStyle = COR.linha;
      pincel.lineWidth = 2;
      pincel.beginPath();
      pincel.moveTo(esquerda, py(marca));
      pincel.lineTo(direita, py(marca));
      pincel.stroke();
      pincel.fillStyle = COR.apoio;
      pincel.fillText(String(marca), MARGEM, py(marca));
    }
    pincel.strokeStyle = COR.barra;
    pincel.lineWidth = 5;
    pincel.lineJoin = "round";
    pincel.beginPath();
    for (const ponto of pontos) pincel.lineTo(px(ponto.ano), py(ponto.valor));
    pincel.stroke();
    const pontas = [pontos[0], pontos[pontos.length - 1]];
    for (const ponto of pontas) {
      pincel.fillStyle = COR.barra;
      pincel.beginPath();
      pincel.arc(px(ponto.ano), py(ponto.valor), 9, 0, 2 * Math.PI);
      pincel.fill();
      pincel.fillStyle = COR.apoio;
      fonte(22);
      pincel.textAlign = "center";
      pincel.fillText(String(ponto.ano), px(ponto.ano), base + 32);
      pincel.textAlign = "left";
      pincel.fillStyle = COR.texto;
      fonte(28, 600);
      pincel.fillText(formatar(ponto.valor), px(ponto.ano) + 18, py(ponto.valor) - 18);
    }
  }

  pincel.textBaseline = "top";
  y = topo + corpo + 40;
  escrever(rodape, 20, 28, COR.apoio);
  const arquivo = await new Promise<Blob | null>((pronto) => tela.toBlob(pronto, "image/png"));
  if (!arquivo) throw new Error("a imagem não foi gerada");
  baixar(arquivo, `${nomeDeArquivo(imagem.titulo)}.png`);
}
