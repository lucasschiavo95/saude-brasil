import malha from "@/data/malha-ufs.json";

type Posicao = [number, number];
type Anel = Posicao[];

type Geometria =
  | { type: "Polygon"; coordinates: Anel[] }
  | { type: "MultiPolygon"; coordinates: Anel[][] };

type Feicao = {
  properties: { codarea: string };
  geometry: Geometria;
};

const LARGURA = 640;
const ALTURA = 640;
const MARGEM = 12;

function aneis(geometria: Geometria): Anel[] {
  if (geometria.type === "Polygon") return geometria.coordinates;
  return geometria.coordinates.flat();
}

function limites(feicoes: Feicao[]) {
  let oeste = Infinity;
  let leste = -Infinity;
  let sul = Infinity;
  let norte = -Infinity;
  for (const feicao of feicoes) {
    for (const anel of aneis(feicao.geometry)) {
      for (const [lon, lat] of anel) {
        oeste = Math.min(oeste, lon);
        leste = Math.max(leste, lon);
        sul = Math.min(sul, lat);
        norte = Math.max(norte, lat);
      }
    }
  }
  return { oeste, leste, sul, norte };
}

export type CaminhoEstado = {
  codigo: number;
  d: string;
};

export function caminhosDosEstados(): CaminhoEstado[] {
  const feicoes = (malha as unknown as { features: Feicao[] }).features;
  const { oeste, leste, sul, norte } = limites(feicoes);
  const meio = ((sul + norte) / 2) * (Math.PI / 180);
  const larguraGeo = (leste - oeste) * Math.cos(meio);
  const alturaGeo = norte - sul;
  const escala = Math.min((LARGURA - MARGEM * 2) / larguraGeo, (ALTURA - MARGEM * 2) / alturaGeo);
  const sobraX = (LARGURA - larguraGeo * escala) / 2;
  const sobraY = (ALTURA - alturaGeo * escala) / 2;

  function ponto([lon, lat]: Posicao): string {
    const x = sobraX + (lon - oeste) * Math.cos(meio) * escala;
    const y = sobraY + (norte - lat) * escala;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }

  return feicoes.map((feicao) => ({
    codigo: Number(feicao.properties.codarea),
    d: aneis(feicao.geometry)
      .map((anel) => `M${anel.map(ponto).join("L")}Z`)
      .join(""),
  }));
}

export const tamanhoMapa = { largura: LARGURA, altura: ALTURA };
