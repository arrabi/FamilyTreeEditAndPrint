import bidiFactory from 'bidi-js';

const bidi = bidiFactory();

export const A3_LANDSCAPE = {
  widthMm: 420,
  heightMm: 297,
  widthPoints: 420 * 72 / 25.4,
  heightPoints: 297 * 72 / 25.4,
} as const;

export const SPIKE_PAGE = {
  width: 560,
  height: 396,
} as const;

export interface SpikeText {
  id: string;
  text: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
  direction: 'ltr' | 'rtl';
}

export const spikeTexts: readonly SpikeText[] = [
  {
    id: 'arabic',
    text: 'ليلى نور بن أحمد',
    x: 155,
    y: 110,
    width: 340,
    fontSize: 28,
    direction: 'rtl',
  },
  {
    id: 'english',
    text: 'Layla Noor Hartwell',
    x: 65,
    y: 190,
    width: 320,
    fontSize: 24,
    direction: 'ltr',
  },
  {
    id: 'mixed',
    text: 'ليلى Noor Hartwell — أحمد',
    x: 145,
    y: 275,
    width: 350,
    fontSize: 26,
    direction: 'rtl',
  },
];

export function createSpikeTexts(): SpikeText[] {
  return spikeTexts.map((item) => ({ ...item }));
}

export function canvasToPoints(value: number): number {
  return value * A3_LANDSCAPE.widthPoints / SPIKE_PAGE.width;
}

export function visualTextRuns(text: string, direction: SpikeText['direction']): string[] {
  const embedding = bidi.getEmbeddingLevels(text, direction);
  const order = bidi.getReorderedIndices(text, embedding);
  const characters = text.split('');
  for (const [index, mirrored] of bidi.getMirroredCharactersMap(text, embedding.levels)) {
    characters[index] = mirrored;
  }

  const runs: string[] = [];
  for (let start = 0; start < order.length;) {
    const first = order[start];
    const level = embedding.levels[first];
    const rightToLeft = level % 2 === 1;
    const step = rightToLeft ? -1 : 1;
    let end = start + 1;
    while (end < order.length && embedding.levels[order[end]] === level
      && order[end] === order[end - 1] + step) {
      end++;
    }

    const last = order[end - 1];
    const logicalText = characters.slice(Math.min(first, last), Math.max(first, last) + 1).join('');
    // Fontkit shapes script runs in logical order. It treats punctuation-only runs as LTR.
    runs.push(rightToLeft && !/\p{L}/u.test(logicalText)
      ? Array.from(logicalText).reverse().join('')
      : logicalText);
    start = end;
  }
  return runs;
}
