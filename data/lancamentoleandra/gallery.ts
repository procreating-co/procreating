import type { GalleryFolderDef, GalleryPhoto } from "@/lib/clients/types";
import { r2Url } from "@/lib/r2";

/**
 * Galeria do Lançamento (Leandra e Bibiana) — duplicata da arquitetura da Dra. Pâmela
 * (`data/drapamela/gallery.ts`), SEM vídeos. Entrega de fotos de um lançamento:
 *   - Acervo COMPLETO (926 fotos, alta qualidade, para baixar) → Google Drive (`DRIVE_URL`).
 *   - Seleção EDITADA → galeria no site, servida direto do bucket público do Cloudflare R2
 *     (`R2_LEANDRA_BASE`), com download por foto (`gallery.allowDownload`) e lightbox em alta.
 *
 * O bucket `r2.dev` não permite listagem, então esta lista de nomes é a FONTE DA VERDADE e é
 * mantida à mão (confirmada arquivo-a-arquivo via HTTP 200). As fotos ficam na RAIZ do bucket
 * (sem prefixo). Ordem: HORIZONTAIS primeiro (pedido), depois verticais — como as horizontais
 * vêm no começo de `PHOTO_FILES`, `HORIZONTAL_FILES` é só o `slice` inicial.
 *
 * 111 fotos (índices 1–111), TODAS confirmadas no bucket: 78 horizontais + 33 verticais.
 */

/** Link do Google Drive com as 926 fotos (download em alta). Vazio = botão/convite escondidos. */
export const DRIVE_URL = "https://drive.google.com/drive/folders/1QGSMRecfUSSP2jwpuwjxRLX6uvdbxhy5?usp=sharing";

/** Total de marketing exibido no Hero (independe de quantas editadas entram na galeria). */
export const TOTAL_PHOTOS = 926;

/** Bucket público dedicado (Cloudflare R2). Liberado em `next.config.mjs` (images.remotePatterns). */
export const R2_LEANDRA_BASE = "https://pub-e1f1feb1d17045dba5366dd25640d1a1.r2.dev";

/**
 * Nomes dos arquivos no bucket (raiz), HORIZONTAIS primeiro e depois verticais; dentro de cada
 * grupo, em ordem numérica. 111 fotos confirmadas (78 horizontais + 33 verticais).
 */
const PHOTO_FILES = [
  // --- 78 horizontais ---
  "7-_MG_1621.jpg", "8-_MG_1615.jpg", "9-_MG_1607.jpg", "10-_MG_1578.jpg", "11-_MG_1576.jpg",
  "12-_MG_1575.jpg", "18-_MG_1545.jpg", "20-_MG_1532.jpg", "21-_MG_1530.jpg", "22-_MG_1529.jpg",
  "23-_MG_1521.jpg", "24-_MG_1520.jpg", "26-_MG_1514.jpg", "27-_MG_1511.jpg", "28-_MG_1510.jpg",
  "29-_MG_1507.jpg", "30-_MG_1486.jpg", "31-_MG_1482.jpg", "32-_MG_1481.jpg", "33-_MG_1476.jpg",
  "34-_MG_1469.jpg", "35-_MG_1467.jpg", "36-_MG_1466.jpg", "37-_MG_1451.jpg", "38-_MG_1449.jpg",
  "40-_MG_1424.jpg", "41-_MG_1417.jpg", "42-_MG_1416.jpg", "43-_MG_1401.jpg", "44-_MG_1399.jpg",
  "45-_MG_1396.jpg", "46-_MG_1376.jpg", "47-_MG_1370.jpg", "48-_MG_1364.jpg", "49-_MG_1361.jpg",
  "50-_MG_1357.jpg", "51-_MG_1354.jpg", "58-_MG_1314.jpg", "59-_MG_1297.jpg", "60-_MG_1295.jpg",
  "61-_MG_1283.jpg", "62-_MG_1282.jpg", "63-_MG_1273.jpg", "65-_MG_1258.jpg", "66-_MG_1246.jpg",
  "70-_MG_1219.jpg", "71-_MG_1191.jpg", "72-_MG_1180.jpg", "73-_MG_1177.jpg", "74-_MG_1168.jpg",
  "75-_MG_1125.jpg", "77-_MG_1086.jpg", "78-_MG_1073.jpg", "79-_MG_1066.jpg", "80-_MG_1060.jpg",
  "81-_MG_1056.jpg", "82-_MG_1032.jpg", "83-_MG_1013.jpg", "84-_MG_1000.jpg", "85-_MG_0985.jpg",
  "87-_MG_0912.jpg", "88-_MG_0905.jpg", "89-_MG_0904.jpg", "90-_MG_0901.jpg", "96-_MG_0853.jpg",
  "97-_MG_0847.jpg", "98-_MG_0843.jpg", "99-_MG_0839.jpg", "100-_MG_0833.jpg", "101-_MG_0832.jpg",
  "103-_MG_0805.jpg", "104-_MG_0795.jpg", "105-_MG_0792.jpg", "106-_MG_0791.jpg", "107-_MG_0787.jpg",
  "108-_MG_0785.jpg", "110-_MG_0751.jpg", "111-_MG_0741.jpg",
  // --- 33 verticais ---
  "1-_MG_1658.jpg", "2-_MG_1642.jpg", "3-_MG_1636.jpg", "4-_MG_1633.jpg", "5-_MG_1630.jpg",
  "6-_MG_1626.jpg",
  "13-_MG_1561.jpg", "14-_MG_1551.jpg", "15-_MG_1550.jpg", "16-_MG_1547.jpg", "17-_MG_1547.jpg",
  "19-_MG_1536.jpg", "25-_MG_1515.jpg", "39-_MG_1442.jpg", "52-_MG_1344.jpg", "53-_MG_1343.jpg",
  "54-_MG_1342.jpg", "55-_MG_1340.jpg", "56-_MG_1334.jpg", "57-_MG_1332.jpg", "64-_MG_1271.jpg",
  "67-_MG_1241.jpg", "68-_MG_1237.jpg", "69-_MG_1227.jpg", "76-_MG_1099.jpg", "86-_MG_0944.jpg",
  "91-_MG_0875.jpg", "92-_MG_0872.jpg", "93-_MG_0870.jpg", "94-_MG_0862.jpg", "95-_MG_0861.jpg",
  "102-_MG_0819.jpg", "109-_MG_0762.jpg",
];

