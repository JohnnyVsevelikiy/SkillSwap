import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'scripts/figs');
fs.mkdirSync(OUT_DIR, { recursive: true });

class MvgBuilder {
  private lines: string[] = [];
  constructor(private w: number, private h: number, bg = '#FFFFFF') {
    this.lines.push(`fill "${bg}" stroke none rectangle 0,0 ${w},${h}`);
  }

  rect(x: number, y: number, w: number, h: number, fill: string, stroke = '#000000', strokeWidth = 2, rx = 0) {
    if (rx > 0) {
      this.lines.push(`fill "${fill}" stroke "${stroke}" stroke-width ${strokeWidth} roundrectangle ${x},${y} ${x + w},${y + h} ${rx},${rx}`);
    } else {
      this.lines.push(`fill "${fill}" stroke "${stroke}" stroke-width ${strokeWidth} rectangle ${x},${y} ${x + w},${y + h}`);
    }
  }

  polygon(pts: [number, number][], fill: string, stroke = '#000000', strokeWidth = 2) {
    const pStr = pts.map(([px, py]) => `${px},${py}`).join(' ');
    this.lines.push(`fill "${fill}" stroke "${stroke}" stroke-width ${strokeWidth} polygon ${pStr}`);
  }

  line(x1: number, y1: number, x2: number, y2: number, stroke = '#000000', strokeWidth = 2) {
    this.lines.push(`stroke "${stroke}" stroke-width ${strokeWidth} line ${x1},${y1} ${x2},${y2}`);
  }

  polyline(pts: [number, number][], stroke = '#000000', strokeWidth = 2, arrow = true, label?: string, lx?: number, ly?: number) {
    for (let i = 0; i < pts.length - 1; i++) {
      this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], stroke, strokeWidth);
    }
    if (arrow && pts.length >= 2) {
      const [x1, y1] = pts[pts.length - 2];
      const [x2, y2] = pts[pts.length - 1];
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const sz = 11;
      const ax1 = Math.round(x2 - sz * Math.cos(angle - Math.PI / 7));
      const ay1 = Math.round(y2 - sz * Math.sin(angle - Math.PI / 7));
      const ax2 = Math.round(x2 - sz * Math.cos(angle + Math.PI / 7));
      const ay2 = Math.round(y2 - sz * Math.sin(angle + Math.PI / 7));
      this.polygon([[x2, y2], [ax1, ay1], [ax2, ay2]], stroke, stroke, 1);
    }
    if (label && lx !== undefined && ly !== undefined) {
      const bw = Math.round(label.length * 7.4 + 12);
      this.rect(lx - 5, ly - 15, bw, 20, '#FFFFFF', '#FFFFFF', 0);
      this.text(lx, ly, label, 12.5, '#111111', 'DejaVu-Sans');
    }
  }

  text(x: number, yBaseline: number, txt: string, size = 14, color = '#000000', font = 'DejaVu-Sans') {
    const safe = txt.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    this.lines.push(`gravity NorthWest fill "${color}" stroke none font "${font}" font-size ${size} text ${x},${yBaseline} '${safe}'`);
  }

  centeredText(cx: number, yCenter: number, txt: string, size = 14, color = '#000000', font = 'DejaVu-Sans') {
    const approxW = txt.length * size * 0.56;
    const x = Math.round(cx - approxW / 2);
    const yTop = Math.round(yCenter - size * 0.62);
    this.text(x, yTop, txt, size, color, font);
  }

  render(filename: string) {
    const outPath = path.join(OUT_DIR, filename);
    const content = `viewbox 0 0 ${this.w} ${this.h}\n` + this.lines.join('\n') + '\n';
    execFileSync('convert', ['-size', `${this.w}x${this.h}`, 'xc:#FFFFFF', '-draw', content, outPath]);
    return outPath;
  }
}

