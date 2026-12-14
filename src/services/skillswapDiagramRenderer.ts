function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FCFBFA';
  ctx.fillRect(0, 0, w, h);
  return { canvas, ctx };
}

function drawTable(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  title: string,
  fields: { badge?: 'PK' | 'FK'; name: string; type: string }[]
) {
  const headerH = 34;
  const rowH = 24;
  const h = headerH + fields.length * rowH + 8;

  ctx.save();
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = '#7A1C30';
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = '#4A0A18';
  ctx.fillRect(x, y, w, headerH);
  ctx.fillStyle = '#E5C158';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + 22);

  ctx.textAlign = 'left';
  fields.forEach((f, idx) => {
    const ry = y + headerH + 20 + idx * rowH;
    ctx.font = f.badge ? 'bold 13px "Courier New", monospace' : '13px "Courier New", monospace';
    ctx.fillStyle = f.badge === 'PK' ? '#7A1C30' : f.badge === 'FK' ? '#9E7512' : '#2B2118';
    const label = `${f.badge ? f.badge + ' ' : '   '}${f.name}`;
    ctx.fillText(label, x + 10, ry);

    ctx.textAlign = 'right';
    ctx.font = '12px "Courier New", monospace';
    ctx.fillStyle = '#6B5A4D';
    ctx.fillText(f.type, x + w - 10, ry);
    ctx.textAlign = 'left';
  });
  ctx.restore();
}

function drawArrowLine(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  label?: string,
  labelPos?: [number, number]
) {
  ctx.save();
  ctx.strokeStyle = '#7A1C30';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.stroke();

  const last = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const angle = Math.atan2(last[1] - prev[1], last[0] - prev[0]);
  ctx.beginPath();
  ctx.moveTo(last[0], last[1]);
  ctx.lineTo(last[0] - 10 * Math.cos(angle - Math.PI / 7), last[1] - 10 * Math.sin(angle - Math.PI / 7));
  ctx.lineTo(last[0] - 10 * Math.cos(angle + Math.PI / 7), last[1] - 10 * Math.sin(angle + Math.PI / 7));
  ctx.closePath();
  ctx.fillStyle = '#7A1C30';
  ctx.fill();

  if (label && labelPos) {
    ctx.font = 'bold 12px Georgia, serif';
    const m = ctx.measureText(label);
    ctx.fillStyle = '#FCFBFA';
    ctx.fillRect(labelPos[0] - 4, labelPos[1] - 12, m.width + 8, 16);
    ctx.fillStyle = '#4A0A18';
    ctx.fillText(label, labelPos[0], labelPos[1]);
  }
  ctx.restore();
}

export function renderSkillSwapDbSchemaDataUrl(): string {
  const { canvas, ctx } = makeCanvas(1320, 740);

  drawTable(ctx, 40, 40, 320, 'User (Пользователь)', [
    { badge: 'PK', name: 'id', type: 'INTEGER' },
    { name: 'username', type: 'VARCHAR' },
    { name: 'age', type: 'INTEGER' },
    { name: 'time_balance', type: 'INTEGER' },
    { name: 'telegram_contact', type: 'VARCHAR' },
    { name: 'bio', type: 'TEXT' }
  ]);

  drawTable(ctx, 40, 340, 320, 'Category & Skill (Навыки)', [
    { badge: 'PK', name: 'id', type: 'INTEGER' },
    { badge: 'FK', name: 'category_id', type: 'INTEGER' },
    { name: 'name', type: 'VARCHAR' },
    { name: 'icon', type: 'VARCHAR' }
  ]);

  drawTable(ctx, 490, 40, 340, 'UserSkill (Компетенции)', [
    { badge: 'PK', name: 'id', type: 'INTEGER' },
    { badge: 'FK', name: 'user_id', type: 'INTEGER' },
    { badge: 'FK', name: 'skill_id', type: 'INTEGER' },
    { name: 'skill_type', type: 'teach|learn' },
    { name: 'level', type: 'VARCHAR' },
    { name: 'barter_wants', type: 'VARCHAR' }
  ]);

  drawTable(ctx, 490, 340, 340, 'ExchangeRequest (Обмен)', [
    { badge: 'PK', name: 'id', type: 'INTEGER' },
    { badge: 'FK', name: 'student_id', type: 'INTEGER' },
    { badge: 'FK', name: 'teacher_id', type: 'INTEGER' },
    { badge: 'FK', name: 'skill_id', type: 'INTEGER' },
    { name: 'status', type: 'pending|done' },
    { name: 'meeting_link', type: 'URL' },
    { name: 'created_at', type: 'DATETIME' }
  ]);

  drawTable(ctx, 960, 40, 320, 'Message (Чат)', [
    { badge: 'PK', name: 'id', type: 'INTEGER' },
    { badge: 'FK', name: 'sender_id', type: 'INTEGER' },
    { badge: 'FK', name: 'receiver_id', type: 'INTEGER' },
    { name: 'text', type: 'TEXT' },
    { name: 'is_read', type: 'BOOLEAN' },
    { name: 'timestamp', type: 'DATETIME' }
  ]);

  drawTable(ctx, 960, 380, 320, 'Review (Отзывы)', [
    { badge: 'PK', name: 'id', type: 'INTEGER' },
    { badge: 'FK', name: 'exchange_id', type: 'OneToOne' },
    { name: 'rating', type: 'INTEGER 1..5' },
    { name: 'comment', type: 'TEXT' },
    { name: 'created_at', type: 'DATETIME' }
  ]);

  drawArrowLine(ctx, [[360, 120], [490, 120]], '1:N (user_id)', [374, 110]);
  drawArrowLine(ctx, [[360, 400], [425, 400], [425, 170], [490, 170]], '1:N (skill_id)', [368, 280]);
  drawArrowLine(ctx, [[200, 226], [200, 290], [455, 290], [455, 420], [490, 420]], 'student/teacher', [250, 280]);
  drawArrowLine(ctx, [[830, 450], [960, 450]], '1:1 (exchange_id)', [840, 440]);
  drawArrowLine(ctx, [[360, 70], [420, 70], [420, 18], [895, 18], [895, 115], [960, 115]], 'sender / receiver', [570, 14]);

  ctx.fillStyle = '#5C4A3D';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Реляционная схема БД SkillSwap (Django ORM + SQLite) с внешними ключами и связями целостности', 40, 690);

  return canvas.toDataURL('image/png');
}

