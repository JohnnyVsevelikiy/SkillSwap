export interface RenderedDiagram {
  bytes: Uint8Array;
  dataUrl: string;
  width: number;
  height: number;
}

function canvasToBytes(canvas: HTMLCanvasElement): RenderedDiagram {
  const dataUrl = canvas.toDataURL('image/png');
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return {
    bytes,
    dataUrl,
    width: canvas.width,
    height: canvas.height
  };
}

function createHiResCanvas(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  return { canvas, ctx };
}

function drawArrowHead(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  size = 10
) {
  const angle = Math.atan2(toY - fromY, toX - fromX);
  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(
    toX - size * Math.cos(angle - Math.PI / 7),
    toY - size * Math.sin(angle - Math.PI / 7)
  );
  ctx.lineTo(
    toX - size * Math.cos(angle + Math.PI / 7),
    toY - size * Math.sin(angle + Math.PI / 7)
  );
  ctx.closePath();
  ctx.fillStyle = '#111111';
  ctx.fill();
}

function drawOrthogonalConnector(
  ctx: CanvasRenderingContext2D,
  points: [number, number][],
  label?: string,
  labelPos?: [number, number]
) {
  ctx.save();
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }
  ctx.stroke();

  const last = points[points.length - 1];
  const prev = points[points.length - 2];
  drawArrowHead(ctx, prev[0], prev[1], last[0], last[1], 11);

  if (label && labelPos) {
    ctx.font = 'bold 14px "Times New Roman", serif';
    const m = ctx.measureText(label);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(labelPos[0] - 4, labelPos[1] - 14, m.width + 8, 19);
    ctx.fillStyle = '#111111';
    ctx.fillText(label, labelPos[0], labelPos[1]);
  }
  ctx.restore();
}

function drawDbTableBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  title: string,
  fields: { key?: 'PK' | 'FK'; name: string; type: string }[]
): { x: number; y: number; w: number; h: number } {
  const headerH = 34;
  const rowH = 24;
  const h = headerH + fields.length * rowH + 8;

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = '#EFEFEF';
  ctx.fillRect(x + 1, y + 1, w - 2, headerH - 1);
  ctx.beginPath();
  ctx.moveTo(x, y + headerH);
  ctx.lineTo(x + w, y + headerH);
  ctx.stroke();

  ctx.fillStyle = '#000000';
  ctx.font = 'bold 16px "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + 23);

  ctx.textAlign = 'left';
  fields.forEach((f, idx) => {
    const ry = y + headerH + 20 + idx * rowH;
    const prefix = f.key ? `${f.key} ` : '   ';
    ctx.font = f.key ? 'bold 13px "Courier New", monospace' : '13px "Courier New", monospace';
    ctx.fillStyle = f.key === 'PK' ? '#000000' : '#222222';
    ctx.fillText(prefix + f.name, x + 10, ry);

    ctx.font = '12px "Courier New", monospace';
    ctx.fillStyle = '#555555';
    ctx.textAlign = 'right';
    ctx.fillText(f.type, x + w - 10, ry);
    ctx.textAlign = 'left';
  });

  ctx.restore();
  return { x, y, w, h };
}

/**
 * Рисунок 1 — Логическая схема базы данных ИС «Бюро путешествий»
 */