function buildErDiagram() {
  const g = new MvgBuilder(1460, 880, '#FFFFFF');

  const drawTable = (x: number, y: number, w: number, title: string, fields: { k: string; name: string; type: string }[]) => {
    const hh = 36;
    const rh = 25;
    const h = hh + fields.length * rh + 14;
    g.rect(x, y, w, h, '#FFFFFF', '#000000', 2);
    g.rect(x, y, w, hh, '#EAEAEA', '#000000', 2);
    g.centeredText(x + w / 2, y + hh / 2, title, 14, '#000000', 'DejaVu-Sans-Bold');
    fields.forEach((f, idx) => {
      const fy = y + hh + 8 + idx * rh;
      const badge = f.k ? `[${f.k}] ` : '      ';
      g.text(x + 10, fy, `${badge}${f.name}`, 12.5, f.k ? '#000000' : '#222222', f.k ? 'DejaVu-Sans-Bold' : 'Liberation-Mono');
      g.text(x + w - 114, fy, f.type, 11.5, '#444444', 'Liberation-Mono');
    });
  };

  drawTable(35, 48, 355, 'users_user (Пользователь)', [
    { k: 'PK', name: 'id', type: 'INTEGER' },
    { k: '', name: 'username', type: 'VARCHAR(150)' },
    { k: '', name: 'first_name / last_name', type: 'VARCHAR(150)' },
    { k: '', name: 'age', type: 'INTEGER NULL' },
    { k: '', name: 'time_balance', type: 'INTEGER (>=0)' },
    { k: '', name: 'telegram_contact', type: 'VARCHAR(100)' },
    { k: '', name: 'bio / avatar', type: 'TEXT / IMAGE' },
  ]);

  drawTable(35, 345, 355, 'skills_category (Категория)', [
    { k: 'PK', name: 'id', type: 'INTEGER' },
    { k: '', name: 'name', type: 'VARCHAR(100)' },
    { k: '', name: 'icon', type: 'VARCHAR(50)' },
  ]);

  drawTable(35, 540, 355, 'skills_skill (Навык)', [
    { k: 'PK', name: 'id', type: 'INTEGER' },
    { k: 'FK', name: 'category_id -> category.id', type: 'INTEGER' },
    { k: '', name: 'name', type: 'VARCHAR(150)' },
  ]);

  drawTable(535, 48, 400, 'skills_userskill (Компетенции M:N)', [
    { k: 'PK', name: 'id', type: 'INTEGER' },
    { k: 'FK', name: 'user_id -> users_user.id', type: 'INTEGER' },
    { k: 'FK', name: 'skill_id -> skills_skill.id', type: 'INTEGER' },
    { k: '', name: 'skill_type', type: 'teach | learn' },
    { k: '', name: 'level', type: 'beginner..adv' },
    { k: '', name: 'description', type: 'TEXT' },
    { k: '', name: 'barter_wants', type: 'VARCHAR(255)' },
    { k: '', name: 'created_at', type: 'DATETIME' },
  ]);

  drawTable(535, 405, 400, 'exchanges_exchangerequest (Заявка)', [
    { k: 'PK', name: 'id', type: 'INTEGER' },
    { k: 'FK', name: 'student_id -> users_user.id', type: 'INTEGER' },
    { k: 'FK', name: 'teacher_id -> users_user.id', type: 'INTEGER' },
    { k: 'FK', name: 'skill_id -> skills_skill.id', type: 'INTEGER' },
    { k: '', name: 'status', type: 'pending..comp' },
    { k: '', name: 'message', type: 'TEXT' },
    { k: '', name: 'meeting_link', type: 'URL(200)' },
    { k: '', name: 'created_at / updated_at', type: 'DATETIME' },
  ]);

  drawTable(1070, 48, 360, 'exchanges_message (Чат)', [
    { k: 'PK', name: 'id', type: 'INTEGER' },
    { k: 'FK', name: 'sender_id -> users_user.id', type: 'INTEGER' },
    { k: 'FK', name: 'receiver_id -> users_user.id', type: 'INTEGER' },
    { k: '', name: 'text', type: 'TEXT' },
    { k: '', name: 'timestamp', type: 'DATETIME IDX' },
    { k: '', name: 'is_read', type: 'BOOLEAN IDX' },
  ]);

  drawTable(1070, 405, 360, 'exchanges_review (Отзыв)', [
    { k: 'PK', name: 'id', type: 'INTEGER' },
    { k: 'FK', name: 'exchange_id (OneToOne)', type: 'INTEGER UQ' },
    { k: '', name: 'rating', type: 'SMALLINT 1..5' },
    { k: '', name: 'comment', type: 'TEXT' },
    { k: '', name: 'created_at', type: 'DATETIME' },
  ]);

  g.polyline([[212, 470], [212, 540]], '#000000', 2, true, '1:N (category_id)', 222, 502);
  g.polyline([[390, 118], [535, 118]], '#000000', 2, true, '1:N (user_id)', 402, 95);
  g.polyline([[390, 610], [472, 610], [472, 145], [535, 145]], '#000000', 2, true, '1:N (skill_id)', 405, 375);
  g.polyline([[390, 195], [428, 195], [428, 490], [535, 490]], '#000000', 2, true, '1:N (student/teacher)', 325, 315);
  g.polyline([[390, 636], [492, 636], [492, 540], [535, 540]], '#000000', 2, true, '1:N (skill_id)', 402, 655);
  g.polyline([[935, 480], [1070, 480]], '#000000', 2, true, '1:1 (exchange_id)', 942, 456);
  g.polyline([[212, 48], [212, 18], [995, 18], [995, 115], [1070, 115]], '#000000', 2, true, '1:N (sender_id / receiver_id)', 560, 10);

  g.text(35, 838, 'Обозначения: PK — первичный ключ (Primary Key); FK — внешний ключ (Foreign Key); M:N — связь многие ко многим через промежуточную таблицу.', 13, '#333333');
  return g.render('fig1_er_schema.png');
}

