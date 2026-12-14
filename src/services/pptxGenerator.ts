import PptxGenJS from 'pptxgenjs';
import {
  renderAtomicTimeFlowDataUrl,
  renderSkillSwapDbSchemaDataUrl,
  renderSmartMatchDiagramDataUrl,
} from './skillswapDiagramRenderer';

const DEFAULT_CREST_URL = new URL('../assets/images/university_logo_crest_1794471197356.jpg', import.meta.url).href;

const COLORS = {
  bg: 'FCFBFA',
  cardBg: 'FFFDF7',
  softCream: 'FBF6EA',
  badgeBg: 'F5E9CE',
  burgundyDark: '3B0713',
  burgundy: '4A0A18',
  burgundyAccent: '7A1C30',
  burgundyMid: '8B1A32',
  gold: 'D4AF37',
  goldBright: 'E5C158',
  goldMuted: 'C59B27',
  text: '2B2118',
  textMuted: '5C4A3D',
  borderLight: 'E6D7B8',
  white: 'FFFFFF',
  codeBg: '230910',
  codeText: 'F5E6CA',
};

const FONT_HEAD = 'Georgia';
const FONT_BODY = 'Georgia';

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  try {
    if (typeof fetch === 'undefined' || typeof FileReader === 'undefined') {
      return null;
    }
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function addSlideHeader(
  slide: PptxGenJS.Slide,
  sectionLabel: string,
  title: string,
  slideNumber: number,
  totalSlides: number
) {
  slide.background = { color: COLORS.bg };

  // Top academic burgundy strip + gold border
  slide.addShape('rect', {
    x: 0,
    y: 0,
    w: 13.33,
    h: 1.08,
    fill: { color: COLORS.burgundyDark },
    line: { color: COLORS.burgundyDark, width: 0 },
  });
  slide.addShape('rect', {
    x: 0,
    y: 1.08,
    w: 13.33,
    h: 0.05,
    fill: { color: COLORS.gold },
    line: { color: COLORS.gold, width: 0 },
  });

  // Section badge
  slide.addText(sectionLabel.toUpperCase(), {
    x: 0.55,
    y: 0.14,
    w: 9.5,
    h: 0.24,
    fontFace: FONT_HEAD,
    fontSize: 10,
    bold: true,
    color: COLORS.goldBright,
    charSpacing: 1.5,
  });

  // Main slide title
  slide.addText(title, {
    x: 0.55,
    y: 0.39,
    w: 11.4,
    h: 0.55,
    fontFace: FONT_HEAD,
    fontSize: 22,
    bold: true,
    color: COLORS.white,
  });

  // Slide badge on top right
  slide.addShape('roundRect', {
    x: 11.9,
    y: 0.3,
    w: 0.9,
    h: 0.44,
    rectRadius: 0.12,
    fill: { color: COLORS.burgundyAccent },
    line: { color: COLORS.gold, width: 1 },
  });
  slide.addText(`${slideNumber}/${totalSlides}`, {
    x: 11.9,
    y: 0.34,
    w: 0.9,
    h: 0.36,
    align: 'center',
    valign: 'middle',
    fontFace: FONT_HEAD,
    fontSize: 11,
    bold: true,
    color: COLORS.goldBright,
  });

  // Bottom footer bar
  slide.addShape('rect', {
    x: 0.55,
    y: 7.08,
    w: 12.23,
    h: 0.015,
    fill: { color: COLORS.borderLight },
    line: { color: COLORS.borderLight, width: 0 },
  });
  slide.addText('SkillSwap Academia  •  Университетский Банк Времени и Прямой Бартер Знаний (Django 5 + React)', {
    x: 0.55,
    y: 7.12,
    w: 10.5,
    h: 0.28,
    fontFace: FONT_BODY,
    fontSize: 9.5,
    italic: true,
    color: COLORS.textMuted,
  });
  slide.addText(`Слайд ${slideNumber}`, {
    x: 11.2,
    y: 7.12,
    w: 1.58,
    h: 0.28,
    align: 'right',
    fontFace: FONT_BODY,
    fontSize: 9.5,
    bold: true,
    color: COLORS.burgundyAccent,
  });
}

function addCard(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  bodyItems: string[],
  options?: { accent?: string; fill?: string; fontSize?: number }
) {
  const accent = options?.accent ?? COLORS.burgundyAccent;
  const fill = options?.fill ?? COLORS.cardBg;
  const fontSize = options?.fontSize ?? 12.5;

  slide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    rectRadius: 0.08,
    fill: { color: fill },
    line: { color: COLORS.goldMuted, width: 1.2 },
  });
  slide.addShape('rect', {
    x,
    y,
    w,
    h: 0.42,
    fill: { color: accent },
    line: { color: accent, width: 0 },
  });
  slide.addText(title, {
    x: x + 0.16,
    y: y + 0.05,
    w: w - 0.32,
    h: 0.34,
    fontFace: FONT_HEAD,
    fontSize: 13.5,
    bold: true,
    color: COLORS.goldBright,
    valign: 'middle',
  });

  const formatted = bodyItems.map((line) => ({
    text: line,
    options: {
      bullet: bodyItems.length > 1,
      breakLine: true,
      paraSpaceAfter: 6,
    },
  }));

  slide.addText(formatted, {
    x: x + 0.18,
    y: y + 0.52,
    w: w - 0.36,
    h: h - 0.62,
    fontFace: FONT_BODY,
    fontSize,
    color: COLORS.text,
    valign: 'top',
  });
}

export interface PresentationAssets {
  crestDataUrl?: string | null;
  dbSchemaUrl?: string;
  smartMatchUrl?: string;
  atomicFlowUrl?: string;
}