export function renderDatabaseSchemaPng(): RenderedDiagram {
  const { canvas, ctx } = createHiResCanvas(1400, 860);

  ctx.fillStyle = '#000000';
  ctx.font = 'bold 18px "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('Логическая схема базы данных информационной системы бюро путешествий', 700, 34);

  // Left column: Countries & Hotels
  drawDbTableBox(ctx, 40, 80, 320, 'Countries (Страны)', [
    { key: 'PK', name: 'country_id', type: 'INTEGER' },
    { name: 'name', type: 'VARCHAR(100)' },
    { name: 'iso_code', type: 'CHAR(2)' },
    { name: 'visa_required', type: 'BOOLEAN' },
    { name: 'climate', type: 'VARCHAR(120)' }
  ]);

  drawDbTableBox(ctx, 40, 370, 320, 'Hotels (Отели)', [
    { key: 'PK', name: 'hotel_id', type: 'INTEGER' },
    { key: 'FK', name: 'country_id', type: 'INTEGER' },
    { name: 'name', type: 'VARCHAR(150)' },
    { name: 'city', type: 'VARCHAR(100)' },
    { name: 'stars', type: 'INTEGER (1..5)' },
    { name: 'meal_plan', type: 'VARCHAR(10)' },
    { name: 'price_per_night_usd', type: 'DECIMAL' }
  ]);

  // Center column: Tours & Bookings
  drawDbTableBox(ctx, 510, 70, 380, 'Tours (Туры)', [
    { key: 'PK', name: 'tour_id', type: 'INTEGER' },
    { key: 'FK', name: 'country_id', type: 'INTEGER' },
    { key: 'FK', name: 'hotel_id', type: 'INTEGER' },
    { name: 'title', type: 'VARCHAR(200)' },
    { name: 'transport_type', type: 'plane | train' },
    { name: 'transport_details', type: 'TEXT' },
    { name: 'departure_city', type: 'VARCHAR(100)' },
    { name: 'duration_days', type: 'INTEGER' },
    { name: 'base_price_usd', type: 'DECIMAL' },
    { name: 'available_seats', type: 'INTEGER' }
  ]);

  drawDbTableBox(ctx, 510, 460, 380, 'Bookings (Оформленные путёвки)', [
    { key: 'PK', name: 'booking_id', type: 'INTEGER' },
    { name: 'voucher_number', type: 'VARCHAR(20)' },
    { key: 'FK', name: 'tour_id', type: 'INTEGER' },
    { key: 'FK', name: 'client_id', type: 'INTEGER' },
    { key: 'FK', name: 'currency_code', type: 'CHAR(3)' },
    { name: 'departure_date', type: 'DATE' },
    { name: 'tourists_count', type: 'INTEGER' },
    { name: 'total_price_local', type: 'DECIMAL' },
    { name: 'status', type: 'VARCHAR(20)' }
  ]);

  // Right column: Clients & Currencies
  drawDbTableBox(ctx, 1040, 120, 320, 'Currencies (Валюты)', [
    { key: 'PK', name: 'currency_code', type: 'CHAR(3)' },
    { name: 'location_name', type: 'VARCHAR(80)' },
    { name: 'symbol', type: 'VARCHAR(5)' },
    { name: 'rate_from_usd', type: 'DECIMAL' }
  ]);

  drawDbTableBox(ctx, 1040, 470, 320, 'Clients (Клиенты)', [
    { key: 'PK', name: 'client_id', type: 'INTEGER' },
    { name: 'full_name', type: 'VARCHAR(150)' },
    { name: 'passport_number', type: 'VARCHAR(30)' },
    { name: 'phone', type: 'VARCHAR(30)' },
    { name: 'email', type: 'VARCHAR(120)' },
    { name: 'residence_country', type: 'VARCHAR(80)' }
  ]);

  // Relationships with explicit FK labels and 1:N cardinalities
  // Countries -> Hotels (country_id)
  drawOrthogonalConnector(
    ctx,
    [
      [200, 242],
      [200, 370]
    ],
    '1 : N  (country_id)',
    [208, 312]
  );

  // Countries -> Tours (country_id)
  drawOrthogonalConnector(
    ctx,
    [
      [360, 145],
      [510, 145]
    ],
    '1 : N (country_id)',
    [372, 134]
  );

  // Hotels -> Tours (hotel_id)
  drawOrthogonalConnector(
    ctx,
    [
      [360, 450],
      [435, 450],
      [435, 195],
      [510, 195]
    ],
    '1 : N (hotel_id)',
    [372, 260]
  );

  // Tours -> Bookings (tour_id)
  drawOrthogonalConnector(
    ctx,
    [
      [700, 352],
      [700, 460]
    ],
    '1 : N  (tour_id)',
    [708, 412]
  );

  // Clients -> Bookings (client_id)
  drawOrthogonalConnector(
    ctx,
    [
      [1040, 575],
      [890, 575]
    ],
    '1 : N (client_id)',
    [905, 563]
  );

  // Currencies -> Bookings (currency_code)
  drawOrthogonalConnector(
    ctx,
    [
      [1040, 200],
      [965, 200],
      [965, 625],
      [890, 625]
    ],
    '1 : N (currency_code)',
    [898, 400]
  );

  // Legend at bottom
  ctx.textAlign = 'left';
  ctx.font = '14px "Times New Roman", serif';
  ctx.fillStyle = '#222222';
  ctx.fillText(
    'Условные обозначения: PK — первичный ключ (Primary Key); FK — внешний ключ (Foreign Key); 1 : N — связь «один ко многим».',
    40,
    820
  );

  return canvasToBytes(canvas);
}