function buildComponentsDiagram() {
  const g = new MvgBuilder(1360, 680, '#FFFFFF');

  const drawBox = (x: number, y: number, w: number, h: number, title: string, items: string[], fill = '#F7F7F7') => {
    g.rect(x, y, w, h, fill, '#000000', 2, 10);
    g.line(x, y + 40, x + w, y + 40, '#000000', 1.5);
    g.centeredText(x + w / 2, y + 20, title, 14, '#000000', 'DejaVu-Sans-Bold');
    items.forEach((it, i) => {
      g.text(x + 16, y + 50 + i * 26, it, 12.5, '#111111', 'Liberation-Mono');
    });
  };

  drawBox(55, 55, 325, 245, 'Уровень представления (UI)', [
    '• templates/base.html',
    '• templates/skills/catalog.html',
    '• templates/exchanges/match.html',
    '• templates/exchanges/dialog.html',
    '• templates/users/teacher_profile',
    '• Bootstrap 5 + HTMX (3s poll)',
  ], '#FAFAFA');

  drawBox(500, 55, 360, 245, 'Маршрутизация и контроллеры', [
    '• skillswap/urls.py (корневой)',
    '• skills/urls.py -> catalog_view',
    '• users/urls.py -> teacher_profile',
    '• exchanges/urls.py ->',
    '   smart_match_view, dialog_view,',
    '   complete_exchange_view',
  ], '#F2F2F2');

  drawBox(985, 55, 320, 245, 'Формы и валидация', [
    '• users/forms.py:',
    '   CustomUserCreationForm',
    '   UserProfileForm',
    '   AddUserSkillForm',
    '• clean(): запрет самозаписи',
    '• Проверка time_balance >= 1',
  ], '#FAFAFA');

  drawBox(200, 410, 460, 205, 'Уровень бизнес-логики и моделей (Django ORM)', [
    '• users/models.py -> User (time_balance, rating)',
    '• skills/models.py -> Category, Skill, UserSkill',
    '• exchanges/models.py -> ExchangeRequest,',
    '   Review, Message, complete_exchange()',
    '• @transaction.atomic + select_for_update()',
  ], '#EFEFEF');

  drawBox(810, 410, 410, 205, 'Уровень хранения данных (СУБД)', [
    '• SQLite (django_project/db.sqlite3)',
    '• Индексы timestamp, is_read',
    '• Ограничения unique_together',
    '• Каскадное удаление (CASCADE)',
    '• Медиа-файлы: static/ и media/',
  ], '#EAEAEA');

  g.polyline([[380, 145], [500, 145]], '#000000', 2, true, 'HTTP / HTMX', 392, 134);
  g.polyline([[500, 205], [380, 205]], '#000000', 2, true, 'HTML / Partials', 390, 232);
  g.polyline([[860, 175], [985, 175]], '#000000', 2, true, 'POST / clean()', 872, 163);
  g.polyline([[680, 300], [680, 360], [430, 360], [430, 410]], '#000000', 2, true, 'QuerySet / Prefetch', 465, 348);
  g.polyline([[660, 512], [810, 512]], '#000000', 2, true, 'SQL + Row Lock', 675, 498);

  return g.render('fig2_components.png');
}

