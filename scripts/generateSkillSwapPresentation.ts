import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createSkillSwapPresentation } from '../src/services/pptxGenerator';

const FIGS_DIR = path.resolve(process.cwd(), 'scripts/figs');
fs.mkdirSync(FIGS_DIR, { recursive: true });

class PptxDiagramMvg {
  private lines: string[] = [];
  constructor(private w: number, private h: number, bg = '#FCFBFA') {
    this.lines.push(`fill "${bg}" stroke none rectangle 0,0 ${w},${h}`);
  }

  rect(x: number, y: number, w: number, h: number, fill: string, stroke = '#7A1C30', strokeWidth = 2, rx = 0) {
    if (rx > 0) {
      this.lines.push(`fill "${fill}" stroke "${stroke}" stroke-width ${strokeWidth} roundrectangle ${x},${y} ${x + w},${y + h} ${rx},${rx}`);
    } else {
      this.lines.push(`fill "${fill}" stroke "${stroke}" stroke-width ${strokeWidth} rectangle ${x},${y} ${x + w},${y + h}`);
    }
  }

  polygon(pts: [number, number][], fill: string, stroke = '#7A1C30', strokeWidth = 2) {
    const pStr = pts.map(([px, py]) => `${px},${py}`).join(' ');
    this.lines.push(`fill "${fill}" stroke "${stroke}" stroke-width ${strokeWidth} polygon ${pStr}`);
  }

  line(x1: number, y1: number, x2: number, y2: number, stroke = '#7A1C30', strokeWidth = 2.5) {
    this.lines.push(`stroke "${stroke}" stroke-width ${strokeWidth} line ${x1},${y1} ${x2},${y2}`);
  }

  arrow(pts: [number, number][], label?: string, lx?: number, ly?: number) {
    for (let i = 0; i < pts.length - 1; i++) {
      this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    }
    const [x1, y1] = pts[pts.length - 2];
    const [x2, y2] = pts[pts.length - 1];
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const sz = 12;
    this.polygon(
      [
        [x2, y2],
        [Math.round(x2 - sz * Math.cos(angle - Math.PI / 7)), Math.round(y2 - sz * Math.sin(angle - Math.PI / 7))],
        [Math.round(x2 - sz * Math.cos(angle + Math.PI / 7)), Math.round(y2 - sz * Math.sin(angle + Math.PI / 7))],
      ],
      '#7A1C30',
      '#7A1C30',
      1
    );
    if (label && lx !== undefined && ly !== undefined) {
      const bw = Math.round(label.length * 7.8 + 14);
      this.rect(lx - 6, ly - 14, bw, 22, '#FCFBFA', '#FCFBFA', 0);
      this.text(lx, ly - 12, label, 13, '#4A0A18', 'DejaVu-Sans-Bold');
    }
  }

  text(x: number, yTop: number, txt: string, size = 14, color = '#2B2118', font = 'DejaVu-Sans') {
    const safe = txt.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    this.lines.push(`gravity NorthWest fill "${color}" stroke none font "${font}" font-size ${size} text ${x},${yTop} '${safe}'`);
  }

  centeredText(cx: number, yCenter: number, txt: string, size = 14, color = '#2B2118', font = 'DejaVu-Sans') {
    const approxW = txt.length * size * 0.56;
    const x = Math.round(cx - approxW / 2);
    const yTop = Math.round(yCenter - size * 0.62);
    this.text(x, yTop, txt, size, color, font);
  }

  render(filename: string): string {
    const outPath = path.join(FIGS_DIR, filename);
    const content = `viewbox 0 0 ${this.w} ${this.h}\n` + this.lines.join('\n') + '\n';
    execFileSync('convert', ['-size', `${this.w}x${this.h}`, 'xc:#FCFBFA', '-draw', content, outPath]);
    return outPath;
  }
}