/** Quantas, no começo de `PHOTO_FILES`, são horizontais (paisagem). */
const HORIZONTAL_COUNT = 78;

function toUrl(file: string): string {
  return r2Url(R2_LEANDRA_BASE, file);
}

function toPhotos(files: string[]): GalleryPhoto[] {
  return files.map((file, i) => ({
    src: toUrl(file),
    alt: `Lançamento — Leandra e Bibiana — foto ${String(i + 1).padStart(2, "0")}`,
  }));
}

/** Pega `n` itens espalhados uniformemente ao longo do array (pra não repetir vizinhos). */
function spread<T>(arr: T[], n: number): T[] {
  if (arr.length <= n) return arr.slice();
  const step = arr.length / n;
  return Array.from({ length: n }, (_v, i) => arr[Math.floor(i * step)]);
}

/** Intercala dois arrays proporcionalmente ao tamanho de cada um, sem embolar (ex.: 78 H + 33 V
 *  → ~2 horizontais a cada vertical, distribuídas por igual). Usado pra a grade da galeria ficar
 *  MISTA (horizontal + vertical) e o masonry não deixar buracos. */
function interleave<T>(a: T[], b: T[]): T[] {
  const out: T[] = [];
  let ai = 0;
  let bi = 0;
  while (ai < a.length || bi < b.length) {
    if (bi >= b.length) { out.push(a[ai++]); continue; }
    if (ai >= a.length) { out.push(b[bi++]); continue; }
    if ((ai + 1) / a.length <= (bi + 1) / b.length) out.push(a[ai++]);
    else out.push(b[bi++]);
  }
  return out;
}

const HORIZONTAL_FILES = PHOTO_FILES.slice(0, HORIZONTAL_COUNT);
const VERTICAL_FILES = PHOTO_FILES.slice(HORIZONTAL_COUNT);

/** Ordem MISTA (horizontal + vertical intercalados) pra grade masonry sem espaços vazios. */
const MIXED_FILES = interleave(HORIZONTAL_FILES, VERTICAL_FILES);

/** Todas as fotos editadas da galeria, em ordem mista (horizontal/vertical intercalados). */
export const galleryPhotos: GalleryPhoto[] = toPhotos(MIXED_FILES);

/** Fundo do Hero: slideshow de fotos HORIZONTAIS em crossfade (~12 espalhadas). */
export const heroSlideshowSrcs: string[] = spread(HORIZONTAL_FILES, 12).map(toUrl);

/** ZIP (store, sem recompressão) com TODAS as fotos editadas, hospedado no bucket R2. Botão
 *  "Baixar todas as fotos" aponta direto pra cá (o navegador baixa o .zip; abrir cria a pasta).
 *  O arquivo precisa ser subido pro bucket com ESTE nome. */
export const ALL_PHOTOS_ZIP_NAME = "fotos-lancamento-leandra.zip";
export const ALL_PHOTOS_ZIP_URL = toUrl(ALL_PHOTOS_ZIP_NAME);

export const galleryFolderDefs: GalleryFolderDef[] = [
  {
    id: "galeria",
    label: "Fotos do Lançamento",
    photos: galleryPhotos,
  },
];