function buildSmartMatchFlowchart() {
  const g = new MvgBuilder(1100, 900, '#FFFFFF');
  const cx = 420;

  const terminal = (y: number, txt: string) => {
    g.rect(cx - 150, y, 300, 52, '#F5F5F5', '#000000', 2, 26);
    g.centeredText(cx, y + 26, txt, 14, '#000000', 'DejaVu-Sans-Bold');
  };
  const processBox = (x: number, y: number, w: number, h: number, line1: string, line2?: string) => {
    g.rect(x, y, w, h, '#FFFFFF', '#000000', 2);
    if (line2) {
      g.centeredText(x + w / 2, y + h / 2 - 11, line1, 13, '#000000');
      g.centeredText(x + w / 2, y + h / 2 + 12, line2, 13, '#000000');
    } else {
      g.centeredText(x + w / 2, y + h / 2, line1, 13, '#000000');
    }
  };
  const decision = (y: number, line1: string, line2?: string) => {
    const hw = 185;
    const hh = 50;
    g.polygon([[cx, y], [cx + hw, y + hh], [cx, y + hh * 2], [cx - hw, y + hh]], '#FFFFFF', '#000000', 2);
    if (line2) {
      g.centeredText(cx, y + hh - 10, line1, 13, '#000000');
      g.centeredText(cx, y + hh + 12, line2, 13, '#000000');
    } else {
      g.centeredText(cx, y + hh, line1, 13, '#000000');
    }
  };

  terminal(28, 'Начало (smart_match_view)');
  g.polyline([[cx, 80], [cx, 118]], '#000000', 2, true);

  processBox(cx - 215, 118, 430, 66, 'Извлечение ID навыков пользователя:', 'my_learn_ids (learn) и my_teach_ids (teach)');
  g.polyline([[cx, 184], [cx, 222]], '#000000', 2, true);

  decision(222, 'my_learn_ids и my_teach_ids', 'оба не пусты?');
  g.polyline([[cx + 185, 272], [820, 272], [820, 340]], '#000000', 2, true, 'Нет', 660, 262);
  processBox(660, 340, 320, 66, 'Вывод подсказки заполнить', 'навыки «Могу научить» и «Изучаю»');

  g.polyline([[cx, 322], [cx, 370]], '#000000', 2, true, 'Да', cx + 12, 350);

  processBox(cx - 235, 370, 470, 74, 'ORM-запрос кандидатов с filter() + distinct()', 'и prefetch_related(user_skills, teacher_exchanges__review)');
  g.polyline([[cx, 444], [cx, 488]], '#000000', 2, true);

  processBox(cx - 235, 488, 470, 70, 'Для каждого кандидата: пересечение списков', 'they_teach (teach ∩ my_learn) и they_learn (learn ∩ my_teach)');
  g.polyline([[cx, 558], [cx, 598]], '#000000', 2, true);

  decision(598, 'they_teach и they_learn', 'не пусты?');
  g.polyline([[cx + 185, 648], [820, 648], [820, 766], [cx + 225, 766]], '#000000', 2, true, 'Нет (пропуск)', 630, 638);
  g.polyline([[cx, 698], [cx, 735]], '#000000', 2, true, 'Да', cx + 12, 720);

  processBox(cx - 225, 735, 450, 64, 'Расчёт synergy_score = |they_teach| + |they_learn|', 'и сортировка по убыванию synergy_score и avg_rating');
  g.polyline([[cx, 799], [cx, 832]], '#000000', 2, true);

  g.polyline([[820, 406], [1025, 406], [1025, 858], [cx + 150, 858]], '#000000', 2, true);
  terminal(832, 'Конец (render match.html)');

  return g.render('fig3_smart_match_algo.png');
}

function buildAtomicFlowchart() {
  const g = new MvgBuilder(1100, 840, '#FFFFFF');
  const cx = 420;

  const terminal = (y: number, txt: string) => {
    g.rect(cx - 160, y, 320, 50, '#F5F5F5', '#000000', 2, 25);
    g.centeredText(cx, y + 25, txt, 14, '#000000', 'DejaVu-Sans-Bold');
  };
  const processBox = (x: number, y: number, w: number, h: number, l1: string, l2?: string) => {
    g.rect(x, y, w, h, '#FFFFFF', '#000000', 2);
    if (l2) {
      g.centeredText(x + w / 2, y + h / 2 - 11, l1, 13, '#000000');
      g.centeredText(x + w / 2, y + h / 2 + 11, l2, 13, '#000000');
    } else {
      g.centeredText(x + w / 2, y + h / 2, l1, 13, '#000000');
    }
  };
  const decision = (y: number, l1: string, l2?: string) => {
    g.polygon([[cx, y], [cx + 180, y + 48], [cx, y + 96], [cx - 180, y + 48]], '#FFFFFF', '#000000', 2);
    if (l2) {
      g.centeredText(cx, y + 38, l1, 13, '#000000');
      g.centeredText(cx, y + 58, l2, 13, '#000000');
    } else {
      g.centeredText(cx, y + 48, l1, 13, '#000000');
    }
  };

  terminal(28, 'Начало (complete_exchange)');
  g.polyline([[cx, 78], [cx, 114]], '#000000', 2, true);

  decision(114, 'status == "accepted"?');
  g.polyline([[cx + 180, 162], [840, 162], [840, 232]], '#000000', 2, true, 'Нет', 660, 152);
  processBox(670, 232, 340, 64, 'ValidationError:', 'Урок ещё не подтверждён');

  g.polyline([[cx, 210], [cx, 250]], '#000000', 2, true, 'Да', cx + 12, 232);
  processBox(cx - 230, 250, 460, 64, 'Открытие блока with transaction.atomic():', 'select_for_update() на строках student и teacher');
  g.polyline([[cx, 314], [cx, 355]], '#000000', 2, true);

  decision(355, 'student.time_balance >= 1?');
  g.polyline([[cx + 180, 403], [840, 403], [840, 470]], '#000000', 2, true, 'Нет', 660, 393);
  processBox(670, 470, 340, 64, 'ROLLBACK + ValidationError:', 'Недостаточно часов на балансе');

  g.polyline([[cx, 451], [cx, 495]], '#000000', 2, true, 'Да', cx + 12, 476);
  processBox(cx - 210, 495, 420, 64, 'student.time_balance -= 1', 'teacher.time_balance += 1');
  g.polyline([[cx, 559], [cx, 600]], '#000000', 2, true);

  processBox(cx - 210, 600, 420, 64, 'Сохранение в БД (update_fields)', 'self.status = "completed" и COMMIT');
  g.polyline([[cx, 664], [cx, 745]], '#000000', 2, true);

  g.polyline([[1010, 264], [1048, 264], [1048, 770], [cx + 160, 770]], '#000000', 2, true);
  g.polyline([[1010, 502], [1048, 502]], '#000000', 2, false);

  terminal(745, 'Конец (возврат True)');
  return g.render('fig4_atomic_exchange_algo.png');
}

