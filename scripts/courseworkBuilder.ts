import fs from 'node:fs';
import {
  AlignmentType,
  BorderStyle,
  convertMillimetersToTwip,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
  LeaderType,
  LineRuleType,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  TabStopType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

export const FONT_MAIN = 'Times New Roman';
export const FONT_MONO = 'Courier New';
export const COLOR_BLACK = '000000';

export const SIZE_14PT = 28; // 14 pt in half-points
export const SIZE_12PT = 24; // 12 pt in half-points
export const SIZE_10PT = 20; // 10 pt in half-points

export const INDENT_125CM = convertMillimetersToTwip(12.5);
export const MARGIN_LEFT = convertMillimetersToTwip(30); // ГОСТ 3.0 см
export const MARGIN_RIGHT = convertMillimetersToTwip(15); // ГОСТ 1.5 см
export const MARGIN_TOP = convertMillimetersToTwip(20); // ГОСТ 2.0 см
export const MARGIN_BOTTOM = convertMillimetersToTwip(20); // ГОСТ 2.0 см

const PRINTABLE_HEIGHT_PT = 728.5; // 257 mm = 728.5 pt
const CHARS_PER_LINE_14PT = 66;
const LINE_HEIGHT_14PT = 16.2; // Times New Roman 14 pt single spacing

const BORDER_SINGLE = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: COLOR_BLACK,
};

const BORDER_NONE = {
  style: BorderStyle.NONE,
  size: 0,
  color: 'FFFFFF',
};

export const TABLE_BORDERS = {
  top: BORDER_SINGLE,
  bottom: BORDER_SINGLE,
  left: BORDER_SINGLE,
  right: BORDER_SINGLE,
  insideHorizontal: BORDER_SINGLE,
  insideVertical: BORDER_SINGLE,
};

export const NO_BORDERS = {
  top: BORDER_NONE,
  bottom: BORDER_NONE,
  left: BORDER_NONE,
  right: BORDER_NONE,
  insideHorizontal: BORDER_NONE,
  insideVertical: BORDER_NONE,
};

export interface FlowSection {
  key: string;
  tocTitle?: string;
  startPage?: number;
  endPage?: number;
  lastPageFillPct?: number;
  blocks: Array<{
    element: Paragraph | Table;
    estHeightPt: number;
    pageBreakBefore?: boolean;
    tocLabel?: string;
  }>;
}

function estimateParagraphLines(text: string, hasFirstLineIndent: boolean, charsPerLine = CHARS_PER_LINE_14PT): number {
  const effectiveChars = hasFirstLineIndent ? text.length + 5 : text.length;
  return Math.max(1, Math.ceil(effectiveChars / charsPerLine));
}

export function makeBodyParagraph(
  text: string,
  opts?: {
    bold?: boolean;
    italic?: boolean;
    indent?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    spaceBefore?: number;
    spaceAfter?: number;
    keepNext?: boolean;
    size?: number;
  }
): { element: Paragraph; estHeightPt: number } {
  const indentFlag = opts?.indent !== false;
  const size = opts?.size ?? SIZE_14PT;
  const charsPerLine = size === SIZE_12PT ? 76 : CHARS_PER_LINE_14PT;
  const lineH = size === SIZE_12PT ? 14.2 : LINE_HEIGHT_14PT;
  const lines = estimateParagraphLines(text, indentFlag, charsPerLine);
  const beforePt = (opts?.spaceBefore ?? 0) / 20;
  const afterPt = (opts?.spaceAfter ?? 0) / 20;

  const element = new Paragraph({
    alignment: opts?.align ?? AlignmentType.JUSTIFIED,
    indent: { firstLine: indentFlag ? INDENT_125CM : 0 },
    spacing: {
      line: 240,
      lineRule: LineRuleType.AUTO,
      before: opts?.spaceBefore ?? 0,
      after: opts?.spaceAfter ?? 0,
    },
    keepNext: opts?.keepNext,
    children: [
      new TextRun({
        text,
        font: FONT_MAIN,
        size,
        color: COLOR_BLACK,
        bold: opts?.bold,
        italics: opts?.italic,
      }),
    ],
  });

  return {
    element,
    estHeightPt: lines * lineH + beforePt + afterPt,
  };
}

export function makeBulletItem(text: string): { element: Paragraph; estHeightPt: number } {
  const full = `– ${text}`;
  const lines = estimateParagraphLines(full, true);
  const element = new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { firstLine: INDENT_125CM },
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 0 },
    children: [
      new TextRun({
        text: full,
        font: FONT_MAIN,
        size: SIZE_14PT,
        color: COLOR_BLACK,
      }),
    ],
  });
  return { element, estHeightPt: lines * LINE_HEIGHT_14PT };
}