/**
 * Рисунок 2 — Схема компонентов приложения
 */
export function renderComponentDiagramPng(): RenderedDiagram {
  const { canvas, ctx } = createHiResCanvas(1280, 640);

  ctx.fillStyle = '#000000';
  ctx.font = 'bold 18px "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('Архитектурная схема компонентов информационной системы', 640, 36);

  const boxes = [
    {
      x: 70,
      y: 110,
      w: 320,
      h: 170,
      title: '1. Представление (UI)',
      lines: [
        'Главная витрина туров по странам',
        'Фильтр «На поезде» / «Авиа»',
        'Переключатель локации и валют',
        'Формы справочников и путёвок'
      ],
      file: 'src/components/TravelAgencyApp.tsx'
    },
    {
      x: 480,
      y: 110,
      w: 320,
      h: 170,
      title: '2. Бизнес-логика и расчёты',
      lines: [
        'detectCurrencyByLocation()',
        'convertTourPrice()',
        'filterTours()',
        'createValidatedBooking()'
      ],
      file: 'src/services/travelService.ts'
    },
    {
      x: 890,
      y: 110,
      w: 320,
      h: 170,
      title: '3. Слой данных и БД',
      lines: [
        'Таблицы: Countries, Hotels,',
        'Tours, Clients, Currencies, Bookings',
        'Хранение (LocalStorage / SQL)',
        'Начальные учебные данные'
      ],
      file: 'src/data/travelDb.ts · database/schema.sql'
    },
    {
      x: 480,
      y: 380,
      w: 320,
      h: 150,
      title: '4. Экспорт документации',
      lines: [
        'Генерация пояснительной записки',
        'Вставка схем БД и блок-схем',
        'Оформление по ГОСТ и ВКЭиК'
      ],
      file: 'src/services/docxGenerator.ts'
    }
  ];

  boxes.forEach((b) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeRect(b.x, b.y, b.w, b.h);

    ctx.fillStyle = '#EFEFEF';
    ctx.fillRect(b.x + 1, b.y + 1, b.w - 2, 34);
    ctx.beginPath();
    ctx.moveTo(b.x, b.y + 35);
    ctx.lineTo(b.x + b.w, b.y + 35);
    ctx.stroke();

    ctx.fillStyle = '#000000';
    ctx.font = 'bold 15px "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.title, b.x + b.w / 2, b.y + 23);

    ctx.font = '14px "Times New Roman", serif';
    b.lines.forEach((ln, idx) => {
      ctx.fillText(ln, b.x + b.w / 2, b.y + 62 + idx * 24);
    });

    ctx.font = 'italic 13px "Courier New", monospace';
    ctx.fillStyle = '#333333';
    ctx.fillText(b.file, b.x + b.w / 2, b.y + b.h + 22);
  });

  // Arrows between components
  drawOrthogonalConnector(ctx, [[390, 175], [480, 175]], 'Запрос', [405, 165]);
  drawOrthogonalConnector(ctx, [[480, 225], [390, 225]], 'Данные', [405, 245]);

  drawOrthogonalConnector(ctx, [[800, 175], [890, 175]], 'Чтение/Запись', [798, 165]);
  drawOrthogonalConnector(ctx, [[890, 225], [800, 225]]);

  drawOrthogonalConnector(ctx, [[230, 310], [230, 455], [480, 455]], 'Экспорт DOCX', [255, 444]);
  drawOrthogonalConnector(ctx, [[1050, 310], [1050, 455], [800, 455]], 'Схемы и данные', [850, 444]);

  return canvasToBytes(canvas);
}

/**
 * Рисунок 3 — Блок-схема алгоритма оформления путёвки по ГОСТ 19.701-90
 */