export async function createSkillSwapPresentation(assets?: PresentationAssets): Promise<PptxGenJS> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 in
  pptx.author = 'SkillSwap Academia';
  pptx.company = 'Университетский Банк Времени';
  pptx.subject = 'Веб-платформа взаимного обмена навыками SkillSwap';
  pptx.title = 'Презентация проекта SkillSwap';

  const TOTAL_SLIDES = 12;
  const crestDataUrl = assets?.crestDataUrl !== undefined ? assets.crestDataUrl : await loadImageAsDataUrl(DEFAULT_CREST_URL);
  const dbSchemaUrl = assets?.dbSchemaUrl ?? renderSkillSwapDbSchemaDataUrl();
  const smartMatchUrl = assets?.smartMatchUrl ?? renderSmartMatchDiagramDataUrl();
  const atomicFlowUrl = assets?.atomicFlowUrl ?? renderAtomicTimeFlowDataUrl();

  // =========================================================================
  // SLIDE 1: ТИТУЛЬНЫЙ СЛАЙД
  // =========================================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: COLORS.burgundyDark };

    // Outer double gold frame
    slide.addShape('rect', {
      x: 0.35,
      y: 0.35,
      w: 12.63,
      h: 6.8,
      fill: { color: COLORS.burgundyDark },
      line: { color: COLORS.gold, width: 2 },
    });
    slide.addShape('rect', {
      x: 0.48,
      y: 0.48,
      w: 12.37,
      h: 6.54,
      fill: { color: COLORS.burgundy },
      line: { color: COLORS.goldMuted, width: 0.8 },
    });

    if (crestDataUrl) {
      slide.addImage({
        data: crestDataUrl,
        x: 5.91,
        y: 0.72,
        w: 1.5,
        h: 1.5,
        rounding: true,
      });
    } else {
      slide.addShape('ellipse', {
        x: 5.91,
        y: 0.72,
        w: 1.5,
        h: 1.5,
        fill: { color: COLORS.burgundyAccent },
        line: { color: COLORS.goldBright, width: 2 },
      });
      slide.addText('SS', {
        x: 5.91,
        y: 0.72,
        w: 1.5,
        h: 1.5,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_HEAD,
        fontSize: 36,
        bold: true,
        color: COLORS.goldBright,
      });
    }

    slide.addText('УНИВЕРСИТЕТСКАЯ ОБРАЗОВАТЕЛЬНАЯ ПЛАТФОРМА', {
      x: 1.0,
      y: 2.38,
      w: 11.33,
      h: 0.35,
      align: 'center',
      fontFace: FONT_HEAD,
      fontSize: 13,
      bold: true,
      color: COLORS.goldBright,
      charSpacing: 3,
    });

    slide.addText('SKILLSWAP ACADEMIA', {
      x: 1.0,
      y: 2.82,
      w: 11.33,
      h: 0.9,
      align: 'center',
      fontFace: FONT_HEAD,
      fontSize: 44,
      bold: true,
      color: COLORS.white,
    });

    slide.addText('Веб-система взаимного обмена навыками по принципу «Банка Времени»\nи двунаправленного прямого бартера знаний', {
      x: 1.4,
      y: 3.78,
      w: 10.53,
      h: 0.95,
      align: 'center',
      fontFace: FONT_BODY,
      fontSize: 19,
      color: COLORS.codeText,
    });

    // Gold divider
    slide.addShape('rect', {
      x: 4.5,
      y: 4.92,
      w: 4.33,
      h: 0.04,
      fill: { color: COLORS.gold },
      line: { color: COLORS.gold, width: 0 },
    });

    // Metadata pills box
    const badges = [
      'Backend: Python 3 + Django 5',
      'Frontend: React + TypeScript + HTMX',
      'Алгоритм: Smart Match Synergy',
      'Учёт часов: @transaction.atomic',
    ];
    badges.forEach((label, idx) => {
      const bx = 0.9 + idx * 2.95;
      slide.addShape('roundRect', {
        x: bx,
        y: 5.3,
        w: 2.75,
        h: 0.55,
        rectRadius: 0.1,
        fill: { color: COLORS.burgundyDark },
        line: { color: COLORS.goldMuted, width: 1 },
      });
      slide.addText(label, {
        x: bx + 0.08,
        y: 5.34,
        w: 2.59,
        h: 0.47,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_BODY,
        fontSize: 10.5,
        bold: true,
        color: COLORS.goldBright,
      });
    });

    slide.addText('Презентация проекта  •  12 слайдов  •  2026 год', {
      x: 1.0,
      y: 6.32,
      w: 11.33,
      h: 0.4,
      align: 'center',
      fontFace: FONT_BODY,
      fontSize: 13,
      italic: true,
      color: COLORS.goldBright,
    });
  }

  // =========================================================================
  // SLIDE 2: АКТУАЛЬНОСТЬ И ПРОБЛЕМАТИКА
  // =========================================================================
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, 'Раздел 1 • Введение', 'Актуальность и проблематика проекта', 2, TOTAL_SLIDES);

    addCard(slide, 0.55, 1.38, 5.95, 2.55, 'Финансовый и мотивационный барьеры', [
      'Высокая стоимость коммерческого репетиторства и профильных онлайн-курсов ограничивает доступ студентов к новым компетенциям.',
      'Самостоятельное обучение без обратной связи от практика снижает процент завершения программ до 10–15%.',
      'Обычные доски объявлений не поддерживают равноценный немонетарный обмен услугами.',
    ]);

    addCard(slide, 6.83, 1.38, 5.95, 2.55, 'Дефицит доверенной университетской среды', [
      'Студенты обладают сильными знаниями в своей области (код, языки, дизайн, математика), но не имеют удобной площадки для обмена.',
      'Сложно вручную найти партнёра со встречным интересом: «я учу тебя Django — ты учишь меня английскому».',
      'Необходим прозрачный учёт проведённых занятий, фиксация договорённостей и защита от недобросовестности.',
    ]);

    // Bottom synthesis box
    slide.addShape('roundRect', {
      x: 0.55,
      y: 4.18,
      w: 12.23,
      h: 2.6,
      rectRadius: 0.08,
      fill: { color: COLORS.softCream },
      line: { color: COLORS.burgundyAccent, width: 1.5 },
    });
    slide.addText('ПОЧЕМУ SKILLSWAP РЕШАЕТ ЭТУ ПРОБЛЕМУ', {
      x: 0.85,
      y: 4.35,
      w: 11.6,
      h: 0.36,
      fontFace: FONT_HEAD,
      fontSize: 14,
      bold: true,
      color: COLORS.burgundyAccent,
    });

    const stats = [
      { metric: '0 ₽', caption: 'Никаких денежных расчётов — валютой выступает академический час' },
      { metric: '1 : 1', caption: 'Любой навык равноценен: 1 час преподавания = 1 час обучения' },
      { metric: '100%', caption: 'Автоматический перекрёстный подбор встречных пар (Smart Match)' },
      { metric: 'ACID', caption: 'Атомарное списание и начисление часов без потерь при сбоях' },
    ];
    stats.forEach((s, i) => {
      const sx = 0.8 + i * 2.98;
      slide.addShape('roundRect', {
        x: sx,
        y: 4.88,
        w: 2.76,
        h: 1.65,
        rectRadius: 0.08,
        fill: { color: COLORS.white },
        line: { color: COLORS.gold, width: 1.2 },
      });
      slide.addText(s.metric, {
        x: sx + 0.1,
        y: 5.0,
        w: 2.56,
        h: 0.52,
        align: 'center',
        fontFace: FONT_HEAD,
        fontSize: 24,
        bold: true,
        color: COLORS.burgundy,
      });
      slide.addText(s.caption, {
        x: sx + 0.14,
        y: 5.56,
        w: 2.48,
        h: 0.85,
        align: 'center',
        valign: 'top',
        fontFace: FONT_BODY,
        fontSize: 11,
        color: COLORS.textMuted,
      });
    });
  }

  // =========================================================================
  // SLIDE 3: ЦЕЛЬ И ЗАДАЧИ ПРОЕКТА
  // =========================================================================
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, 'Раздел 1 • Целеполагание', 'Цель и ключевые задачи разработки', 3, TOTAL_SLIDES);

    // Goal banner
    slide.addShape('roundRect', {
      x: 0.55,
      y: 1.35,
      w: 12.23,
      h: 1.15,
      rectRadius: 0.08,
      fill: { color: COLORS.burgundy },
      line: { color: COLORS.goldBright, width: 1.5 },
    });
    slide.addText('ГЛАВНАЯ ЦЕЛЬ ПРОЕКТА', {
      x: 0.85,
      y: 1.46,
      w: 11.6,
      h: 0.28,
      fontFace: FONT_HEAD,
      fontSize: 11,
      bold: true,
      color: COLORS.goldBright,
    });
    slide.addText(
      'Разработка веб-информационной системы SkillSwap для организации равноправного P2P-обмена учебными и профессиональными навыками на основе модели «Банка Времени» с интеллектуальным взаимным подбором партнёров.',
      {
        x: 0.85,
        y: 1.76,
        w: 11.6,
        h: 0.65,
        fontFace: FONT_BODY,
        fontSize: 14,
        color: COLORS.white,
      }
    );

    const tasks = [
      {
        num: '01',
        title: 'Проектирование реляционной БД',
        desc: 'Разработать модели пользователей, категорий, навыков (teach/learn), заявок на обмен, сообщений и отзывов в Django ORM.',
      },
      {
        num: '02',
        title: 'Алгоритм Smart Match',
        desc: 'Реализовать двунаправленный перекрёстный поиск партнёров с вычислением Synergy Score и защитой от N+1 запросов.',
      },
      {
        num: '03',
        title: 'Атомарный Банк Времени',
        desc: 'Внедрить транзакционное списание и зачисление академических часов (@transaction.atomic + select_for_update).',
      },
      {
        num: '04',
        title: 'Внутренний чат и жизненный цикл урока',
        desc: 'Обеспечить диалоги между участниками, кнопки старта урока по соглашению двух сторон, завершения занятия и оценки.',
      },
      {
        num: '05',
        title: 'Кафедра учителей и удобный UI',
        desc: 'Создать каталог дисциплин, публичные профили преподавателей со стажем, Telegram-контактами и опциональными отзывами.',
      },
    ];

    tasks.forEach((t, idx) => {
      const ty = 2.68 + idx * 0.85;
      slide.addShape('roundRect', {
        x: 0.55,
        y: ty,
        w: 12.23,
        h: 0.74,
        rectRadius: 0.06,
        fill: { color: idx % 2 === 0 ? COLORS.cardBg : COLORS.softCream },
        line: { color: COLORS.borderLight, width: 1 },
      });
      slide.addShape('roundRect', {
        x: 0.7,
        y: ty + 0.12,
        w: 0.72,
        h: 0.5,
        rectRadius: 0.06,
        fill: { color: COLORS.burgundyAccent },
        line: { color: COLORS.gold, width: 1 },
      });
      slide.addText(t.num, {
        x: 0.7,
        y: ty + 0.14,
        w: 0.72,
        h: 0.46,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_HEAD,
        fontSize: 15,
        bold: true,
        color: COLORS.goldBright,
      });
      slide.addText(t.title, {
        x: 1.6,
        y: ty + 0.08,
        w: 3.4,
        h: 0.58,
        valign: 'middle',
        fontFace: FONT_HEAD,
        fontSize: 13.5,
        bold: true,
        color: COLORS.burgundy,
      });
      slide.addText(t.desc, {
        x: 5.1,
        y: ty + 0.08,
        w: 7.5,
        h: 0.58,
        valign: 'middle',
        fontFace: FONT_BODY,
        fontSize: 12,
        color: COLORS.text,
      });
    });
  }

  // =========================================================================
  // SLIDE 4: КОНЦЕПЦИЯ «БАНКА ВРЕМЕНИ» И ПРЯМОЙ БАРТЕР
  // =========================================================================
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, 'Раздел 2 • Экономическая модель', 'Концепция «Банка Времени» и прямой бартер', 4, TOTAL_SLIDES);

    addCard(
      slide,
      0.55,
      1.38,
      3.9,
      3.35,
      '1. Стартовый капитал',
      [
        'При регистрации каждый новый студент получает базовый грант: 3 академических часа (time_balance = 3).',
        'Это позволяет сразу забронировать первые уроки у опытных преподавателей без предварительного накопления.',
        'Минимальный порог для записи на занятие — 1 доступный час на балансе.',
      ],
      { accent: COLORS.burgundy }
    );

    addCard(
      slide,
      4.71,
      1.38,
      3.9,
      3.35,
      '2. Временная валюта',
      [
        'Стоимость любого 60-минутного урока строго фиксирована: 1 час = 1 единица времени.',
        'Часы не зависят от рыночной стоимости профессии: час Python равен часу игры на гитаре или разговорного английского.',
        'После нажатия кнопки завершения 1 час списывается у ученика и зачисляется учителю.',
      ],
      { accent: COLORS.burgundyAccent }
    );

    addCard(
      slide,
      8.88,
      1.38,
      3.9,
      3.35,
      '3. Прямой бартер (barter_wants)',
      [
        'Помимо общих часов, в карточке курса (UserSkill) преподаватель указывает пожелание прямого обмена — barter_wants.',
        'Например: «Готов учить FastAPI в обмен на практику испанского B2 или разбор UI в Figma».',
        'Такой формат формирует устойчивые учебные пары на несколько сессий вперёд.',
      ],
      { accent: COLORS.burgundyMid }
    );

    // Bottom rules panel
    slide.addShape('roundRect', {
      x: 0.55,
      y: 4.95,
      w: 12.23,
      h: 1.9,
      rectRadius: 0.08,
      fill: { color: COLORS.softCream },
      line: { color: COLORS.gold, width: 1.4 },
    });
    slide.addText('ИНВАРИАНТЫ ЦЕЛОСТНОСТИ ВРЕМЕННОЙ ЭКОНОМИКИ', {
      x: 0.8,
      y: 5.08,
      w: 11.7,
      h: 0.34,
      fontFace: FONT_HEAD,
      fontSize: 13.5,
      bold: true,
      color: COLORS.burgundy,
    });
    slide.addText(
      [
        { text: '• Запрет самозаписи (student_id != teacher_id): ', options: { bold: true, color: COLORS.burgundyAccent } },
        { text: 'валидация в методе clean() исключает фиктивные переводы часов самому себе.\n', options: { color: COLORS.text } },
        { text: '• Запрет ухода в минус (time_balance >= 1): ', options: { bold: true, color: COLORS.burgundyAccent } },
        { text: 'система проверяет баланс дважды — при создании заявки и внутри заблокированной транзакции.\n', options: { color: COLORS.text } },
        { text: '• Закон сохранения суммы часов: ', options: { bold: true, color: COLORS.burgundyAccent } },
        { text: 'суммарный баланс пары до и после урока остаётся неизменным: (B_student - 1) + (B_teacher + 1) = const.', options: { color: COLORS.text } },
      ],
      {
        x: 0.8,
        y: 5.45,
        w: 11.7,
        h: 1.3,
        fontFace: FONT_BODY,
        fontSize: 12.5,
      }
    );
  }

  // =========================================================================
  // SLIDE 5: ТЕХНОЛОГИЧЕСКИЙ СТЕК И АРХИТЕКТУРА
  // =========================================================================
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, 'Раздел 3 • Архитектура', 'Технологический стек и структура приложения', 5, TOTAL_SLIDES);

    const rows: PptxGenJS.TableRow[] = [
      [
        { text: 'Слой системы', options: { bold: true, color: COLORS.goldBright, fill: { color: COLORS.burgundy } } },
        { text: 'Технологии и пакеты', options: { bold: true, color: COLORS.goldBright, fill: { color: COLORS.burgundy } } },
        { text: 'Назначение в проекте SkillSwap', options: { bold: true, color: COLORS.goldBright, fill: { color: COLORS.burgundy } } },
      ],
      [
        { text: 'Серверная часть (Backend)', options: { bold: true, color: COLORS.burgundy } },
        { text: 'Python 3.12, Django 5.0, Django ORM', options: { color: COLORS.text } },
        { text: 'Архитектура MTV (Model-Template-View), маршрутизация, кастомная модель User, админ-панель и транзакционная бизнес-логика.', options: { color: COLORS.text } },
      ],
      [
        { text: 'База данных', options: { bold: true, color: COLORS.burgundy } },
        { text: 'SQLite (Dev) / PostgreSQL (Prod)', options: { color: COLORS.text } },
        { text: 'Реляционное хранение 7 сущностей со строгими внешними ключами, индексами и блокировками select_for_update().', options: { color: COLORS.text } },
      ],
      [
        { text: 'Серверный UI и SPA-презентация', options: { bold: true, color: COLORS.burgundy } },
        { text: 'Django Templates, Bootstrap 5, HTMX + React 19, TypeScript, Tailwind CSS', options: { color: COLORS.text } },
        { text: 'Академический интерфейс в бело-бордово-золотой палитре (шрифты Cinzel и Lora), мгновенная фильтрация и интерактивный просмотр.', options: { color: COLORS.text } },
      ],
      [
        { text: 'Коммуникации и отчётность', options: { bold: true, color: COLORS.burgundy } },
        { text: 'Официальный чат, PptxGenJS, Canvas 2D API', options: { color: COLORS.text } },
        { text: 'Встроенный мессенджер со статусами прочтения, управлением жизненным циклом урока и экспортом документации.', options: { color: COLORS.text } },
      ],
      [
        { text: 'Безопасность и качество', options: { bold: true, color: COLORS.burgundy } },
        { text: 'CSRF-защита, @login_required, ValidationError', options: { color: COLORS.text } },
        { text: 'Разграничение прав ученика и преподавателя, защита от гонки данных, оптимизация N+1 (prefetch_related / select_related).', options: { color: COLORS.text } },
      ],
    ];

    slide.addTable(rows, {
      x: 0.55,
      y: 1.38,
      w: 12.23,
      colW: [2.7, 3.4, 6.13],
      rowH: [0.46, 0.78, 0.72, 0.85, 0.75, 0.78],
      border: { type: 'solid', color: COLORS.goldMuted, pt: 1 },
      fill: { color: COLORS.cardBg },
      fontFace: FONT_BODY,
      fontSize: 11.5,
      margin: [0.06, 0.1, 0.06, 0.1],
      valign: 'middle',
    });

    // Bottom architecture flow bar
    const modules = ['users (Профили)', 'skills (Каталог)', 'exchanges (Бартер и Чат)', 'static / templates (UI)'];
    modules.forEach((m, i) => {
      const mx = 0.55 + i * 3.12;
      slide.addShape('roundRect', {
        x: mx,
        y: 6.0,
        w: 2.86,
        h: 0.72,
        rectRadius: 0.08,
        fill: { color: COLORS.softCream },
        line: { color: COLORS.burgundyAccent, width: 1.2 },
      });
      slide.addText(m, {
        x: mx + 0.08,
        y: 6.06,
        w: 2.7,
        h: 0.6,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_HEAD,
        fontSize: 12,
        bold: true,
        color: COLORS.burgundy,
      });
    });
  }

  // =========================================================================
  // SLIDE 6: СТРУКТУРА БАЗЫ ДАННЫХ (ER-СХЕМА)
  // =========================================================================
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, 'Раздел 3 • Модель данных', 'Реляционная структура базы данных (ER-диаграмма)', 6, TOTAL_SLIDES);

    slide.addShape('roundRect', {
      x: 0.45,
      y: 1.28,
      w: 8.65,
      h: 5.55,
      rectRadius: 0.08,
      fill: { color: COLORS.white },
      line: { color: COLORS.gold, width: 1.5 },
    });
    slide.addImage({
      data: dbSchemaUrl,
      x: 0.55,
      y: 1.38,
      w: 8.45,
      h: 4.74,
    });
    slide.addText('Рис. 1 — Схема таблиц, первичных (PK) и внешних ключей (FK) системы SkillSwap', {
      x: 0.55,
      y: 6.26,
      w: 8.45,
      h: 0.4,
      align: 'center',
      fontFace: FONT_BODY,
      fontSize: 10.5,
      italic: true,
      color: COLORS.textMuted,
    });

    addCard(
      slide,
      9.28,
      1.28,
      3.55,
      5.55,
      'Ключевые сущности БД',
      [
        'User — расширение AbstractUser: age, time_balance, telegram_contact, bio.',
        'Category & Skill — классификатор учебных направлений и конкретных дисциплин.',
        'UserSkill — связующая таблица с ролью teach/learn, уровнем и полем barter_wants.',
        'ExchangeRequest — заявка на обучение со статусами pending → accepted → completed.',
        'Message — история переписки с флагом is_read.',
        'Review — связь OneToOne к завершённой сессии (оценка 1–5 и отзыв).',
      ],
      { fontSize: 11.5 }
    );
  }

  // =========================================================================
  // SLIDE 7: АЛГОРИТМ ДВУНАПРАВЛЕННОГО ПОДБОРА SMART MATCH
  // =========================================================================
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, 'Раздел 4 • Интеллектуальный поиск', 'Алгоритм двунаправленного подбора Smart Match', 7, TOTAL_SLIDES);

    slide.addShape('roundRect', {
      x: 0.55,
      y: 1.32,
      w: 12.23,
      h: 3.45,
      rectRadius: 0.08,
      fill: { color: COLORS.white },
      line: { color: COLORS.gold, width: 1.5 },
    });
    slide.addImage({
      data: smartMatchUrl,
      x: 2.95,
      y: 1.4,
      w: 7.42,
      h: 3.28,
    });

    addCard(
      slide,
      0.55,
      4.95,
      5.95,
      1.95,
      'Математика перекрёстного пересечения',
      [
        'theyTeach = partner.teaches ∩ currentUser.learns (что партнёр даст мне).',
        'theyLearn = partner.learns ∩ currentUser.teaches (что я дам партнёру).',
        'Совпадение валидно при непустоте обоих множеств: |theyTeach| > 0 и |theyLearn| > 0.',
        'Synergy Score = |theyTeach| + |theyLearn|; список сортируется по убыванию.',
      ],
      { fontSize: 11.2 }
    );

    addCard(
      slide,
      6.83,
      4.95,
      5.95,
      1.95,
      'Оптимизация ORM-запросов (без N+1)',
      [
        'Списки my_learn_ids и my_teach_ids извлекаются одним плоским запросом values_list().',
        'Фильтрация кандидатов в Django ORM с цепочкой .filter(...).exclude(id=user.id).distinct().',
        'Предзагрузка зависимостей через prefetch_related("user_skills__skill__category") ускоряет выдачу.',
      ],
      { accent: COLORS.burgundy, fontSize: 11.2 }
    );
  }

  // =========================================================================
  // SLIDE 8: АТОМАРНЫЙ ПЕРЕВОД ЧАСОВ И ЗАЩИТА ОТ ГОНКИ ДАННЫХ
  // =========================================================================
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, 'Раздел 4 • Надёжность транзакций', 'Атомарный перевод часов и защита от Race Condition', 8, TOTAL_SLIDES);

    slide.addShape('roundRect', {
      x: 0.55,
      y: 1.32,
      w: 12.23,
      h: 2.75,
      rectRadius: 0.08,
      fill: { color: COLORS.white },
      line: { color: COLORS.gold, width: 1.5 },
    });
    slide.addImage({
      data: atomicFlowUrl,
      x: 1.45,
      y: 1.4,
      w: 10.4,
      h: 2.58,
    });

    // Left: Code snippet
    slide.addShape('roundRect', {
      x: 0.55,
      y: 4.25,
      w: 7.35,
      h: 2.65,
      rectRadius: 0.08,
      fill: { color: COLORS.codeBg },
      line: { color: COLORS.goldMuted, width: 1.2 },
    });
    slide.addText('exchanges/models.py — Метод complete_exchange()', {
      x: 0.75,
      y: 4.35,
      w: 6.95,
      h: 0.28,
      fontFace: FONT_HEAD,
      fontSize: 11,
      bold: true,
      color: COLORS.goldBright,
    });
    slide.addText(
      `with transaction.atomic():
    student = User.objects.select_for_update().get(pk=self.student_id)
    teacher = User.objects.select_for_update().get(pk=self.teacher_id)
    if student.time_balance < 1:
        raise ValidationError("Недостаточно часов на балансе.")
    student.time_balance -= 1
    teacher.time_balance += 1
    student.save(update_fields=['time_balance'])
    teacher.save(update_fields=['time_balance'])
    self.status = 'completed'
    self.save(update_fields=['status'])`,
      {
        x: 0.75,
        y: 4.68,
        w: 6.95,
        h: 2.1,
        fontFace: 'Courier New',
        fontSize: 10.5,
        color: COLORS.codeText,
      }
    );

    // Right: Explanation card
    addCard(
      slide,
      8.1,
      4.25,
      4.68,
      2.65,
      'Механизмы защиты данных',
      [
        'select_for_update() накладывает строчную блокировку в БД на время транзакции.',
        'Исключается двойное списание при параллельных кликах «Урок пройден».',
        'При любой ошибке transaction.atomic() выполняет полный ROLLBACK без частичного списания.',
      ],
      { fontSize: 11.5 }
    );
  }

  // =========================================================================
  // SLIDE 9: КАФЕДРА ПРЕПОДАВАТЕЛЕЙ И КАТАЛОГ ДИСЦИПЛИН
  // =========================================================================
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, 'Раздел 5 • Контент и профили', 'Кафедра преподавателей и каталог учебных дисциплин', 9, TOTAL_SLIDES);

    const teacherRows: PptxGenJS.TableRow[] = [
      [
        { text: 'Преподаватель', options: { bold: true, color: COLORS.goldBright, fill: { color: COLORS.burgundy } } },
        { text: 'Преподаваемый навык', options: { bold: true, color: COLORS.goldBright, fill: { color: COLORS.burgundy } } },
        { text: 'Изучает / Условия бартера', options: { bold: true, color: COLORS.goldBright, fill: { color: COLORS.burgundy } } },
        { text: 'Рейтинг', options: { bold: true, color: COLORS.goldBright, fill: { color: COLORS.burgundy } } },
        { text: 'Telegram', options: { bold: true, color: COLORS.goldBright, fill: { color: COLORS.burgundy } } },
      ],
      [
        { text: 'Алиса Иванова (24 г.)', options: { bold: true, color: COLORS.burgundy } },
        { text: 'Python & Django, Git' },
        { text: 'Разговорный английский (практика диалогов)' },
        { text: '4.9 ★' },
        { text: '@alice_code' },
      ],
      [
        { text: 'Роберт Смит (29 л.)', options: { bold: true, color: COLORS.burgundy } },
        { text: 'Разговорный английский (C2)' },
        { text: 'Python & Django, UI/UX Дизайн в Figma' },
        { text: '4.8 ★' },
        { text: '@bob_english' },
      ],
      [
        { text: 'Елена Волкова (27 л.)', options: { bold: true, color: COLORS.burgundy } },
        { text: 'UI/UX Дизайн в Figma, Иллюстрация' },
        { text: 'Python & Django, Английский для IT' },
        { text: '4.7 ★' },
        { text: '@elena_ux' },
      ],
      [
        { text: 'Дмитрий Соколов (31 г.)', options: { bold: true, color: COLORS.burgundy } },
        { text: 'Математический анализ, Алгоритмы' },
        { text: 'Английский, Испанский язык (A1–B1)' },
        { text: '5.0 ★' },
        { text: '@dima_math' },
      ],
      [
        { text: 'Виктор Морозов (34 г.)', options: { bold: true, color: COLORS.burgundy } },
        { text: 'Испанский язык (B2), Фотография' },
        { text: 'FastAPI, Асинхронный Python' },
        { text: '4.8 ★' },
        { text: '@victor_photo' },
      ],
      [
        { text: 'София Белова (22 г.)', options: { bold: true, color: COLORS.burgundy } },
        { text: 'Гитара, Сольфеджио' },
        { text: 'Основы SQL, Маркетинг и SMM' },
        { text: '4.9 ★' },
        { text: '@sofia_music' },
      ],
      [
        { text: 'Михаил Ковалёв (28 л.)', options: { bold: true, color: COLORS.burgundy } },
        { text: 'Excel Pro, Power BI и аналитика' },
        { text: 'React + TypeScript, Алгоритмы' },
        { text: '4.7 ★' },
        { text: '@misha_data' },
      ],
      [
        { text: 'Анна Смирнова (25 л.)', options: { bold: true, color: COLORS.burgundy } },
        { text: 'Академическое письмо, Ораторство' },
        { text: 'UI/UX Дизайн, Английский C1' },
        { text: '4.9 ★' },
        { text: '@anna_speech' },
      ],
    ];

    slide.addTable(teacherRows, {
      x: 0.55,
      y: 1.34,
      w: 12.23,
      colW: [2.45, 3.1, 3.88, 1.1, 1.7],
      rowH: [0.44, 0.56, 0.56, 0.56, 0.56, 0.56, 0.56, 0.56, 0.56],
      border: { type: 'solid', color: COLORS.borderLight, pt: 1 },
      fill: { color: COLORS.cardBg },
      fontFace: FONT_BODY,
      fontSize: 10.5,
      margin: [0.04, 0.08, 0.04, 0.08],
      valign: 'middle',
    });

    slide.addText(
      'Доступен фильтр каталога по категориям (Программирование, Иностранные языки, Дизайн, Математика, Музыка, Бизнес) и быстрая запись на занятие.',
      {
        x: 0.55,
        y: 6.45,
        w: 12.23,
        h: 0.42,
        align: 'center',
        fontFace: FONT_BODY,
        fontSize: 12,
        italic: true,
        color: COLORS.burgundyAccent,
      }
    );
  }

  // =========================================================================
  // SLIDE 10: ВНУТРЕННИЙ ЧАТ И ЖИЗНЕННЫЙ ЦИКЛ УРОКА
  // =========================================================================
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, 'Раздел 5 • Коммуникации', 'Официальный академический чат и жизненный цикл урока', 10, TOTAL_SLIDES);

    addCard(
      slide,
      0.55,
      1.38,
      5.95,
      2.65,
      'Внутренний мессенджер (Message)',
      [
        'Диалоги привязаны к конкретным собеседникам с подсчётом непрочитанных сообщений (is_read).',
        'Участники согласовывают удобное время, формат созвона и учебную программу прямо внутри платформы.',
        'Быстрый переход в чат доступен из карточки Smart Match, профиля преподавателя и реестра сессий.',
      ],
      { fontSize: 12 }
    );

    addCard(
      slide,
      6.83,
      1.38,
      5.95,
      2.65,
      'Управление уроком прямо из чата',
      [
        'Кнопка «Начать урок» переводит сессию в статус active/accepted; ниже выводится пояснение: «урок начнется после соглашения двух сторон».',
        'Кнопка «Урок пройден / Завершить» доступна обоим участникам активного занятия для фиксации окончания.',
        'Автоматически запускается перевод 1 академического часа от студента преподавателю.',
      ],
      { accent: COLORS.burgundy, fontSize: 12 }
    );

    // Bottom review modal showcase
    slide.addShape('roundRect', {
      x: 0.55,
      y: 4.25,
      w: 12.23,
      h: 2.58,
      rectRadius: 0.08,
      fill: { color: COLORS.softCream },
      line: { color: COLORS.gold, width: 1.5 },
    });
    slide.addText('СИСТЕМА ОЦЕНИВАНИЯ И НЕОБЯЗАТЕЛЬНЫХ ОТЗЫВОВ ПОСЛЕ УРОКА', {
      x: 0.85,
      y: 4.38,
      w: 11.6,
      h: 0.34,
      fontFace: FONT_HEAD,
      fontSize: 13.5,
      bold: true,
      color: COLORS.burgundy,
    });

    const reviewSteps = [
      {
        title: 'Шаг 1. Фиксация завершения',
        text: 'После нажатия «Урок пройден / Завершить» система предлагает выставить оценку за проведённое занятие.',
      },
      {
        title: 'Шаг 2. Шкала от 1 до 5 звёзд',
        text: 'Пользователь выбирает оценку качества преподавания, которая сразу влияет на средний рейтинг наставника.',
      },
      {
        title: 'Шаг 3. Отзыв по желанию',
        text: 'Текстовое поле комментария является необязательным: можно сохранить только звёздную оценку или дополнить её текстом.',
      },
    ];
    reviewSteps.forEach((r, idx) => {
      const rx = 0.8 + idx * 3.98;
      slide.addShape('roundRect', {
        x: rx,
        y: 4.86,
        w: 3.76,
        h: 1.78,
        rectRadius: 0.08,
        fill: { color: COLORS.white },
        line: { color: COLORS.burgundyAccent, width: 1.1 },
      });
      slide.addText(r.title, {
        x: rx + 0.16,
        y: 4.98,
        w: 3.44,
        h: 0.36,
        fontFace: FONT_HEAD,
        fontSize: 12.5,
        bold: true,
        color: COLORS.burgundyAccent,
      });
      slide.addText(r.text, {
        x: rx + 0.16,
        y: 5.4,
        w: 3.44,
        h: 1.12,
        fontFace: FONT_BODY,
        fontSize: 11.5,
        color: COLORS.text,
      });
    });
  }

  // =========================================================================
  // SLIDE 11: ТЕСТИРОВАНИЕ И РЕЗУЛЬТАТЫ ПРОВЕРКИ
  // =========================================================================
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, 'Раздел 6 • Верификация', 'Тестирование функционала и контроль качества', 11, TOTAL_SLIDES);

    const testRows: PptxGenJS.TableRow[] = [
      [
        { text: '№', options: { bold: true, color: COLORS.goldBright, fill: { color: COLORS.burgundy }, align: 'center' } },
        { text: 'Тестовый сценарий', options: { bold: true, color: COLORS.goldBright, fill: { color: COLORS.burgundy } } },
        { text: 'Ожидаемое поведение системы', options: { bold: true, color: COLORS.goldBright, fill: { color: COLORS.burgundy } } },
        { text: 'Результат', options: { bold: true, color: COLORS.goldBright, fill: { color: COLORS.burgundy }, align: 'center' } },
      ],
      [
        { text: '1', options: { align: 'center', bold: true } },
        { text: 'Двунаправленный Smart Match (Алиса ↔ Боб)' },
        { text: 'Найдено 100% взаимное пересечение навыков (Python ↔ English), Synergy Score = 2.' },
        { text: 'Пройден', options: { bold: true, color: '1F6B3B', align: 'center' } },
      ],
      [
        { text: '2', options: { align: 'center', bold: true } },
        { text: 'Атомарный перевод времени (@transaction.atomic)' },
        { text: 'Баланс студента уменьшается на 1 ч, баланс преподавателя увеличивается на 1 ч, статус → completed.' },
        { text: 'Пройден', options: { bold: true, color: '1F6B3B', align: 'center' } },
      ],
      [
        { text: '3', options: { align: 'center', bold: true } },
        { text: 'Запрет самозаписи (student == teacher)' },
        { text: 'Метод clean() генерирует ValidationError, заявка не создаётся.' },
        { text: 'Пройден', options: { bold: true, color: '1F6B3B', align: 'center' } },
      ],
      [
        { text: '4', options: { align: 'center', bold: true } },
        { text: 'Контроль нехватки часов (time_balance < 1)' },
        { text: 'Бронирование и завершение блокируются с информативным уведомлением пользователя.' },
        { text: 'Пройден', options: { bold: true, color: '1F6B3B', align: 'center' } },
      ],
      [
        { text: '5', options: { align: 'center', bold: true } },
        { text: 'Согласование и завершение урока в чате' },
        { text: 'Кнопка «Начать урок» с подписью соглашения двух сторон и кнопка «Урок пройден / Завершить» меняют статус.' },
        { text: 'Пройден', options: { bold: true, color: '1F6B3B', align: 'center' } },
      ],
      [
        { text: '6', options: { align: 'center', bold: true } },
        { text: 'Оценка 1–5 ★ с пустым отзывом' },
        { text: 'Отзыв сохраняется без текста комментария, средний рейтинг преподавателя пересчитывается корректно.' },
        { text: 'Пройден', options: { bold: true, color: '1F6B3B', align: 'center' } },
      ],
    ];

    slide.addTable(testRows, {
      x: 0.55,
      y: 1.38,
      w: 12.23,
      colW: [0.65, 3.6, 6.48, 1.5],
      rowH: [0.46, 0.72, 0.72, 0.72, 0.72, 0.76, 0.72],
      border: { type: 'solid', color: COLORS.goldMuted, pt: 1 },
      fill: { color: COLORS.cardBg },
      fontFace: FONT_BODY,
      fontSize: 11.5,
      margin: [0.06, 0.1, 0.06, 0.1],
      valign: 'middle',
    });

    slide.addText('Все 6 критических бизнес-сценариев подтверждены интеграционным тестированием без потери целостности данных.', {
      x: 0.55,
      y: 6.45,
      w: 12.23,
      h: 0.4,
      align: 'center',
      fontFace: FONT_BODY,
      fontSize: 12,
      bold: true,
      color: COLORS.burgundy,
    });
  }

  // =========================================================================
  // SLIDE 12: ЗАКЛЮЧЕНИЕ И ПЕРСПЕКТИВЫ РАЗВИТИЯ
  // =========================================================================
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, 'Раздел 7 • Итоги', 'Заключение и перспективы развития SkillSwap', 12, TOTAL_SLIDES);

    addCard(
      slide,
      0.55,
      1.38,
      5.95,
      3.55,
      'Достигнутые результаты проекта',
      [
        'Спроектирована и реализована масштабируемая платформа P2P-обмена навыками на базе Django 5 и React + TypeScript.',
        'Создан двунаправленный алгоритм Smart Match с ранжированием партнёров по показателю Synergy Score.',
        'Обеспечена транзакционная надёжность учёта академических часов с защитой от гонки потоков.',
        'Внедрён полноценный учебный цикл: поиск → чат → старт по соглашению сторон → завершение → необязательный отзыв.',
      ],
      { accent: COLORS.burgundy }
    );

    addCard(
      slide,
      6.83,
      1.38,
      5.95,
      3.55,
      'Векторы дальнейшего масштабирования',
      [
        'Подключение WebSockets (Django Channels) для мгновенных push-уведомлений в чате без перезагрузки.',
        'Интеграция встроенных видеоконференций (WebRTC / Jitsi) и интерактивной доски прямо внутри карточки урока.',
        'Миграция продакшн-кластера на PostgreSQL + Redis и автоматическая выдача сертификатов преподавателей.',
        'Разработка мобильного клиента и Telegram Mini App для быстрого подтверждения уроков.',
      ],
      { accent: COLORS.burgundyAccent }
    );

    // Final thank-you banner
    slide.addShape('roundRect', {
      x: 0.55,
      y: 5.18,
      w: 12.23,
      h: 1.62,
      rectRadius: 0.1,
      fill: { color: COLORS.burgundyDark },
      line: { color: COLORS.gold, width: 1.8 },
    });
    slide.addText('СПАСИБО ЗА ВНИМАНИЕ!', {
      x: 0.85,
      y: 5.36,
      w: 11.63,
      h: 0.55,
      align: 'center',
      fontFace: FONT_HEAD,
      fontSize: 24,
      bold: true,
      color: COLORS.goldBright,
    });
    slide.addText('SkillSwap Academia — знания в обмен на знания, время в обмен на опыт.', {
      x: 0.85,
      y: 5.96,
      w: 11.63,
      h: 0.45,
      align: 'center',
      fontFace: FONT_BODY,
      fontSize: 15,
      italic: true,
      color: COLORS.white,
    });
  }

  return pptx;
}

export async function downloadSkillSwapPptx(fileName = 'SkillSwap_Presentation.pptx'): Promise<void> {
  const pptx = await createSkillSwapPresentation();
  const blob = (await pptx.write({ outputType: 'blob' })) as Blob;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