/**
 * Заголовок структурного элемента (ВВЕДЕНИЕ, ЗАКЛЮЧЕНИЕ, СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ, ПРИЛОЖЕНИЯ).
 * Новая страница, 2 отступа от текста (560 twips = 28 pt), красная строка 1.25 см по требованию пользователя или по ГОСТ.
 */
export function makeStructuralHeading(text: string, pageBreakBefore = true): { element: Paragraph; estHeightPt: number; pageBreakBefore: boolean } {
  const element = new Paragraph({
    heading: HeadingLevel.HEADING_1,
    pageBreakBefore,
    alignment: AlignmentType.LEFT,
    indent: { firstLine: INDENT_125CM },
    keepNext: true,
    keepLines: true,
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 560 }, // 2 отступа от текста
    children: [
      new TextRun({
        text,
        font: FONT_MAIN,
        size: SIZE_14PT,
        bold: true,
        color: COLOR_BLACK,
      }),
    ],
  });
  return { element, estHeightPt: LINE_HEIGHT_14PT + 28, pageBreakBefore };
}

/**
 * Основной заголовок раздела (1 АНАЛИЗ..., 2 ПРОЕКТИРОВАНИЕ..., 3 РАЗРАБОТКА...).
 * Начинается с новой страницы, отступ первой строки 1.25 см, 2 отступа от текста (560 twips).
 */
export function makeChapterHeading(numAndTitle: string, pageBreakBefore = true): { element: Paragraph; estHeightPt: number; pageBreakBefore: boolean } {
  const lines = estimateParagraphLines(numAndTitle, true);
  const element = new Paragraph({
    heading: HeadingLevel.HEADING_1,
    pageBreakBefore,
    alignment: AlignmentType.LEFT,
    indent: { firstLine: INDENT_125CM },
    keepNext: true,
    keepLines: true,
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 560 }, // 2 отступа от текста
    children: [
      new TextRun({
        text: numAndTitle,
        font: FONT_MAIN,
        size: SIZE_14PT,
        bold: true,
        color: COLOR_BLACK,
      }),
    ],
  });
  return { element, estHeightPt: lines * LINE_HEIGHT_14PT + 28, pageBreakBefore };
}

/**
 * Подзаголовок (1.1 ..., 1.2 ..., 2.1 ...).
 * Отступ первой строки 1.25 см, 1 отступ до и 1 отступ после (280 twips = 14 pt).
 */
export function makeSubheading(numAndTitle: string): { element: Paragraph; estHeightPt: number; tocLabel: string } {
  const lines = estimateParagraphLines(numAndTitle, true);
  const element = new Paragraph({
    heading: HeadingLevel.HEADING_2,
    alignment: AlignmentType.LEFT,
    indent: { firstLine: INDENT_125CM },
    keepNext: true,
    keepLines: true,
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 280, after: 280 }, // 1 отступ от текста
    children: [
      new TextRun({
        text: numAndTitle,
        font: FONT_MAIN,
        size: SIZE_14PT,
        bold: true,
        color: COLOR_BLACK,
      }),
    ],
  });
  return { element, estHeightPt: lines * LINE_HEIGHT_14PT + 28, tocLabel: numAndTitle };
}

/**
 * Таблица по ГОСТ:
 * 1) Название таблицы строго СВЕРХУ, без абзацного отступа, слева.
 * 2) Шрифт внутри таблицы 12 пт Times New Roman, одинарный интервал, выравнивание слева.
 * 3) Повтор заголовка при переносе на следующую страницу (tableHeader: true).
 */