export function renderSmartMatchDiagramDataUrl(): string {
  const { canvas, ctx } = makeCanvas(1200, 560);

  // Box Alice
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = '#7A1C30';
  ctx.lineWidth = 3;
  ctx.fillRect(60, 90, 380, 360);
  ctx.strokeRect(60, 90, 380, 360);
  ctx.fillStyle = '#4A0A18';
  ctx.fillRect(60, 90, 380, 56);
  ctx.fillStyle = '#E5C158';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Алиса Иванова (ID #1)', 250, 125);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#7A1C30';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('ПРЕПОДАЁТ (teach):', 88, 195);
  ctx.fillStyle = '#2B2118';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('• Python & Django (Senior)', 88, 225);

  ctx.fillStyle = '#9E7512';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('ИЗУЧАЕТ (learn):', 88, 305);
  ctx.fillStyle = '#2B2118';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('• Разговорный английский', 88, 335);

  ctx.fillStyle = '#5C4A3D';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Баланс: 3 академ. часа · @alice_code', 88, 415);

  // Box Bob
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = '#7A1C30';
  ctx.lineWidth = 3;
  ctx.fillRect(760, 90, 380, 360);
  ctx.strokeRect(760, 90, 380, 360);
  ctx.fillStyle = '#4A0A18';
  ctx.fillRect(760, 90, 380, 56);
  ctx.fillStyle = '#E5C158';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Роберт (Боб) Смит (ID #2)', 950, 125);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#7A1C30';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('ПРЕПОДАЁТ (teach):', 788, 195);
  ctx.fillStyle = '#2B2118';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('• Разговорный английский (C2)', 788, 225);

  ctx.fillStyle = '#9E7512';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('ИЗУЧАЕТ (learn):', 788, 305);
  ctx.fillStyle = '#2B2118';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('• Python & Django (Junior)', 788, 335);

  ctx.fillStyle = '#5C4A3D';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Баланс: 2 академ. часа · @bob_english', 788, 415);

  // Bidirectional Arrows
  drawArrowLine(ctx, [[440, 215], [760, 325]], 'Обучает Python & Django', [515, 240]);
  drawArrowLine(ctx, [[760, 215], [440, 325]], 'Обучает Английскому', [520, 315]);

  // Bottom Synergy Banner
  ctx.fillStyle = '#4A0A18';
  ctx.fillRect(360, 480, 480, 52);
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2;
  ctx.strokeRect(360, 480, 480, 52);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('100% Взаимный Бартер · Synergy Score = 2', 600, 512);

  return canvas.toDataURL('image/png');
}

export function renderAtomicTimeFlowDataUrl(): string {
  const { canvas, ctx } = makeCanvas(1240, 460);

  const steps = [
    { x: 40, title: '1. Начало урока', desc: 'Соглашение сторон\nв чате (accepted)' },
    { x: 280, title: '2. Завершение', desc: 'Кнопка «Урок пройден\n/ Завершить»' },
    { x: 520, title: '3. Блокировка БД', desc: '@transaction.atomic\nselect_for_update()' },
    { x: 760, title: '4. Перевод 1 часа', desc: 'Студент: -1 ч\nУчитель: +1 ч' },
    { x: 1000, title: '5. Оценка урока', desc: 'Звёзды 1–5\nОтзыв по желанию' }
  ];

  steps.forEach((s, idx) => {
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2.5;
    ctx.fillRect(s.x, 110, 200, 190);
    ctx.strokeRect(s.x, 110, 200, 190);

    ctx.fillStyle = '#7A1C30';
    ctx.fillRect(s.x, 110, 200, 48);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.title, s.x + 100, 140);

    ctx.fillStyle = '#2B2118';
    ctx.font = '15px Georgia, serif';
    const lines = s.desc.split('\n');
    lines.forEach((ln, lIdx) => {
      ctx.fillText(ln, s.x + 100, 205 + lIdx * 26);
    });

    if (idx < steps.length - 1) {
      drawArrowLine(ctx, [[s.x + 200, 205], [s.x + 240, 205]]);
    }
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#4A0A18';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('Гарантия целостности баланса: при сбое или нехватке часов (< 1 ч) транзакция полностью откатывается', 620, 380);

  return canvas.toDataURL('image/png');
}