export function renderAlgorithmFlowchartPng(): RenderedDiagram {
  const { canvas, ctx } = createHiResCanvas(1220, 1140);

  const cx = 480;

  const drawTerminator = (x: number, y: number, w: number, h: number, text: string) => {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2;
    const r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x + r, y + h);
    ctx.arc(x + r, y + r, r, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 16px "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, x + w / 2, y + h / 2 + 6);
    ctx.restore();
  };

  const drawParallelogram = (x: number, y: number, w: number, h: number, lines: string[]) => {
    const skew = 24;
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + skew, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - skew, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.font = '15px "Times New Roman", serif';
    ctx.textAlign = 'center';
    lines.forEach((line, idx) => {
      const startY = y + h / 2 - ((lines.length - 1) * 20) / 2 + 5;
      ctx.fillText(line, x + w / 2, startY + idx * 20);
    });
    ctx.restore();
  };

  const drawProcess = (x: number, y: number, w: number, h: number, lines: string[]) => {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#000000';
    ctx.font = '15px "Times New Roman", serif';
    ctx.textAlign = 'center';
    lines.forEach((line, idx) => {
      const startY = y + h / 2 - ((lines.length - 1) * 20) / 2 + 5;
      ctx.fillText(line, x + w / 2, startY + idx * 20);
    });
    ctx.restore();
  };

  const drawDecision = (x: number, y: number, w: number, h: number, lines: string[]) => {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w, y + h / 2);
    ctx.lineTo(x + w / 2, y + h);
    ctx.lineTo(x, y + h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.font = '15px "Times New Roman", serif';
    ctx.textAlign = 'center';
    lines.forEach((line, idx) => {
      const startY = y + h / 2 - ((lines.length - 1) * 19) / 2 + 5;
      ctx.fillText(line, x + w / 2, startY + idx * 19);
    });
    ctx.restore();
  };

  // Start
  drawTerminator(cx - 100, 30, 200, 48, 'Начало');
  drawOrthogonalConnector(ctx, [[cx, 78], [cx, 118]]);

  // Input
  drawParallelogram(cx - 210, 118, 420, 74, [
    'Ввод параметров оформления:',
    'тур, клиент, дата, кол-во туристов, локация'
  ]);
  drawOrthogonalConnector(ctx, [[cx, 192], [cx, 232]]);

  // Process: currency detection
  drawProcess(cx - 190, 232, 380, 66, [
    'Определение валюты и курса по стране',
    'нахождения (detectCurrencyByLocation)'
  ]);
  drawOrthogonalConnector(ctx, [[cx, 298], [cx, 342]]);

  // Decision 1
  drawDecision(cx - 165, 342, 330, 96, ['Выбраны ли корректные', 'тур, клиент и дата?']);
  drawOrthogonalConnector(ctx, [[cx, 438], [cx, 492]], 'Да', [cx + 12, 470]);
  drawOrthogonalConnector(ctx, [[cx + 165, 390], [820, 390]], 'Нет', [710, 382]);
  drawProcess(820, 355, 320, 70, ['Вывод сообщения об ошибке:', '«Заполните обязательные поля»']);

  // Decision 2
  drawDecision(cx - 175, 492, 350, 96, ['Туристов >= 1 и мест', 'в туре достаточно?']);
  drawOrthogonalConnector(ctx, [[cx, 588], [cx, 646]], 'Да', [cx + 12, 622]);
  drawOrthogonalConnector(ctx, [[cx + 175, 540], [820, 540]], 'Нет', [710, 532]);
  drawProcess(820, 505, 320, 70, ['Отказ в оформлении:', '«Недостаточно мест в туре»']);

  // Process: Calculate & Convert
  drawProcess(cx - 195, 646, 390, 74, [
    'Расчёт итоговой стоимости и конвертация',
    'в валюту клиента (convertTourPrice), номер ПТ'
  ]);
  drawOrthogonalConnector(ctx, [[cx, 720], [cx, 764]]);

  // Process: Save DB
  drawProcess(cx - 195, 764, 390, 74, [
    'Сохранение путёвки в таблицу Bookings',
    'и уменьшение свободных мест в таблице Tours'
  ]);
  drawOrthogonalConnector(ctx, [[cx, 838], [cx, 882]]);

  // Output
  drawParallelogram(cx - 205, 882, 410, 74, [
    'Отображение оформленной путёвки,',
    'номера договора и цены в местной валюте'
  ]);
  drawOrthogonalConnector(ctx, [[cx, 956], [cx, 1004]]);

  // Error branches join down to end
  drawOrthogonalConnector(ctx, [[980, 425], [980, 505]]); // visual alignment avoided — instead route around right side
  ctx.save();
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 2;
  // Error 1 to common exit rail at x=1170
  ctx.beginPath();
  ctx.moveTo(1140, 390);
  ctx.lineTo(1175, 390);
  ctx.lineTo(1175, 1028);
  ctx.lineTo(cx + 100, 1028);
  ctx.stroke();
  drawArrowHead(ctx, cx + 140, 1028, cx + 100, 1028, 11);

  ctx.beginPath();
  ctx.moveTo(1140, 540);
  ctx.lineTo(1175, 540);
  ctx.stroke();
  ctx.restore();

  // End
  drawTerminator(cx - 100, 1004, 200, 48, 'Конец');

  return canvasToBytes(canvas);
}