export function makeGostTable(
  tableTitle: string,
  headers: string[],
  rowsData: string[][],
  colWidthsMm: number[]
): Array<{ element: Paragraph | Table; estHeightPt: number }> {
  const totalMm = colWidthsMm.reduce((a, b) => a + b, 0);

  const captionPara = new Paragraph({
    alignment: AlignmentType.LEFT,
    indent: { firstLine: 0 },
    keepNext: true,
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 200, after: 80 },
    children: [
      new TextRun({
        text: tableTitle,
        font: FONT_MAIN,
        size: SIZE_14PT,
        color: COLOR_BLACK,
      }),
    ],
  });

  const makeRow = (cells: string[], isHeader: boolean) =>
    new TableRow({
      tableHeader: isHeader,
      cantSplit: true,
      children: cells.map((cellText, idx) => {
        const lines = cellText.split('\n');
        return new TableCell({
          width: { size: convertMillimetersToTwip(colWidthsMm[idx]), type: WidthType.DXA },
          margins: { top: 80, bottom: 80, left: 110, right: 110 },
          shading: isHeader ? { type: ShadingType.CLEAR, fill: 'F2F2F2' } : undefined,
          children: lines.map(
            (ln) =>
              new Paragraph({
                alignment: AlignmentType.LEFT,
                indent: { firstLine: 0 },
                spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 0 },
                children: [
                  new TextRun({
                    text: ln,
                    font: FONT_MAIN,
                    size: SIZE_12PT,
                    bold: isHeader,
                    color: COLOR_BLACK,
                  }),
                ],
              })
          ),
        });
      }),
    });

  const table = new Table({
    width: { size: convertMillimetersToTwip(totalMm), type: WidthType.DXA },
    borders: TABLE_BORDERS,
    rows: [makeRow(headers, true), ...rowsData.map((r) => makeRow(r, false))],
  });

  // Estimate height of table accurately
  let tableHeightPt = 28; // header row approx
  const estCharsForMm = (mm: number) => Math.max(8, Math.floor((mm - 4) * 0.45));
  for (const row of [headers, ...rowsData]) {
    let maxRowLines = 1;
    row.forEach((cell, cIdx) => {
      const cChars = estCharsForMm(colWidthsMm[cIdx]);
      const lines = Math.max(1, Math.ceil(cell.length / cChars));
      if (lines > maxRowLines) maxRowLines = lines;
    });
    tableHeightPt += maxRowLines * 14.2 + 9;
  }

  return [
    { element: captionPara, estHeightPt: 14 + LINE_HEIGHT_14PT },
    { element: table, estHeightPt: tableHeightPt + 6 },
  ];
}

/**
 * Рисунок по ГОСТ:
 * Вставка PNG-изображения по центру + подпись СТРОГО СНИЗУ «Рисунок N – ...».
 */
export function makeGostFigure(
  pngPath: string,
  figNumber: number,
  captionText: string,
  renderWidthPx: number,
  renderHeightPx: number
): Array<{ element: Paragraph; estHeightPt: number }> {
  const bytes = fs.readFileSync(pngPath);
  const imgPara = new Paragraph({
    alignment: AlignmentType.CENTER,
    indent: { firstLine: 0 },
    keepNext: true,
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 160, after: 80 },
    children: [
      new ImageRun({
        data: bytes,
        transformation: { width: renderWidthPx, height: renderHeightPx },
        type: 'png',
      }),
    ],
  });

  const captionPara = new Paragraph({
    alignment: AlignmentType.CENTER,
    indent: { firstLine: 0 },
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 220 },
    children: [
      new TextRun({
        text: `Рисунок ${figNumber} – ${captionText}`,
        font: FONT_MAIN,
        size: SIZE_14PT,
        color: COLOR_BLACK,
      }),
    ],
  });

  const imgHeightPt = renderHeightPx * 0.75 + 12;
  const captionHeightPt = LINE_HEIGHT_14PT + 11;

  return [
    { element: imgPara, estHeightPt: imgHeightPt },
    { element: captionPara, estHeightPt: captionHeightPt },
  ];
}

/**
 * Листинг программного кода (редактируемый текст с отступами, Courier New 10 пт).
 */
export function makeCodeListing(
  listingNum: number,
  title: string,
  code: string
): Array<{ element: Paragraph | Table; estHeightPt: number }> {
  const header = new Paragraph({
    alignment: AlignmentType.LEFT,
    indent: { firstLine: 0 },
    keepNext: true,
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 160, after: 80 },
    children: [
      new TextRun({
        text: `Листинг ${listingNum} – ${title}`,
        font: FONT_MAIN,
        size: SIZE_14PT,
        color: COLOR_BLACK,
      }),
    ],
  });

  const codeLines = code.trimEnd().split('\n');
  const codeBox = new Table({
    width: { size: convertMillimetersToTwip(165), type: WidthType.DXA },
    borders: TABLE_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: convertMillimetersToTwip(165), type: WidthType.DXA },
            margins: { top: 90, bottom: 90, left: 130, right: 130 },
            shading: { type: ShadingType.CLEAR, fill: 'FAFAFA' },
            children: codeLines.map(
              (line) =>
                new Paragraph({
                  alignment: AlignmentType.LEFT,
                  indent: { firstLine: 0 },
                  spacing: { line: 220, lineRule: LineRuleType.AUTO, before: 0, after: 0 },
                  children: [
                    new TextRun({
                      text: line.length > 0 ? line : ' ',
                      font: FONT_MONO,
                      size: SIZE_10PT,
                      color: COLOR_BLACK,
                    }),
                  ],
                })
            ),
          }),
        ],
      }),
    ],
  });

  const afterSpace = new Paragraph({
    alignment: AlignmentType.LEFT,
    indent: { firstLine: 0 },
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 140 },
    children: [new TextRun({ text: '', font: FONT_MAIN, size: SIZE_12PT })],
  });

  return [
    { element: header, estHeightPt: 12 + LINE_HEIGHT_14PT },
    { element: codeBox, estHeightPt: codeLines.length * 11.5 + 18 },
    { element: afterSpace, estHeightPt: 7 },
  ];
}