function buildSmartMatchUiScreen() {
  const g = new MvgBuilder(1360, 760, '#FCFBFA');

  g.rect(0, 0, 1360, 76, '#4A0A18', '#D4AF37', 2);
  g.centeredText(190, 38, 'SKILLSWAP • АКАДЕМИЯ', 21, '#E5C158', 'DejaVu-Sans-Bold');
  g.rect(400, 18, 150, 40, '#8B1A32', '#E5C158', 1.5, 6);
  g.centeredText(475, 38, 'Smart Match', 13, '#FFFFFF', 'DejaVu-Sans-Bold');
  g.text(580, 44, 'Официальный Чат   Кафедра Учителя   Реестр Сессий   Каталог', 13, '#F5E6CA');
  g.rect(1115, 18, 215, 40, '#2B050D', '#D4AF37', 1.5, 6);
  g.centeredText(1222, 38, '3 Академ. Ч • Алиса (#1)', 12.5, '#E5C158', 'DejaVu-Sans-Bold');

  g.rect(45, 100, 1270, 145, '#FFFDF7', '#D4AF37', 2, 12);
  g.rect(75, 118, 430, 30, '#7A1C30', '#C59B27', 1, 4);
  g.centeredText(290, 133, 'УНИВЕРСИТЕТСКИЙ РЕЕСТР ВЗАИМНОГО ПОДБОРА', 11.5, '#FFFFFF', 'DejaVu-Sans-Bold');
  g.text(75, 180, 'Академический Двунаправленный Бартер Знаний', 22, '#4A0A18', 'DejaVu-Sans-Bold');
  g.text(75, 215, 'Текущий профиль (Алиса Иванова):   [Преподает: Python & Django, Git]   [Изучает: Разговорный английский]', 13.5, '#5C4A3D');

  const drawMatchCard = (
    x: number,
    letter: string,
    reg: string,
    nameLine: string,
    metaLine: string,
    teachName: string,
    teachDesc: string,
    learnName: string,
    learnDesc: string,
    chatBtnLabel: string
  ) => {
    g.rect(x, 270, 615, 450, '#FFFDF9', '#C59B27', 2, 12);
    g.rect(x + 25, 290, 270, 32, '#7A1C30', '#D4AF37', 1, 5);
    g.centeredText(x + 160, 306, 'Синерджи-Скор: 2 / 100% Бартер', 12, '#FFFFFF', 'DejaVu-Sans-Bold');
    g.text(x + 495, 312, reg, 12.5, '#8B1A32', 'DejaVu-Sans-Bold');

    g.rect(x + 25, 342, 54, 54, '#4A0A18', '#D4AF37', 2, 27);
    g.centeredText(x + 52, 369, letter, 22, '#E5C158', 'DejaVu-Sans-Bold');
    g.text(x + 97, 364, nameLine, 15.5, '#3B0713', 'DejaVu-Sans-Bold');
    g.text(x + 97, 390, metaLine, 12.5, '#5C4A3D');

    g.rect(x + 25, 418, 565, 210, '#FCF8EE', '#E6D7B8', 1.5, 8);
    g.text(x + 45, 430, '● ДИСЦИПЛИНЫ ДЛЯ ПОЛУЧЕНИЯ:', 12, '#7A1C30', 'DejaVu-Sans-Bold');
    g.rect(x + 45, 452, 525, 58, '#FFFDF7', '#D6BE8C', 1, 6);
    g.text(x + 60, 462, teachName, 13.5, '#3B0713', 'DejaVu-Sans-Bold');
    g.text(x + 60, 486, teachDesc, 12, '#5C4A3D');

    g.text(x + 45, 526, '● ДИСЦИПЛИНЫ ДЛЯ ПРЕПОДАВАНИЯ:', 12, '#8B1A32', 'DejaVu-Sans-Bold');
    g.rect(x + 45, 548, 525, 58, '#FFFDF7', '#D6BE8C', 1, 6);
    g.text(x + 60, 558, learnName, 13.5, '#3B0713', 'DejaVu-Sans-Bold');
    g.text(x + 60, 582, learnDesc, 12, '#5C4A3D');

    g.rect(x + 25, 648, 275, 46, '#7A1C30', '#D4AF37', 1.5, 8);
    g.centeredText(x + 162, 671, 'Записаться на урок (1 час)', 13, '#FFFFFF', 'DejaVu-Sans-Bold');
    g.rect(x + 315, 648, 275, 46, '#FFFDF7', '#7A1C30', 1.5, 8);
    g.centeredText(x + 452, 671, chatBtnLabel, 13, '#7A1C30', 'DejaVu-Sans-Bold');
  };

  drawMatchCard(
    45,
    'B',
    'Реестр #002',
    'Роберт (Боб) Смит   [ID: #2]   Возраст: 29 лет',
    '@bob_english  •  4.8 ★ / 5.0  •  Уроков: 18  •  Telegram: @bob_english',
    'Разговорный английский (C2)',
    '[Продвинутый] Подготовка к IELTS, свободно и без барьера',
    'Python & Django (Junior)',
    'Готов обменять на: Продвинутый Python / Разбор Django ORM',
    'Открыть чат с Бобом'
  );

  drawMatchCard(
    700,
    'E',
    'Реестр #003',
    'Елена Волкова   [ID: #3]   Возраст: 27 лет',
    '@elena_ux  •  4.7 ★ / 5.0  •  Уроков: 12  •  Telegram: @elena_ux',
    'UI/UX Дизайн в Figma',
    '[Продвинутый] Автолейауты, компоненты, дизайн-системы',
    'Python & Django (Beginner)',
    'Готов обменять на: Проектирование backend на Django',
    'Открыть чат с Еленой'
  );

  return g.render('fig5_ui_smart_match.png');
}