function buildSmartMatchSlideDiagram(): string {
  const g = new PptxDiagramMvg(1200, 560, '#FCFBFA');

  // Alice card
  g.rect(50, 50, 380, 360, '#FFFDF9', '#7A1C30', 3, 8);
  g.rect(50, 50, 380, 56, '#4A0A18', '#7A1C30', 2);
  g.centeredText(240, 78, 'Алиса Иванова (ID #1)', 18, '#E5C158', 'DejaVu-Sans-Bold');
  g.text(78, 135, 'ПРЕПОДАЁТ (teach):', 15, '#7A1C30', 'DejaVu-Sans-Bold');
  g.text(78, 168, '• Python & Django (Senior)', 15, '#2B2118');
  g.text(78, 240, 'ИЗУЧАЕТ (learn):', 15, '#9E7512', 'DejaVu-Sans-Bold');
  g.text(78, 272, '• Разговорный английский', 15, '#2B2118');
  g.text(78, 368, 'Баланс: 3 академ. часа • @alice_code', 13.5, '#5C4A3D');

  // Bob card
  g.rect(770, 50, 380, 360, '#FFFDF9', '#7A1C30', 3, 8);
  g.rect(770, 50, 380, 56, '#4A0A18', '#7A1C30', 2);
  g.centeredText(960, 78, 'Роберт (Боб) Смит (ID #2)', 18, '#E5C158', 'DejaVu-Sans-Bold');
  g.text(798, 135, 'ПРЕПОДАЁТ (teach):', 15, '#7A1C30', 'DejaVu-Sans-Bold');
  g.text(798, 168, '• Разговорный английский (C2)', 15, '#2B2118');
  g.text(798, 240, 'ИЗУЧАЕТ (learn):', 15, '#9E7512', 'DejaVu-Sans-Bold');
  g.text(798, 272, '• Python & Django (Junior)', 15, '#2B2118');
  g.text(798, 368, 'Баланс: 2 академ. часа • @bob_english', 13.5, '#5C4A3D');

  // Bidirectional arrows
  g.arrow([[430, 178], [770, 282]], 'Обучает Python & Django', 515, 206);
  g.arrow([[770, 178], [430, 282]], 'Обучает Английскому', 525, 268);

  // Synergy banner
  g.rect(340, 455, 520, 56, '#4A0A18', '#D4AF37', 2.5, 8);
  g.centeredText(600, 483, '100% Взаимный Бартер • Synergy Score = 2', 16.5, '#FFFFFF', 'DejaVu-Sans-Bold');

  return g.render('pptx_smart_match.png');
}

function buildAtomicFlowSlideDiagram(): string {
  const g = new PptxDiagramMvg(1240, 460, '#FCFBFA');
  const steps = [
    { x: 40, title: '1. Начало урока', l1: 'Соглашение сторон', l2: 'в чате (accepted)' },
    { x: 280, title: '2. Завершение', l1: 'Кнопка «Урок пройден', l2: '/ Завершить»' },
    { x: 520, title: '3. Блокировка БД', l1: '@transaction.atomic', l2: 'select_for_update()' },
    { x: 760, title: '4. Перевод 1 часа', l1: 'Студент: -1 ч', l2: 'Учитель: +1 ч' },
    { x: 1000, title: '5. Оценка урока', l1: 'Звёзды 1–5', l2: 'Отзыв по желанию' },
  ];

  steps.forEach((s, idx) => {
    g.rect(s.x, 90, 200, 200, '#FFFDF9', '#D4AF37', 2.5, 8);
    g.rect(s.x, 90, 200, 48, '#7A1C30', '#7A1C30', 1);
    g.centeredText(s.x + 100, 114, s.title, 14.5, '#FFFFFF', 'DejaVu-Sans-Bold');
    g.centeredText(s.x + 100, 185, s.l1, 14, '#2B2118');
    g.centeredText(s.x + 100, 215, s.l2, 14, '#2B2118');
    if (idx < steps.length - 1) {
      g.arrow([[s.x + 200, 190], [s.x + 240, 190]]);
    }
  });

  g.centeredText(620, 365, 'Гарантия целостности баланса: при сбое или нехватке часов (< 1 ч) транзакция полностью откатывается', 15, '#4A0A18', 'DejaVu-Sans-Bold');
  return g.render('pptx_atomic_flow.png');
}

function toDataUri(filePath: string, mime: string): string {
  const buf = fs.readFileSync(filePath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

async function main() {
  const crestPath = path.resolve(process.cwd(), 'src/assets/images/university_logo_crest_1794471197356.jpg');
  const dbSchemaPath = path.resolve(process.cwd(), 'scripts/figs/fig1_er_schema.png');
  const smartMatchPath = buildSmartMatchSlideDiagram();
  const atomicFlowPath = buildAtomicFlowSlideDiagram();

  const pptx = await createSkillSwapPresentation({
    crestDataUrl: toDataUri(crestPath, 'image/jpeg'),
    dbSchemaUrl: toDataUri(dbSchemaPath, 'image/png'),
    smartMatchUrl: toDataUri(smartMatchPath, 'image/png'),
    atomicFlowUrl: toDataUri(atomicFlowPath, 'image/png'),
  });

  const buffer = (await pptx.write({ outputType: 'nodebuffer' })) as Buffer;
  const rootOut = path.resolve(process.cwd(), 'SkillSwap_Presentation.pptx');
  const publicOut = path.resolve(process.cwd(), 'public/SkillSwap_Presentation.pptx');
  fs.writeFileSync(rootOut, buffer);
  fs.writeFileSync(publicOut, buffer);
  console.log(`Generated PPTX: ${rootOut} (${(buffer.length / 1024).toFixed(1)} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
