import PDFDocument, * as pdfkit from 'pdfkit';
import Helvetica from 'pdfkit/standard-fonts/Helvetica';
import {
  A3_LANDSCAPE,
  canvasToPoints,
  visualTextRuns,
  type SpikeText,
} from './spike-model.ts';

(pdfkit as unknown as { registerStdFonts: (font: unknown) => void })
  .registerStdFonts(Helvetica);

const textOptions: PDFKit.Mixins.TextOptions = {
  baseline: 'top',
  lineBreak: false,
  features: ['calt', 'liga', 'rlig'],
};

export async function exportPdf(
  items: readonly SpikeText[],
  fontBytes: ArrayBuffer,
): Promise<Blob> {
  const pdf = new PDFDocument({
    size: [A3_LANDSCAPE.widthPoints, A3_LANDSCAPE.heightPoints],
    margin: 0,
    compress: true,
    info: {
      Title: 'Arabic canvas rendering spike',
      Author: 'Artistic Family Tree',
      Subject: 'Arabic shaping, mixed-script text, and vector PDF proof',
    },
  });

  const chunks: Uint8Array[] = [];
  const result = new Promise<Blob>((resolve, reject) => {
    pdf.on('data', (chunk: Uint8Array) => chunks.push(chunk));
    pdf.on('error', reject);
    pdf.on('end', () => {
      const copy = chunks.map((chunk) => Uint8Array.from(chunk));
      resolve(new Blob(copy, { type: 'application/pdf' }));
    });
  });

  pdf.registerFont('NotoNaskhArabic', fontBytes);
  pdf
    .rect(8, 8, A3_LANDSCAPE.widthPoints - 16, A3_LANDSCAPE.heightPoints - 16)
    .lineWidth(0.8)
    .stroke('#b7a36b');

  pdf
    .font('NotoNaskhArabic')
    .fontSize(canvasToPoints(14))
    .fillColor('#605d58')
    .text('Arabic shaping spike · fictional names · A3 landscape', 36, 28, {
      lineBreak: false,
    });

  for (const item of items) {
    pdf.font('NotoNaskhArabic').fontSize(canvasToPoints(item.fontSize)).fillColor('#242321');
    const runs = visualTextRuns(item.text, item.direction);
    const widths = runs.map((run) => pdf.widthOfString(run, textOptions));
    const totalWidth = widths.reduce((sum, width) => sum + width, 0);
    let cursor = canvasToPoints(item.x);
    if (item.direction === 'rtl') cursor += canvasToPoints(item.width) - totalWidth;

    runs.forEach((run, index) => {
      pdf.text(run, cursor, canvasToPoints(item.y), textOptions);
      cursor += widths[index];
    });
  }

  pdf
    .fontSize(canvasToPoints(10))
    .fillColor('#77716a')
    .text(
      'Vector text · embedded Noto Naskh Arabic · 420 × 297 mm',
      36,
      A3_LANDSCAPE.heightPoints - 34,
      { lineBreak: false },
    );

  pdf.end();
  return result;
}