export function simulateSectionPages(
  section: FlowSection,
  startingPage: number
): {
  startPage: number;
  endPage: number;
  pagesUsed: number;
  lastPageFillPct: number;
  pageFillsPct: number[];
  subheadings: { title: string; page: number }[];
} {
  let currentPage = startingPage;
  let usedOnPage = 0;
  const pageUsage: number[] = [];
  const subheadings: { title: string; page: number }[] = [];

  for (let i = 0; i < section.blocks.length; i++) {
    const b = section.blocks[i];
    if (b.pageBreakBefore && i > 0) {
      pageUsage.push(Math.round((usedOnPage / PRINTABLE_HEIGHT_PT) * 100));
      currentPage += 1;
      usedOnPage = 0;
    }

    // Account for keepNext on headings/captions so simulation matches Word pagination
    const nextB = i + 1 < section.blocks.length ? section.blocks[i + 1] : null;
    const isCaptionOrHeading = Boolean(b.tocLabel) || b.pageBreakBefore || (b.estHeightPt < 60 && nextB && nextB.estHeightPt > 120);
    const neededPt = isCaptionOrHeading && nextB ? b.estHeightPt + Math.min(nextB.estHeightPt, 240) : b.estHeightPt;

    if (usedOnPage > 0 && usedOnPage + neededPt > PRINTABLE_HEIGHT_PT) {
      if (process.env.TRACE_PAGES === '1') {
        console.log(`  [${section.key}] Page ${currentPage} full at ${Math.round(usedOnPage)}pt (${Math.round((usedOnPage / PRINTABLE_HEIGHT_PT) * 100)}%) before block #${i} (h=${Math.round(b.estHeightPt)}, needed=${Math.round(neededPt)})`);
      }
      pageUsage.push(Math.round((usedOnPage / PRINTABLE_HEIGHT_PT) * 100));
      currentPage += 1;
      usedOnPage = b.estHeightPt;
    } else {
      usedOnPage += b.estHeightPt;
    }

    if (b.tocLabel) {
      subheadings.push({ title: b.tocLabel, page: currentPage });
    }
  }
  pageUsage.push(Math.round((usedOnPage / PRINTABLE_HEIGHT_PT) * 100));

  return {
    startPage: startingPage,
    endPage: currentPage,
    pagesUsed: currentPage - startingPage + 1,
    lastPageFillPct: pageUsage[pageUsage.length - 1],
    pageFillsPct: pageUsage,
    subheadings,
  };
}

export function makeTocDotLeaderRow(title: string, pageNum: number | string, bold = false): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    indent: { firstLine: 0 },
    tabStops: [
      {
        type: TabStopType.RIGHT,
        position: convertMillimetersToTwip(165),
        leader: LeaderType.DOT,
      },
    ],
    spacing: { line: 260, lineRule: LineRuleType.AUTO, before: bold ? 60 : 20, after: 20 },
    children: [
      new TextRun({
        text: `${title}\t${pageNum}`,
        font: FONT_MAIN,
        size: SIZE_14PT,
        bold,
        color: COLOR_BLACK,
      }),
    ],
  });
}

export async function buildCourseworkDocxBuffer(allChildren: Array<Paragraph | Table>): Promise<Buffer> {
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: FONT_MAIN,
            size: SIZE_14PT,
            color: COLOR_BLACK,
          },
          paragraph: {
            alignment: AlignmentType.JUSTIFIED,
            indent: { firstLine: INDENT_125CM },
            spacing: { line: 240, lineRule: LineRuleType.AUTO },
          },
        },
      },
    },
    sections: [
      {
        properties: {
          titlePage: true, // Титульный лист считается страницей 1, но номер не печатается
          page: {
            size: {
              width: convertMillimetersToTwip(210),
              height: convertMillimetersToTwip(297),
            },
            margin: {
              top: MARGIN_TOP,
              right: MARGIN_RIGHT,
              bottom: MARGIN_BOTTOM,
              left: MARGIN_LEFT,
            },
          },
        },
        footers: {
          first: new Footer({ children: [] }),
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                indent: { firstLine: 0 },
                children: [
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_MAIN,
                    size: SIZE_14PT,
                    color: COLOR_BLACK,
                  }),
                ],
              }),
            ],
          }),
        },
        children: allChildren,
      },
    ],
  });

  return await Packer.toBuffer(doc);
}