/**
 * Рисунок 4 — Снимок главной страницы сайта (фильтры стран, поездов и валют)
 */
export function renderMainUiScreenshotPng(): RenderedDiagram {
  const { canvas, ctx } = createHiResCanvas(1320, 760);

  // Outer browser frame
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 1300, 740);

  // Browser bar
  ctx.fillStyle = '#F3F4F6';
  ctx.fillRect(11, 11, 1298, 42);
  ctx.fillStyle = '#111827';
  ctx.font = '14px "Courier New", monospace';
  ctx.fillText('http://localhost:3000/  —  ИС «Бюро путешествий Horizon Travel»', 30, 37);

  // Navbar
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(11, 53, 1298, 64);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 20px "Georgia", serif';
  ctx.fillText('HORIZON TRAVEL · Бюро путешествий', 36, 92);

  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText('Витрина туров    Справочники (Страны / Отели / Клиенты)    Оформленные путёвки', 430, 90);

  // Location & Currency badge in header
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = '#94A3B8';
  ctx.fillRect(1030, 67, 250, 36);
  ctx.strokeRect(1030, 67, 250, 36);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('Локация: Казахстан (KZT ₸)', 1048, 90);

  // Filter Bar
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(36, 140, 1248, 76);
  ctx.strokeStyle = '#CBD5E1';
  ctx.strokeRect(36, 140, 1248, 76);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Страна назначения: [ Все страны v ]     Транспорт: [ Все ]  [* На поезде *]  [ Авиа ]     Валюта расчёта: KZT (₸)', 58, 184);

  // 3 Tour Cards
  const cards = [
    {
      title: 'Жемчужина Тянь-Шаня (Поезд «Тальго»)',
      country: 'Казахстан · г. Алматы · Rixos 5*',
      transport: 'Ж/Д тур: Скоростной поезд «Тальго» (СВ / Купе)',
      days: '6 дней · Свободно мест: 18',
      price: '207 900 ₸',
      usd: '($420 по курсу 495 ₸)'
    },
    {
      title: 'Шёлковый путь: поезд «Афросиаб»',
      country: 'Узбекистан · Самарканд · Silk Road 5*',
      transport: 'Ж/Д тур: Высокоскоростной поезд Talgo 250',
      days: '5 дней · Свободно мест: 14',
      price: '267 300 ₸',
      usd: '($540 по курсу 495 ₸)'
    },
    {
      title: 'Восточный экспресс в Карс',
      country: 'Турция · Карс · Kars Konak 4*',
      transport: 'Ж/Д тур: Спальный туристический поезд',
      days: '5 дней · Свободно мест: 8',
      price: '336 600 ₸',
      usd: '($680 по курсу 495 ₸)'
    }
  ];

  cards.forEach((c, idx) => {
    const cx = 36 + idx * 424;
    const cy = 244;
    const cw = 400;
    const ch = 460;

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeRect(cx, cy, cw, ch);

    // Visual photo placeholder block representing scenic rail/resort
    ctx.fillStyle = idx === 0 ? '#1E3A5F' : idx === 1 ? '#1F4E5F' : '#2C3E50';
    ctx.fillRect(cx + 1, cy + 1, cw - 2, 180);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px "Georgia", serif';
    ctx.fillText(c.country, cx + 20, cy + 158);

    // Card content
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(c.title.slice(0, 34), cx + 20, cy + 218);
    if (c.title.length > 34) {
      ctx.fillText(c.title.slice(34), cx + 20, cy + 240);
    }

    ctx.fillStyle = '#334155';
    ctx.font = '14px sans-serif';
    ctx.fillText(c.transport, cx + 20, cy + 282);
    ctx.fillText(c.days, cx + 20, cy + 310);

    // Divider
    ctx.strokeStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(cx + 20, cy + 336);
    ctx.lineTo(cx + cw - 20, cy + 336);
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(c.price, cx + 20, cy + 378);
    ctx.fillStyle = '#64748B';
    ctx.font = '13px sans-serif';
    ctx.fillText(c.usd, cx + 185, cy + 377);

    // Button
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(cx + 20, cy + 402, cw - 40, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Оформить путёвку', cx + cw / 2, cy + 427);
    ctx.textAlign = 'left';
  });

  return canvasToBytes(canvas);
}