function buildChatUiScreen() {
  const g = new MvgBuilder(1360, 760, '#FCFBFA');

  g.rect(0, 0, 1360, 72, '#4A0A18', '#D4AF37', 2);
  g.text(30, 26, 'SKILLSWAP • ОФИЦИАЛЬНЫЙ АКАДЕМИЧЕСКИЙ ЧАТ', 19, '#E5C158', 'DejaVu-Sans-Bold');
  g.rect(1120, 16, 210, 40, '#2B050D', '#D4AF37', 1.5, 6);
  g.centeredText(1225, 36, 'Баланс: 3 Академ. Ч', 12.5, '#E5C158', 'DejaVu-Sans-Bold');

  // Sidebar contacts
  g.rect(40, 96, 320, 624, '#FFFDF7', '#D4AF37', 2, 10);
  g.rect(40, 96, 320, 48, '#4A0A18', '#D4AF37', 1.5);
  g.centeredText(200, 120, 'Диалоги участников', 14, '#E5C158', 'DejaVu-Sans-Bold');
  g.rect(55, 162, 290, 68, '#F5E9CE', '#7A1C30', 1.5, 8);
  g.text(72, 174, 'Роберт (Боб) Смит  [Онлайн]', 13.5, '#3B0713', 'DejaVu-Sans-Bold');
  g.text(72, 200, 'Договорились на 18:00 по Meet...', 12, '#5C4A3D');
  g.rect(55, 244, 290, 66, '#FFFFFF', '#E6D7B8', 1, 8);
  g.text(72, 256, 'Елена Волкова  (1 непроч.)', 13.5, '#3B0713', 'DejaVu-Sans-Bold');
  g.text(72, 282, 'Пришлю макет в Figma вечером', 12, '#5C4A3D');

  // Main Chat Window
  g.rect(385, 96, 935, 624, '#FFFFFF', '#D4AF37', 2, 10);
  g.rect(385, 96, 935, 92, '#FCF8EE', '#D4AF37', 1.5);
  g.text(410, 114, 'Диалог: Роберт (Боб) Смит (@bob_english)', 15.5, '#3B0713', 'DejaVu-Sans-Bold');
  g.text(410, 144, 'Статус: Подтверждена • Разговорный английский (C2)', 12, '#7A1C30');

  g.rect(800, 110, 230, 40, '#7A1C30', '#D4AF37', 1.5, 6);
  g.centeredText(915, 130, 'Начать урок', 13, '#FFFFFF', 'DejaVu-Sans-Bold');
  g.text(786, 158, 'урок начнется после соглашения двух сторон', 10.5, '#5C4A3D');

  g.rect(1050, 110, 248, 40, '#2E5E3E', '#D4AF37', 1.5, 6);
  g.centeredText(1174, 130, 'Урок пройден / Завершить', 12.5, '#FFFFFF', 'DejaVu-Sans-Bold');

  // Messages
  g.rect(420, 214, 520, 64, '#FBF6EA', '#D6BE8C', 1, 8);
  g.text(438, 226, 'Боб: Привет! Готов провести практику английского сегодня.', 13, '#2B2118');
  g.text(438, 252, '14:10 • Прочитано', 11, '#7A6855');

  g.rect(740, 298, 540, 64, '#7A1C30', '#D4AF37', 1, 8);
  g.text(758, 310, 'Алиса: Отлично! Подтверждаю, начинаем сессию в чате.', 13, '#FFFFFF');
  g.text(758, 336, '14:12 • Доставлено', 11, '#E8D2A0');

  // Embedded Review Modal Preview
  g.rect(455, 384, 795, 250, '#FFFDF7', '#7A1C30', 2, 10);
  g.rect(455, 384, 795, 42, '#4A0A18', '#D4AF37', 1.5);
  g.centeredText(760, 405, 'Оценка завершённого урока (необязательный текстовый отзыв)', 14, '#E5C158', 'DejaVu-Sans-Bold');
  g.text(480, 442, 'Оценка преподавателя:   ★  ★  ★  ★  ★   (5 из 5)', 16, '#9E7512', 'DejaVu-Sans-Bold');
  g.text(480, 476, 'Отзыв (по желанию, можно оставить пустым):', 13, '#3B0713', 'DejaVu-Sans-Bold');
  g.rect(480, 502, 740, 58, '#FFFFFF', '#C59B27', 1.5, 6);
  g.text(496, 520, 'Очень понятный разбор разговорной лексики и времён!', 13, '#5C4A3D');
  g.rect(480, 574, 230, 42, '#7A1C30', '#D4AF37', 1.5, 6);
  g.centeredText(595, 595, 'Сохранить оценку', 13, '#FFFFFF', 'DejaVu-Sans-Bold');
  g.rect(730, 574, 210, 42, '#F5E9CE', '#C59B27', 1, 6);
  g.centeredText(835, 595, 'Закрыть без отзыва', 12.5, '#4A0A18');

  // Input box
  g.rect(410, 654, 760, 46, '#FCFBFA', '#C59B27', 1.5, 8);
  g.text(430, 669, 'Введите сообщение собеседнику...', 13, '#887766');
  g.rect(1185, 654, 115, 46, '#7A1C30', '#D4AF37', 1.5, 8);
  g.centeredText(1242, 677, 'Отправить', 13, '#FFFFFF', 'DejaVu-Sans-Bold');

  return g.render('fig6_ui_chat_lesson.png');
}