/**
 * Рисунок 5 — Снимок модуля оформленных путёвок и результата бронирования
 */
export function renderBookingUiScreenshotPng(): RenderedDiagram {
  const { canvas, ctx } = createHiResCanvas(1320, 680);

  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 1300, 660);

  // Header
  ctx.fillStyle = '#F3F4F6';
  ctx.fillRect(11, 11, 1298, 42);
  ctx.fillStyle = '#111827';
  ctx.font = '14px "Courier New", monospace';
  ctx.fillText('Реестр оформленных путёвок (таблица Bookings)  —  ИС «Бюро путешествий»', 30, 37);

  // Success banner
  ctx.fillStyle = '#ECFDF5';
  ctx.strokeStyle = '#059669';
  ctx.fillRect(36, 76, 1248, 54);
  ctx.strokeRect(36, 76, 1248, 54);
  ctx.fillStyle = '#065F46';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(
    'Успешно: Оформлена новая путёвка № ПТ-2026-0004 (Волков М. И. · Тур «Европейский экспресс на поезде» · 752 400 ₸). Запись сохранена в БД.',
    56,
    109
  );

  // Table header
  const cols = [36, 185, 430, 740, 880, 990, 1140];
  const headers = ['Номер путёвки', 'Клиент', 'Выбранный тур (Транспорт)', 'Дата выезда', 'Туристы', 'Сумма (валюта)', 'Статус'];

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(36, 156, 1248, 44);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 14px sans-serif';
  headers.forEach((h, i) => ctx.fillText(h, cols[i] + 10, 183));

  const rows = [
    ['ПТ-2026-0001', 'Ахметов Ерлан С.', 'Жемчужина Тянь-Шаня (Поезд Тальго)', '2026-06-15', '2 чел.', '415 800 ₸ (KZT)', 'Оплачена'],
    ['ПТ-2026-0002', 'Смирнова Анна В.', 'Бирюзовый берег Антальи (Авиа)', '2026-07-02', '2 чел.', '174 440 ₽ (RUB)', 'Подтверждена'],
    ['ПТ-2026-0003', 'Касымова Динара М.', 'Шёлковый путь (Поезд Афросиаб)', '2026-08-10', '1 чел.', '267 300 ₸ (KZT)', 'Ожидает оплаты'],
    ['ПТ-2026-0004', 'Волков Максим И.', 'Европейский экспресс (Поезд EuroCity)', '2026-09-05', '2 чел.', '752 400 ₸ (KZT)', 'Ожидает оплаты']
  ];

  rows.forEach((row, rIdx) => {
    const ry = 200 + rIdx * 54;
    ctx.fillStyle = rIdx === 3 ? '#F8FAFC' : '#FFFFFF';
    ctx.fillRect(36, ry, 1248, 54);
    ctx.strokeStyle = '#CBD5E1';
    ctx.strokeRect(36, ry, 1248, 54);

    ctx.fillStyle = '#0F172A';
    ctx.font = rIdx === 3 ? 'bold 14px sans-serif' : '14px sans-serif';
    row.forEach((cell, cIdx) => {
      ctx.fillText(cell, cols[cIdx] + 10, ry + 32);
    });
  });

  // Summary footer
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#CBD5E1';
  ctx.fillRect(36, 450, 1248, 180);
  ctx.strokeRect(36, 450, 1248, 180);
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Состояние базы данных после повторного запуска:', 56, 488);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText('• Всего оформленных путёвок в таблице Bookings: 4 записи (3 ж/д тура на поезде, 1 авиатур)', 56, 522);
  ctx.fillText('• Валюта расчёта автоматически адаптируется к стране нахождения клиента (Казахстан KZT, Россия RUB, ЕС EUR, США USD)', 56, 552);
  ctx.fillText('• Свободные места в выбранном туре № 4 («Европейский экспресс») уменьшены на 2 и сохранены в БД', 56, 582);

  return canvasToBytes(canvas);
}