function buildCatalogProfileUiScreen() {
  const g = new MvgBuilder(1360, 760, '#FCFBFA');

  // Header
  g.rect(0, 0, 1360, 72, '#4A0A18', '#D4AF37', 2);
  g.text(30, 26, 'SKILLSWAP • КАТАЛОГ ДИСЦИПЛИН И КАФЕДРА ПРЕПОДАВАТЕЛЕЙ', 18, '#E5C158', 'DejaVu-Sans-Bold');
  g.rect(1120, 16, 210, 40, '#2B050D', '#D4AF37', 1.5, 6);
  g.centeredText(1225, 36, 'Баланс: 3 Академ. Ч', 12.5, '#E5C158', 'DejaVu-Sans-Bold');

  // Search & category filter bar
  g.rect(40, 94, 1280, 108, '#FFFDF7', '#D4AF37', 2, 10);
  g.rect(62, 112, 620, 38, '#FFFFFF', '#C59B27', 1.5, 6);
  g.text(80, 124, 'Поиск: Django, Python, Английский, Figma...', 13, '#6C5A4C');
  g.rect(700, 112, 190, 38, '#7A1C30', '#D4AF37', 1.5, 6);
  g.centeredText(795, 131, 'Найти курс', 13, '#FFFFFF', 'DejaVu-Sans-Bold');

  const cats = ['Все (18)', 'Программирование', 'Иностранные языки', 'Дизайн', 'Математика', 'Музыка'];
  cats.forEach((c, idx) => {
    const cx = 62 + idx * 195;
    const active = idx === 1;
    g.rect(cx, 162, 182, 28, active ? '#7A1C30' : '#F5E9CE', '#C59B27', 1, 5);
    g.centeredText(cx + 91, 176, c, 11.5, active ? '#FFFFFF' : '#4A0A18', active ? 'DejaVu-Sans-Bold' : 'DejaVu-Sans');
  });

  // Left: Catalog cards
  g.rect(40, 224, 620, 496, '#FFFDF7', '#D4AF37', 2, 10);
  g.rect(40, 224, 620, 42, '#4A0A18', '#D4AF37', 1.5);
  g.text(62, 238, 'Найденные курсы (Категория: Программирование)', 14, '#E5C158', 'DejaVu-Sans-Bold');

  const items = [
    { title: 'Python & Django (Продвинутый)', teacher: 'Алиса Иванова • 4.9 ★ • @alice_code', barter: 'Обмен на: Разговорный английский (практика)' },
    { title: 'Алгоритмы и Матанализ', teacher: 'Дмитрий Соколов • 5.0 ★ • @dima_math', barter: 'Обмен на: Английский или Испанский B1' },
    { title: 'FastAPI и асинхронный Python', teacher: 'Виктор Морозов • 4.8 ★ • @victor_photo', barter: 'Обмен на: Фотография или UI/UX в Figma' },
  ];
  items.forEach((it, idx) => {
    const iy = 282 + idx * 140;
    g.rect(60, iy, 580, 124, '#FCF8EE', '#D6BE8C', 1.5, 8);
    g.text(80, iy + 16, it.title, 15, '#3B0713', 'DejaVu-Sans-Bold');
    g.text(80, iy + 44, it.teacher, 12.5, '#7A1C30');
    g.text(80, iy + 68, it.barter, 12.5, '#5C4A3D');
    g.rect(420, iy + 82, 200, 32, '#7A1C30', '#D4AF37', 1, 6);
    g.centeredText(520, iy + 98, 'Профиль и запись', 12, '#FFFFFF', 'DejaVu-Sans-Bold');
  });

  // Right: Public teacher profile card
  g.rect(685, 224, 635, 496, '#FFFDF7', '#D4AF37', 2, 10);
  g.rect(685, 224, 635, 42, '#4A0A18', '#D4AF37', 1.5);
  g.text(708, 238, 'Публичный профиль преподавателя (/users/1/)', 14, '#E5C158', 'DejaVu-Sans-Bold');

  g.rect(710, 284, 62, 62, '#4A0A18', '#D4AF37', 2, 31);
  g.centeredText(741, 315, 'А', 24, '#E5C158', 'DejaVu-Sans-Bold');
  g.text(790, 290, 'Алиса Иванова  (Возраст: 24 года)', 16, '#3B0713', 'DejaVu-Sans-Bold');
  g.text(790, 318, 'Рейтинг: 4.9 ★ (14 уроков)  •  Telegram: @alice_code', 12.5, '#7A1C30');
  g.text(710, 364, 'О себе: Backend-разработчик (Django 5, DRF, SQL). Помогу с БД и архитектурой.', 12.5, '#5C4A3D');

  g.rect(710, 396, 585, 118, '#FCF8EE', '#D6BE8C', 1, 8);
  g.text(728, 410, 'Отзывы учеников по завершённым урокам:', 12.5, '#3B0713', 'DejaVu-Sans-Bold');
  g.text(728, 438, '★★★★★  Роберт Смит: «Отлично объяснила миграции и ORM без N+1!»', 12, '#5C4A3D');
  g.text(728, 466, '★★★★★  Елена Волкова: «Разобрали транзакции и формы за один час.»', 12, '#5C4A3D');

  g.rect(710, 532, 585, 106, '#FFFFFF', '#C59B27', 1.5, 8);
  g.text(728, 546, 'Запись на занятие (стоимость: 1 академический час):', 12.5, '#3B0713', 'DejaVu-Sans-Bold');
  g.rect(728, 574, 548, 44, '#FCFBFA', '#D6BE8C', 1, 6);
  g.text(742, 590, 'Цель занятия: Разбор алгоритма Smart Match и prefetch_related...', 12, '#6C5A4C');

  g.rect(710, 654, 290, 44, '#7A1C30', '#D4AF37', 1.5, 8);
  g.centeredText(855, 676, 'Отправить заявку (1 час)', 13, '#FFFFFF', 'DejaVu-Sans-Bold');
  g.rect(1015, 654, 280, 44, '#F5E9CE', '#7A1C30', 1.5, 8);
  g.centeredText(1155, 676, 'Написать в Telegram', 13, '#7A1C30', 'DejaVu-Sans-Bold');

  return g.render('fig7_ui_catalog_profile.png');
}

const files = [
  buildErDiagram(),
  buildComponentsDiagram(),
  buildSmartMatchFlowchart(),
  buildAtomicFlowchart(),
  buildSmartMatchUiScreen(),
  buildChatUiScreen(),
  buildCatalogProfileUiScreen(),
];
console.log('Generated diagrams:', files);
