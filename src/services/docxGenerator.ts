import {
  AlignmentType,
  BorderStyle,
  convertMillimetersToTwip,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
  LevelFormat,
  LineRuleType,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  StyleLevel,
  Table,
  TableCell,
  TableOfContents,
  TableRow,
  TextRun,
  WidthType
} from 'docx';
import { CourseworkMeta } from '../types/travel';
import {
  renderAlgorithmFlowchartPng,
  renderBookingUiScreenshotPng,
  renderComponentDiagramPng,
  renderDatabaseSchemaPng,
  renderMainUiScreenshotPng
} from './diagramRenderer';

const FONT_MAIN = 'Times New Roman';
const FONT_MONO = 'Courier New';
const COLOR_BLACK = '000000';

// 14 pt = 28 half-points; 16 pt = 32 half-points; 12 pt = 24 half-points; 10.5 pt = 21 half-points
const SIZE_14PT = 28;
const SIZE_16PT = 32;
const SIZE_12PT = 24;
const SIZE_CODE = 20; // 10 pt Courier New fits 80+ chars inside 16.5 cm width cleanly

const INDENT_125CM = convertMillimetersToTwip(12.5);
const MARGIN_LEFT = convertMillimetersToTwip(25);   // 2.5 см
const MARGIN_BOTTOM = convertMillimetersToTwip(25); // 2.5 см
const MARGIN_TOP = convertMillimetersToTwip(20);    // 2.0 см
const MARGIN_RIGHT = convertMillimetersToTwip(20);  // 2.0 см

const BORDER_BLACK_HALF_PT = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: COLOR_BLACK
};

const TABLE_BORDERS = {
  top: BORDER_BLACK_HALF_PT,
  bottom: BORDER_BLACK_HALF_PT,
  left: BORDER_BLACK_HALF_PT,
  right: BORDER_BLACK_HALF_PT,
  insideHorizontal: BORDER_BLACK_HALF_PT,
  insideVertical: BORDER_BLACK_HALF_PT
};

function p(text: string, options?: { bold?: boolean; indent?: boolean; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; spaceBefore?: number; spaceAfter?: number; keepNext?: boolean }): Paragraph {
  return new Paragraph({
    alignment: options?.align ?? AlignmentType.JUSTIFIED,
    indent: { firstLine: options?.indent === false ? 0 : INDENT_125CM },
    spacing: {
      line: 240,
      lineRule: LineRuleType.AUTO,
      before: options?.spaceBefore ?? 0,
      after: options?.spaceAfter ?? 0
    },
    keepNext: options?.keepNext,
    children: [
      new TextRun({
        text,
        font: FONT_MAIN,
        size: SIZE_14PT,
        color: COLOR_BLACK,
        bold: options?.bold
      })
    ]
  });
}

function structuralHeading(text: string, pageBreak = true): Paragraph {
  return new Paragraph({
    style: 'StructuralHeading',
    pageBreakBefore: pageBreak,
    alignment: AlignmentType.CENTER,
    indent: { firstLine: 0 },
    keepNext: true,
    keepLines: true,
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 200 },
    children: [
      new TextRun({
        text,
        font: FONT_MAIN,
        size: SIZE_16PT,
        bold: true,
        color: COLOR_BLACK
      })
    ]
  });
}

function h1(text: string, pageBreak = true): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    numbering: { reference: 'section-numbering', level: 0 },
    pageBreakBefore: pageBreak,
    alignment: AlignmentType.LEFT,
    indent: { firstLine: INDENT_125CM },
    keepNext: true,
    keepLines: true,
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 160 },
    children: [
      new TextRun({
        text,
        font: FONT_MAIN,
        size: SIZE_16PT,
        bold: true,
        color: COLOR_BLACK
      })
    ]
  });
}

function h2(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    numbering: { reference: 'section-numbering', level: 1 },
    alignment: AlignmentType.LEFT,
    indent: { firstLine: INDENT_125CM },
    keepNext: true,
    keepLines: true,
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 200, after: 120 },
    children: [
      new TextRun({
        text,
        font: FONT_MAIN,
        size: SIZE_14PT,
        bold: true,
        color: COLOR_BLACK
      })
    ]
  });
}

function tableTitle(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    indent: { firstLine: 0 },
    keepNext: true,
    spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 160, after: 80 },
    children: [
      new TextRun({
        text,
        font: FONT_MAIN,
        size: SIZE_14PT,
        color: COLOR_BLACK
      })
    ]
  });
}

function makeCell(text: string, options?: { bold?: boolean; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; shade?: boolean; widthPct?: number }): TableCell {
  return new TableCell({
    width: options?.widthPct ? { size: options.widthPct, type: WidthType.PERCENTAGE } : undefined,
    shading: options?.shade ? { fill: 'F2F2F2', type: ShadingType.CLEAR, color: 'auto' } : undefined,
    margins: {
      top: 70,
      bottom: 70,
      left: 110,
      right: 110
    },
    children: [
      new Paragraph({
        alignment: options?.align ?? AlignmentType.LEFT,
        indent: { firstLine: 0 },
        spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 0 },
        children: [
          new TextRun({
            text,
            font: FONT_MAIN,
            size: SIZE_12PT,
            bold: options?.bold,
            color: COLOR_BLACK
          })
        ]
      })
    ]
  });
}

function buildGostTable(headers: string[], rows: string[][], colWidthsPct?: number[]): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: TABLE_BORDERS,
    rows: [
      new TableRow({
        tableHeader: true,
        cantSplit: true,
        children: headers.map((h, i) =>
          makeCell(h, {
            bold: true,
            align: AlignmentType.CENTER,
            shade: true,
            widthPct: colWidthsPct?.[i]
          })
        )
      }),
      ...rows.map(
        (r) =>
          new TableRow({
            cantSplit: true,
            children: r.map((cell, i) =>
              makeCell(cell, {
                align: i === 0 && r[0].length <= 6 ? AlignmentType.CENTER : AlignmentType.LEFT,
                widthPct: colWidthsPct?.[i]
              })
            )
          })
      )
    ]
  });
}

function figureBlock(
  bytes: Uint8Array,
  origW: number,
  origH: number,
  caption: string,
  targetWidthPx = 600
): Paragraph[] {
  const scaledHeight = Math.round((origH / origW) * targetWidthPx);
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      indent: { firstLine: 0 },
      keepNext: true,
      spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 160, after: 80 },
      children: [
        new ImageRun({
          data: bytes,
          transformation: {
            width: targetWidthPx,
            height: scaledHeight
          },
          type: 'png'
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      indent: { firstLine: 0 },
      spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 180 },
      children: [
        new TextRun({
          text: caption,
          font: FONT_MAIN,
          size: SIZE_14PT,
          color: COLOR_BLACK
        })
      ]
    })
  ];
}

function listingBlock(title: string, code: string): (Paragraph | Table)[] {
  const lines = code.split('\n');
  const codeParagraphs = lines.map(
    (line) =>
      new Paragraph({
        alignment: AlignmentType.LEFT,
        indent: { firstLine: 0 },
        spacing: { line: 220, lineRule: LineRuleType.AUTO, before: 0, after: 0 },
        children: [
          new TextRun({
            text: line === '' ? ' ' : line,
            font: FONT_MONO,
            size: SIZE_CODE,
            color: COLOR_BLACK
          })
        ]
      })
  );

  return [
    new Paragraph({
      alignment: AlignmentType.LEFT,
      indent: { firstLine: INDENT_125CM },
      keepNext: true,
      spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 160, after: 80 },
      children: [
        new TextRun({
          text: title,
          font: FONT_MAIN,
          size: SIZE_14PT,
          bold: true,
          color: COLOR_BLACK
        })
      ]
    }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: TABLE_BORDERS,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: 'FAFAFA', type: ShadingType.CLEAR, color: 'auto' },
              margins: { top: 100, bottom: 100, left: 140, right: 140 },
              children: codeParagraphs
            })
          ]
        })
      ]
    }),
    new Paragraph({
      indent: { firstLine: 0 },
      spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 100 },
      children: []
    })
  ];
}

const LISTING_1_CURRENCY = `export function detectCurrencyByLocation(
  locationCode: UserLocationOption['code']
): UserLocationOption {
  return (
    USER_LOCATIONS.find((loc) => loc.code === locationCode) || USER_LOCATIONS[0]
  );
}

export function convertTourPrice(
  priceUsd: number,
  currencyCode: CurrencyCode
): { amount: number; formatted: string; symbol: string; rate: number } {
  const location =
    USER_LOCATIONS.find((loc) => loc.currency === currencyCode) ||
    USER_LOCATIONS[0];
  const rawAmount = priceUsd * location.rateFromUsd;
  const rounded =
    currencyCode === 'KZT' || currencyCode === 'RUB'
      ? Math.round(rawAmount / 10) * 10
      : Math.round(rawAmount * 100) / 100;

  return {
    amount: rounded,
    formatted: \`\${rounded.toLocaleString('ru-RU')} \${location.currencySymbol}\`,
    symbol: location.currencySymbol,
    rate: location.rateFromUsd
  };
}`;

const LISTING_2_FILTER = `export function filterTours(
  tours: Tour[],
  filters: {
    countryId: number | 'all';
    transportType: TransportType | 'all';
    searchQuery: string;
  }
): Tour[] {
  const q = filters.searchQuery.trim().toLowerCase();
  return tours.filter((tour) => {
    const matchesCountry =
      filters.countryId === 'all' || tour.countryId === filters.countryId;
    const matchesTransport =
      filters.transportType === 'all' ||
      tour.transportType === filters.transportType;
    const matchesQuery =
      !q ||
      tour.title.toLowerCase().includes(q) ||
      tour.departureCity.toLowerCase().includes(q) ||
      tour.transportDetails.toLowerCase().includes(q);
    return matchesCountry && matchesTransport && matchesQuery;
  });
}`;

const LISTING_3_BOOKING = `export function createValidatedBooking(
  input: CreateBookingInput,
  tours: Tour[],
  clients: Client[],
  existingBookings: Booking[]
): CreateBookingResult {
  const tour = tours.find((t) => t.id === input.tourId);
  if (!tour) return { success: false, error: 'Не выбран тур для оформления путёвки.' };

  const client = clients.find((c) => c.id === input.clientId);
  if (!client) return { success: false, error: 'Не выбран клиент из справочника.' };

  if (!input.departureDate) {
    return { success: false, error: 'Укажите дату отправления.' };
  }
  if (!Number.isFinite(input.touristsCount) || input.touristsCount < 1) {
    return { success: false, error: 'Количество туристов должно быть не менее 1 человека.' };
  }
  if (input.touristsCount > tour.availableSeats) {
    return { success: false, error: \`Недостаточно мест (доступно: \${tour.availableSeats}).\` };
  }

  const totalUsd = tour.basePriceUsd * input.touristsCount;
  const converted = convertTourPrice(totalUsd, input.currency);
  const voucherNumber = \`ПТ-2026-\${String(existingBookings.length + 1).padStart(4, '0')}\`;

  return {
    success: true,
    booking: {
      id: Date.now(),
      voucherNumber,
      tourId: tour.id,
      clientId: client.id,
      departureDate: input.departureDate,
      touristsCount: input.touristsCount,
      currency: input.currency,
      totalPriceLocal: converted.amount,
      totalPriceUsd: totalUsd,
      status: 'pending',
      notes: input.notes.trim() || 'Стандартное оформление путёвки',
      createdAt: new Date().toISOString().slice(0, 10)
    }
  };
}`;

const SQL_SCRIPT_SNIPPET = `CREATE TABLE Countries (
    country_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    name            VARCHAR(100) NOT NULL UNIQUE,
    iso_code        CHAR(2) NOT NULL UNIQUE,
    visa_required   BOOLEAN NOT NULL DEFAULT 0,
    climate         VARCHAR(120) NOT NULL
);

CREATE TABLE Hotels (
    hotel_id            INTEGER PRIMARY KEY AUTOINCREMENT,
    country_id          INTEGER NOT NULL,
    name                VARCHAR(150) NOT NULL,
    city                VARCHAR(100) NOT NULL,
    stars               INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
    meal_plan           VARCHAR(10) NOT NULL,
    price_per_night_usd DECIMAL(10, 2) NOT NULL CHECK (price_per_night_usd > 0),
    FOREIGN KEY (country_id) REFERENCES Countries(country_id)
);

CREATE TABLE Currencies (
    currency_code   CHAR(3) PRIMARY KEY,
    location_name   VARCHAR(80) NOT NULL,
    symbol          VARCHAR(5) NOT NULL,
    rate_from_usd   DECIMAL(12, 4) NOT NULL CHECK (rate_from_usd > 0)
);

CREATE TABLE Tours (
    tour_id             INTEGER PRIMARY KEY AUTOINCREMENT,
    country_id          INTEGER NOT NULL,
    hotel_id            INTEGER NOT NULL,
    title               VARCHAR(200) NOT NULL,
    transport_type      VARCHAR(10) NOT NULL CHECK (transport_type IN ('plane', 'train')),
    transport_details   TEXT NOT NULL,
    departure_city      VARCHAR(100) NOT NULL,
    duration_days       INTEGER NOT NULL CHECK (duration_days > 0),
    base_price_usd      DECIMAL(10, 2) NOT NULL CHECK (base_price_usd > 0),
    available_seats     INTEGER NOT NULL CHECK (available_seats >= 0),
    FOREIGN KEY (country_id) REFERENCES Countries(country_id),
    FOREIGN KEY (hotel_id)   REFERENCES Hotels(hotel_id)
);

CREATE TABLE Clients (
    client_id           INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name           VARCHAR(150) NOT NULL,
    passport_number     VARCHAR(30) NOT NULL UNIQUE,
    phone               VARCHAR(30) NOT NULL,
    email               VARCHAR(120) NOT NULL,
    residence_country   VARCHAR(80) NOT NULL
);

CREATE TABLE Bookings (
    booking_id          INTEGER PRIMARY KEY AUTOINCREMENT,
    voucher_number      VARCHAR(20) NOT NULL UNIQUE,
    tour_id             INTEGER NOT NULL,
    client_id           INTEGER NOT NULL,
    currency_code       CHAR(3) NOT NULL,
    departure_date      DATE NOT NULL,
    tourists_count      INTEGER NOT NULL CHECK (tourists_count >= 1),
    total_price_local   DECIMAL(12, 2) NOT NULL,
    total_price_usd     DECIMAL(10, 2) NOT NULL,
    status              VARCHAR(20) NOT NULL,
    created_at          DATE NOT NULL,
    FOREIGN KEY (tour_id)       REFERENCES Tours(tour_id),
    FOREIGN KEY (client_id)     REFERENCES Clients(client_id),
    FOREIGN KEY (currency_code) REFERENCES Currencies(currency_code)
);`;

export async function generateCourseworkDocxBlob(meta: CourseworkMeta): Promise<Blob> {
  const dbDiagram = renderDatabaseSchemaPng();
  const compDiagram = renderComponentDiagramPng();
  const flowDiagram = renderAlgorithmFlowchartPng();
  const mainUiImg = renderMainUiScreenshotPng();
  const bookingUiImg = renderBookingUiScreenshotPng();

  const emptyLine = (count = 1) =>
    Array.from({ length: count }).map(
      () =>
        new Paragraph({
          indent: { firstLine: 0 },
          spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 0 },
          children: [new TextRun({ text: '', font: FONT_MAIN, size: SIZE_14PT })]
        })
    );

  const doc = new Document({
    features: {
      updateFields: true
    },
    numbering: {
      config: [
        {
          reference: 'section-numbering',
          levels: [
            {
              level: 0,
              format: LevelFormat.DECIMAL,
              text: '%1',
              alignment: AlignmentType.LEFT,
              style: {
                run: {
                  font: FONT_MAIN,
                  size: SIZE_16PT,
                  bold: true,
                  color: COLOR_BLACK
                }
              }
            },
            {
              level: 1,
              format: LevelFormat.DECIMAL,
              text: '%1.%2',
              alignment: AlignmentType.LEFT,
              style: {
                run: {
                  font: FONT_MAIN,
                  size: SIZE_14PT,
                  bold: true,
                  color: COLOR_BLACK
                }
              }
            }
          ]
        }
      ]
    },
    styles: {
      default: {
        document: {
          run: {
            font: FONT_MAIN,
            size: SIZE_14PT,
            color: COLOR_BLACK
          },
          paragraph: {
            alignment: AlignmentType.JUSTIFIED,
            indent: { firstLine: INDENT_125CM },
            spacing: {
              line: 240,
              lineRule: LineRuleType.AUTO,
              before: 0,
              after: 0
            }
          }
        }
      },
      paragraphStyles: [
        {
          id: 'Heading1',
          name: 'Heading 1',
          basedOn: 'Normal',
          next: 'Normal',
          quickFormat: true,
          run: {
            font: FONT_MAIN,
            size: SIZE_16PT,
            bold: true,
            color: COLOR_BLACK
          },
          paragraph: {
            outlineLevel: 0,
            keepNext: true,
            keepLines: true,
            indent: { firstLine: INDENT_125CM },
            spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 160 }
          }
        },
        {
          id: 'Heading2',
          name: 'Heading 2',
          basedOn: 'Normal',
          next: 'Normal',
          quickFormat: true,
          run: {
            font: FONT_MAIN,
            size: SIZE_14PT,
            bold: true,
            color: COLOR_BLACK
          },
          paragraph: {
            outlineLevel: 1,
            keepNext: true,
            keepLines: true,
            indent: { firstLine: INDENT_125CM },
            spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 200, after: 120 }
          }
        },
        {
          id: 'StructuralHeading',
          name: 'Structural Heading',
          basedOn: 'Normal',
          next: 'Normal',
          quickFormat: true,
          run: {
            font: FONT_MAIN,
            size: SIZE_16PT,
            bold: true,
            color: COLOR_BLACK
          },
          paragraph: {
            outlineLevel: 0,
            alignment: AlignmentType.CENTER,
            keepNext: true,
            keepLines: true,
            indent: { firstLine: 0 },
            spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 200 }
          }
        }
      ]
    },
    sections: [
      {
        properties: {
          titlePage: true,
          page: {
            size: {
              width: convertMillimetersToTwip(210),
              height: convertMillimetersToTwip(297)
            },
            margin: {
              top: MARGIN_TOP,
              right: MARGIN_RIGHT,
              bottom: MARGIN_BOTTOM,
              left: MARGIN_LEFT,
              footer: convertMillimetersToTwip(12.5)
            }
          }
        },
        footers: {
          first: new Footer({
            children: [
              new Paragraph({
                indent: { firstLine: 0 },
                children: []
              })
            ]
          }),
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                indent: { firstLine: 0 },
                spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 0 },
                children: [
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_MAIN,
                    size: SIZE_12PT,
                    color: COLOR_BLACK
                  })
                ]
              })
            ]
          })
        },
        children: [
          // =========================================================================
          // СТРАНИЦА 1: ТИТУЛЬНЫЙ ЛИСТ (ПРИЛОЖЕНИЕ А)
          // =========================================================================
          p(meta.collegeName, { align: AlignmentType.CENTER, indent: false, bold: true }),
          ...emptyLine(7),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            indent: { firstLine: 0 },
            spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 120 },
            children: [
              new TextRun({
                text: 'КУРСОВАЯ РАБОТА',
                font: FONT_MAIN,
                size: 36,
                bold: true,
                color: COLOR_BLACK
              })
            ]
          }),
          p(`по дисциплине «${meta.discipline}»`, { align: AlignmentType.CENTER, indent: false }),
          p(`на тему «${meta.topic}»`, {
            align: AlignmentType.CENTER,
            indent: false,
            bold: true,
            spaceBefore: 120
          }),
          ...emptyLine(7),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({ width: { size: 42, type: WidthType.PERCENTAGE }, children: [p('', { indent: false })] }),
                  new TableCell({
                    width: { size: 58, type: WidthType.PERCENTAGE },
                    children: [
                      p(`Выполнил(а): студент(ка) группы ${meta.groupName}`, { align: AlignmentType.LEFT, indent: false, spaceAfter: 80 }),
                      p(`Фамилия Имя Отчество: ${meta.studentName}`, { align: AlignmentType.LEFT, indent: false, spaceAfter: 80 }),
                      p(`Руководитель: ${meta.supervisorName}`, { align: AlignmentType.LEFT, indent: false, spaceAfter: 80 }),
                      p('Оценка __________________________', { align: AlignmentType.LEFT, indent: false })
                    ]
                  })
                ]
              })
            ]
          }),
          ...emptyLine(9),
          p(`${meta.city}, ${meta.year}`, { align: AlignmentType.CENTER, indent: false }),

          // =========================================================================
          // СТРАНИЦА 2: ИНДИВИДУАЛЬНОЕ ЗАДАНИЕ (ПРИЛОЖЕНИЕ Б)
          // =========================================================================
          structuralHeading('ИНДИВИДУАЛЬНОЕ ЗАДАНИЕ', true),
          tableTitle('Индивидуальное задание на курсовую работу'),
          buildGostTable(
            ['Реквизит', 'Содержание задания'],
            [
              ['Тема', meta.topic],
              [
                'Назначение',
                'Автоматизация учёта стран, отелей, туристических маршрутов (авиа и железнодорожных путёвок на поезде), клиентской базы и оформления туристических путёвок с динамическим пересчётом валют по стране нахождения пользователя.'
              ],
              ['Пользователи', 'Менеджер бюро путешествий, клиент (посетитель веб-сайта)'],
              [
                'Обязательные функции',
                'Отображение каталога путёвок по разным странам на главной странице; автоматическая смена валюты расчёта (KZT, RUB, EUR, USD) в зависимости от местоположения пользователя; фильтрация и учёт путёвок на поезде; ведение справочников стран, отелей и клиентов; оформление и отслеживание статуса путёвок.'
              ],
              ['Основные данные', 'Страны (Countries), Отели (Hotels), Туры (Tours), Валюты (Currencies), Клиенты (Clients), Оформленные путёвки (Bookings)'],
              ['Результат', 'Исходный код веб-приложения, реляционная схема БД и SQL-скрипт, набор учебных данных, инструкция по запуску, пояснительная записка'],
              ['Срок сдачи', 'Устанавливается руководителем курсовой работы']
            ],
            [28, 72]
          ),

          // =========================================================================
          // СТРАНИЦА 3: СОДЕРЖАНИЕ
          // =========================================================================
          structuralHeading('СОДЕРЖАНИЕ', true),
          new TableOfContents('Содержание', {
            hyperlink: true,
            headingStyleRange: '1-2',
            stylesWithLevels: [new StyleLevel('StructuralHeading', 1)]
          }),
          p(
            'Примечание: при первом открытии документа в текстовом редакторе Microsoft Word обновите поля оглавления (клавиша F9 или «Ссылки — Обновить таблицу») для точной синхронизации номеров страниц.',
            { spaceBefore: 240, indent: false }
          ),

          // =========================================================================
          // ВВЕДЕНИЕ
          // =========================================================================
          structuralHeading('ВВЕДЕНИЕ', true),
          p(
            `В современной туристической индустрии оперативность подбора и оформления туристических путёвок напрямую влияет на конкурентоспособность бюро путешествий. На практике сотрудникам турагентств ежедневно приходится учитывать сведения о множестве стран назначения, гостиничных комплексах, маршрутах перевозки, персональных данных клиентов и текущем статусе оформленных договоров. Особую сложность при работе с клиентами из разных регионов представляет необходимость расчёта стоимости туров в различных валютах в зависимости от страны нахождения покупателя, а также отдельный учёт набирающих популярность железнодорожных туров (путёвок на поезде) [1].`
          ),
          p(
            'Традиционное ведение разрозненных электронных таблиц и бумажных журналов приводит к ошибкам при расчёте валютных курсов, дублированию записей о клиентах, потере контроля над остатком свободных мест в турах и снижению скорости обслуживания. Решением данной проблемы является создание специализированной информационной системы с реляционной базой данных и понятным веб-интерфейсом [2].'
          ),
          p(
            `Целью курсовой работы является разработка информационной системы бюро путешествий «${meta.agencyName}», обеспечивающей хранение и обработку сведений о странах, отелях, клиентах, турах (включая железнодорожные путёвки на поезде) и оформленных путёвках, а также автоматическую конвертацию стоимости на главной странице сайта в зависимости от местоположения пользователя.`
          ),
          p('Для достижения поставленной цели в работе сформулированы следующие задачи:'),
          p('— проанализировать предметную область деятельности бюро путешествий, определить роли пользователей, объекты учёта и функциональные требования к системе;'),
          p('— выбрать средства разработки, спроектировать реляционную схему базы данных и разработать алгоритмы функционирования приложения;'),
          p('— реализовать веб-интерфейс информационной системы, включая главную витрину путёвок с различными странами, выбор валюты по местоположению пользователя, фильтр туров на поезде и модуль оформления путёвок;'),
          p('— провести тестирование основных и ошибочных сценариев работы программы и зафиксировать результаты проверки.'),
          p(
            'Результатом работы является функционирующее веб-приложение бюро путешествий с сохранённой структурой базы данных, учебным набором записей и пояснительной запиской. В границы проекта включены операции просмотра и фильтрации каталога, смены страны пребывания и валюты, ведения справочников и оформления путёвок; интеграция с реальными банковскими шлюзами эквайринга и внешними системами глобального бронирования авиабилетов (GDS) в рамки учебного задания не входит.'
          ),

          // =========================================================================
          // РАЗДЕЛ 1: АНАЛИЗ ПРЕДМЕТНОЙ ОБЛАСТИ
          // =========================================================================
          h1('АНАЛИЗ ПРЕДМЕТНОЙ ОБЛАСТИ', true),

          h2('Пользователи, объекты учёта и особенности предметной области'),
          p(
            'Информационная система бюро путешествий предназначена для автоматизации ежедневной работы туристического агентства и обслуживания посетителей сайта. В системе выделяются две основные роли пользователей: посетитель сайта (клиент) и менеджер бюро путешествий.'
          ),
          p(
            'Посетитель сайта открывает главную страницу, указывает страну своего фактического нахождения (например, Казахстан, Россия, страны Евросоюза или международный режим США), после чего система автоматически устанавливает соответствующую валюту отображения цен (KZT, RUB, EUR или USD). Далее клиент просматривает доступные путёвки по различным странам, при необходимости отбирает железнодорожные туры на поезде и изучает условия проживания в отелях.'
          ),
          p(
            'Менеджер бюро путешествий ведёт справочники стран, отелей и клиентов, добавляет новые туристические маршруты (авиационные и железнодорожные), оформляет путёвки на конкретных клиентов, контролирует остаток мест и обновляет статус оплаты договоров.'
          ),
          p(
            'Анализ предметной области позволил выделить шесть взаимосвязанных объектов учёта, подлежащих хранению в базе данных [3]:'
          ),
          p('1) Страны (Countries) — перечень направлений отдыха, содержащий название, двухбуквенный код ISO, признак визового режима и климатические особенности;'),
          p('2) Отели (Hotels) — гостиничные комплексы, привязанные к конкретной стране и городу, с указанием категории звёздности, типа питания и стоимости ночи проживания;'),
          p('3) Валюты и регионы (Currencies) — справочник валют расчёта с привязкой к стране нахождения пользователя и актуальным курсом пересчёта относительно базовой валюты (доллара США);'),
          p('4) Туры (Tours) — пакетные предложения, связывающие страну и отель, с типом транспорта (авиаперелёт или поездка на поезде), описанием поезда и класса вагона, длительностью, базовой ценой и количеством свободных мест;'),
          p('5) Клиенты (Clients) — анкетные и контактные данные заказчиков (ФИО, номер документа, телефон, электронная почта, страна проживания);'),
          p('6) Оформленные путёвки (Bookings) — договоры бронирования, связывающие выбранный тур и клиента с фиксацией даты выезда, количества туристов, итоговой цены в локальной валюте клиента и статуса исполнения.'),

          h2('Функциональные требования и правила обработки данных'),
          p(
            'Для проверки корректности разработанной системы сформулированы конкретные функциональные требования и правила обработки данных. Каждое требование описывает действие пользователя и наблюдаемый проверяемый результат. Перечень функциональных требований приведён в таблице 1.'
          ),
          tableTitle('Таблица 1 — Функциональные требования к информационной системе'),
          buildGostTable(
            ['Код', 'Действие пользователя', 'Ожидаемый результат и правило проверки'],
            [
              ['Ф1', 'Пользователь выбирает страну своего нахождения на главной странице (Казахстан, Россия, ЕС, США)', 'Валюта всех туров и отелей мгновенно пересчитывается в KZT (₸), RUB (₽), EUR (€) или USD ($) по актуальному курсу'],
              ['Ф2', 'Пользователь фильтрует путёвки по стране назначения, строке поиска или выбирает фильтр «На поезде»', 'На главной странице остаются только туры выбранной страны и типа транспорта (например, поезда Тальго, Афросиаб, EuroCity)'],
              ['Ф3', 'Менеджер добавляет новую страну, отель или регистрирует клиента в справочнике', 'Запись проходит проверку на пустые поля и уникальность (ISO-код, номер паспорта) и сохраняется в БД'],
              ['Ф4', 'Менеджер или пользователь заполняет форму оформления путёвки (тур, клиент, дата, число туристов) и нажимает «Оформить»', 'Система присваивает путёвке уникальный номер вида ПТ-2026-XXXX, фиксирует стоимость в выбранной валюте, уменьшает число мест в туре и сохраняет запись'],
              ['Ф5', 'Пользователь пытается оформить путёвку без выбора обязательных полей или с числом туристов больше остатка мест', 'Система отклоняет сохранение, выводит поясняющее сообщение об ошибке, количество записей и мест в БД не изменяется'],
              ['Ф6', 'Менеджер изменяет статус оформленной путёвки (Ожидает оплаты, Подтверждена, Оплачена, Отменена)', 'Обновлённый статус сохраняется в базе данных и отображается после повторного открытия страницы'],
              ['Ф7', 'Пользователь выполняет поиск оформленных путёвок по номеру договора или фамилии клиента', 'Отображаются совпадающие путёвки с суммой и валютой оформления или сообщение об отсутствии записей']
            ],
            [10, 42, 48]
          ),
          p(
            'Помимо перечисленных функций, система соблюдает строгие правила целостности данных: запрещено оформление путёвки на нулевое или отрицательное количество туристов, запрещено дублирование номера паспорта в таблице клиентов, а списание свободных мест в туре выполняется синхронно с регистрацией путёвки [4].',
            { spaceBefore: 120 }
          ),

          // =========================================================================
          // РАЗДЕЛ 2: ПРОЕКТИРОВАНИЕ СИСТЕМЫ
          // =========================================================================
          h1('ПРОЕКТИРОВАНИЕ СИСТЕМЫ', true),

          h2('Выбор средств разработки'),
          p(
            'При выборе технологического стека учитывались требования к наглядности пользовательского интерфейса, строгой типизации логики расчёта валют и простоте развёртывания проекта на учебном компьютере. Поскольку информационная система ориентирована на работу в формате веб-сайта бюро путешествий (согласно теме задания), в качестве основного языка разработки выбран TypeScript [5], а для построения модульного пользовательского интерфейса — библиотека React [6] и сборщик Vite.'
          ),
          p(
            'Применение TypeScript позволяет на этапе компиляции исключить ошибки при передаче числовых цен, валютных коэффициентов и идентификаторов связей между таблицами. Для стилизации интерфейса использован фреймворк Tailwind CSS, обеспечивающий адаптивную вёрстку каталога туров и таблиц справочников.'
          ),
          p(
            'Для проектирования и документирования реляционной базы данных разработана SQL-схема стандарта SQLite/PostgreSQL (файл database/schema.sql), а в интерактивной веб-среде учебные таблицы и транзакции реализованы с сохранением состояния в хранилище браузера (LocalStorage), что позволяет запускать приложение на любом учебном компьютере без установки и настройки отдельного сервера СУБД [7]. Для формирования отчётной пояснительной записки в формате DOCX применена библиотека docx.'
          ),

          h2('Структура базы данных'),
          p(
            'В соответствии с выделенными объектами учёта спроектирована реляционная база данных, состоящая из шести нормализованных таблиц: Countries, Hotels, Currencies, Tours, Clients и Bookings. Логическая схема базы данных с указанием первичных ключей (PK), внешних ключей (FK) и кратности связей представлена на рисунке 1.'
          ),
          ...figureBlock(
            dbDiagram.bytes,
            dbDiagram.width,
            dbDiagram.height,
            'Рисунок 1 — Логическая схема базы данных информационной системы бюро путешествий',
            605
          ),
          p(
            'Как показано на рисунке 1, между таблицами установлены связи типа «один ко многим» (1 : N), исключающие дублирование информации. Одна страна (Countries) может включать множество отелей (Hotels) через внешний ключ country_id и множество туров (Tours). Один отель (Hotels) может использоваться в нескольких турах через ключ hotel_id. В таблице Tours атрибут transport_type принимает значения "plane" или "train", что позволяет точно отделять авиационные маршруты от путёвок на поезде. Каждая оформленная путёвка (Bookings) ссылается ровно на один тур (tour_id), одного клиента (client_id) и одну валюту расчёта (currency_code).'
          ),
          p(
            'Полное описание полей, типов данных и ограничений целостности каждой таблицы базы данных приведено в таблицах 2–7.'
          ),

          tableTitle('Таблица 2 — Описание полей таблицы Countries (Страны)'),
          buildGostTable(
            ['Поле', 'Тип', 'Назначение и ограничение'],
            [
              ['country_id', 'INTEGER', 'PK; уникальный идентификатор страны, автоинкремент'],
              ['name', 'VARCHAR(100)', 'Наименование страны; обязательно, уникально (UNIQUE)'],
              ['iso_code', 'CHAR(2)', 'Двухбуквенный код страны (KZ, TR, IT); уникален'],
              ['visa_required', 'BOOLEAN', 'Признак необходимости визы (0 — без визы, 1 — виза)'],
              ['climate', 'VARCHAR(120)', 'Краткое описание климата и сезона; обязательно']
            ],
            [24, 20, 56]
          ),

          tableTitle('Таблица 3 — Описание полей таблицы Hotels (Отели)'),
          buildGostTable(
            ['Поле', 'Тип', 'Назначение и ограничение'],
            [
              ['hotel_id', 'INTEGER', 'PK; уникальный идентификатор отеля'],
              ['country_id', 'INTEGER', 'FK -> Countries.country_id; страна расположения, обязателен'],
              ['name', 'VARCHAR(150)', 'Название гостиницы; обязательно'],
              ['city', 'VARCHAR(100)', 'Город или курорт; обязательно'],
              ['stars', 'INTEGER', 'Категория отеля; ограничение CHECK (stars BETWEEN 1 AND 5)'],
              ['meal_plan', 'VARCHAR(10)', 'Тип питания (RO, BB, HB, FB, AI); обязательно'],
              ['price_per_night_usd', 'DECIMAL(10,2)', 'Стоимость суток в USD; CHECK (price_per_night_usd > 0)']
            ],
            [26, 20, 54]
          ),

          tableTitle('Таблица 4 — Описание полей таблицы Currencies (Валюты)'),
          buildGostTable(
            ['Поле', 'Тип', 'Назначение и ограничение'],
            [
              ['currency_code', 'CHAR(3)', 'PK; международный код валюты (KZT, RUB, EUR, USD)'],
              ['location_name', 'VARCHAR(80)', 'Страна/регион нахождения пользователя; обязательно'],
              ['symbol', 'VARCHAR(5)', 'Графический символ валюты (₸, ₽, €, $); обязательно'],
              ['rate_from_usd', 'DECIMAL(12,4)', 'Курс пересчёта из USD; CHECK (rate_from_usd > 0)']
            ],
            [24, 20, 56]
          ),

          tableTitle('Таблица 5 — Описание полей таблицы Tours (Туры)'),
          buildGostTable(
            ['Поле', 'Тип', 'Назначение и ограничение'],
            [
              ['tour_id', 'INTEGER', 'PK; уникальный идентификатор туристического пакета'],
              ['country_id', 'INTEGER', 'FK -> Countries.country_id; страна назначения, обязателен'],
              ['hotel_id', 'INTEGER', 'FK -> Hotels.hotel_id; отель размещения, обязателен'],
              ['title', 'VARCHAR(200)', 'Наименование тура; обязательно'],
              ['transport_type', 'VARCHAR(10)', 'Вид транспорта: CHECK (transport_type IN (\'plane\', \'train\'))'],
              ['transport_details', 'TEXT', 'Маршрут, модель поезда (Тальго, Афросиаб) и класс вагона'],
              ['departure_city', 'VARCHAR(100)', 'Город или ж/д вокзал отправления; обязательно'],
              ['duration_days', 'INTEGER', 'Длительность тура в днях; CHECK (duration_days > 0)'],
              ['base_price_usd', 'DECIMAL(10,2)', 'Базовая стоимость на 1 туриста в USD; > 0'],
              ['available_seats', 'INTEGER', 'Количество доступных мест; CHECK (available_seats >= 0)']
            ],
            [24, 20, 56]
          ),

          tableTitle('Таблица 6 — Описание полей таблицы Clients (Клиенты)'),
          buildGostTable(
            ['Поле', 'Тип', 'Назначение и ограничение'],
            [
              ['client_id', 'INTEGER', 'PK; уникальный идентификатор клиента'],
              ['full_name', 'VARCHAR(150)', 'Фамилия, имя и отчество клиента; обязательно'],
              ['passport_number', 'VARCHAR(30)', 'Номер паспорта / удостоверения; обязательно, UNIQUE'],
              ['phone', 'VARCHAR(30)', 'Контактный номер телефона; обязательно'],
              ['email', 'VARCHAR(120)', 'Адрес электронной почты; обязательно'],
              ['residence_country', 'VARCHAR(80)', 'Страна проживания клиента; обязательно']
            ],
            [24, 20, 56]
          ),

          tableTitle('Таблица 7 — Описание полей таблицы Bookings (Оформленные путёвки)'),
          buildGostTable(
            ['Поле', 'Тип', 'Назначение и ограничение'],
            [
              ['booking_id', 'INTEGER', 'PK; уникальный идентификатор оформленной путёвки'],
              ['voucher_number', 'VARCHAR(20)', 'Номер договора путёвки (ПТ-2026-XXXX); уникален (UNIQUE)'],
              ['tour_id', 'INTEGER', 'FK -> Tours.tour_id; выбранный тур, обязателен'],
              ['client_id', 'INTEGER', 'FK -> Clients.client_id; заказчик путёвки, обязателен'],
              ['currency_code', 'CHAR(3)', 'FK -> Currencies.currency_code; валюта расчёта'],
              ['departure_date', 'DATE', 'Дата начала путешествия; обязательно'],
              ['tourists_count', 'INTEGER', 'Число туристов; CHECK (tourists_count >= 1)'],
              ['total_price_local', 'DECIMAL(12,2)', 'Итоговая сумма к оплате в выбранной валюте; > 0'],
              ['status', 'VARCHAR(20)', 'Статус: pending, confirmed, paid или cancelled']
            ],
            [24, 20, 56]
          ),

          h2('Структура приложения и алгоритмы'),
          p(
            'Архитектура программного комплекса построена по модульному принципу с чётким разделением уровня пользовательского интерфейса, слоя бизнес-логики, слоя хранения данных и модуля генерации отчётной документации. Взаимодействие компонентов приложения представлено на рисунке 2.'
          ),
          ...figureBlock(
            compDiagram.bytes,
            compDiagram.width,
            compDiagram.height,
            'Рисунок 2 — Схема компонентов веб-приложения бюро путешествий',
            595
          ),
          p('В структуре проекта указанные на рисунке 2 модули соответствуют следующим реальным файлам:'),
          p('— src/components/TravelAgencyApp.tsx — слой пользовательского интерфейса (главная страница каталога путёвок, переключатель страны нахождения и валюты, фильтр ж/д туров на поезде, вкладки справочников и реестра путёвок);'),
          p('— src/services/travelService.ts — модуль бизнес-логики (определение валюты по локации, конвертация цен, фильтрация туров, валидация оформления путёвок);'),
          p('— src/data/travelDb.ts и database/schema.sql — модуль начальных данных, таблиц и структуры реляционной базы данных;'),
          p('— src/services/docxGenerator.ts — модуль формирования настоящей пояснительной записки в формате DOCX.'),
          p(
            'Ключевым процессом системы является оформление туристической путёвки с проверкой правил предметной области и автоматическим пересчётом стоимости в валюту пользователя. Блок-схема алгоритма оформления путёвки, выполненная в соответствии с требованиями ГОСТ 19.701-90 [8], представлена на рисунке 3.'
          ),
          ...figureBlock(
            flowDiagram.bytes,
            flowDiagram.width,
            flowDiagram.height,
            'Рисунок 3 — Алгоритм оформления путёвки и расчёта стоимости (ГОСТ 19.701-90)',
            540
          ),
          p(
            'Согласно схеме на рисунке 3, алгоритм начинает работу с получения входных параметров: выбранного тура, клиента, даты выезда, количества туристов и текущей страны нахождения пользователя. На первом ветвлении проверяется заполнение обязательных ссылок; при их отсутствии выводится сообщение об ошибке, и запись в базу данных не создаётся. На втором ветвлении контролируется достаточность свободных мест в туре. При успешном прохождении проверок система вычисляет общую стоимость в локальной валюте, присваивает путёвке номер и фиксирует изменения в таблицах Bookings и Tours.'
          ),

          // =========================================================================
          // РАЗДЕЛ 3: РЕАЛИЗАЦИЯ И ПРОВЕРКА
          // =========================================================================
          h1('РЕАЛИЗАЦИЯ И ПРОВЕРКА', true),

          h2('Реализация пользовательского интерфейса и ключевых функций'),
          p(
            'Функция Ф1 (динамическое определение и пересчёт валюты в зависимости от страны нахождения пользователя) реализована в функциях detectCurrencyByLocation и convertTourPrice файла src/services/travelService.ts (листинг 1). Базовая цена каждого тура хранится в долларах США (USD), что позволяет при смене местоположения клиента (например, с Казахстана на Россию или Евросоюз) пересчитать стоимость всех путёвок без изменения исходных данных в таблице Tours.'
          ),
          ...listingBlock(
            'Листинг 1 — Определение и конвертация валюты по стране нахождения пользователя (src/services/travelService.ts)',
            LISTING_1_CURRENCY
          ),
          p(
            'Функции detectCurrencyByLocation и convertTourPrice принимают код региона клиента и базовую стоимость тура, выполняют умножение на актуальный курс и округляют значение до удобного для расчётов разряда (до десятков для тенге и рублей, до сотых для евро и долларов).'
          ),
          p(
            'Функция Ф2 (поиск и фильтрация путёвок по странам назначения и железнодорожному транспорту на поезде) реализована функцией filterTours файла src/services/travelService.ts (листинг 2).'
          ),
          ...listingBlock(
            'Листинг 2 — Фильтрация каталога по странам и путёвкам на поезде (src/services/travelService.ts)',
            LISTING_2_FILTER
          ),
          p(
            'Главная страница информационной системы объединяет панель выбора местоположения пользователя (и валюты), фильтр стран и переключатель типа транспорта с выделенным режимом «На поезде». Для наглядности выбран режим «Казахстан (KZT ₸)» и активен фильтр железнодорожных путёвок. Внешний вид главной страницы представлен на рисунке 4.'
          ),
          ...figureBlock(
            mainUiImg.bytes,
            mainUiImg.width,
            mainUiImg.height,
            'Рисунок 4 — Главная страница сайта бюро путешествий с фильтрацией путёвок на поезде в валюте KZT',
            600
          ),
          p(
            'На рисунке 4 видно, что при выборе страны пребывания «Казахстан» цены на все железнодорожные туры в Казахстан, Узбекистан и Турцию автоматически пересчитаны в тенге (207 900 ₸, 267 300 ₸, 336 600 ₸), а рядом выводится справочный эквивалент в базовой валюте.'
          ),
          p(
            'Функции Ф4 и Ф5 (валидация входных данных и регистрация оформленной путёвки) реализованы в функции createValidatedBooking файла src/services/travelService.ts (листинг 3).'
          ),
          ...listingBlock(
            'Листинг 3 — Валидация правил предметной области и оформление путёвки (src/services/travelService.ts)',
            LISTING_3_BOOKING
          ),
          p(
            'Для проверки оформления новой путёвки на главной странице был выбран железнодорожный тур «Европейский экспресс: Прага и Центральная Европа» (EuroCity), клиент «Волков Максим Игоревич», дата выезда 2026-09-05, 2 туриста, валюта расчёта KZT. После нажатия кнопки «Подтвердить оформление путёвки» система создала запись с номером ПТ-2026-0004 (рисунок 5).'
          ),
          ...figureBlock(
            bookingUiImg.bytes,
            bookingUiImg.width,
            bookingUiImg.height,
            'Рисунок 5 — Журнал оформленных путёвок после успешной регистрации договора ПТ-2026-0004',
            600
          ),
          p(
            'На рисунке 5 отображён журнал таблицы Bookings, содержащий как ранее оформленные путёвки (ПТ-2026-0001 — ПТ-2026-0003 в валютах KZT и RUB), так и вновь зарегистрированную путёвку ПТ-2026-0004 на сумму 752 400 ₸. После обновления страницы браузера запись остаётся в таблице, а количество свободных мест в туре сокращается с 9 до 7.'
          ),

          h2('Результаты проверки системы'),
          p(
            'Тестирование информационной системы проводилось как на корректных учебных данных, так и на ошибочных сценариях, нарушающих правила предметной области (пустой ввод, превышение лимита мест, дублирование паспорта). Все проверки повторялись после перезагрузки страницы для подтверждения сохранности данных. Результаты приведены в таблице 8.'
          ),
          tableTitle('Таблица 8 — Результаты проверки функциональных и ошибочных сценариев'),
          buildGostTable(
            ['№', 'Исходные данные и действие', 'Ожидаемый результат', 'Фактический результат'],
            [
              ['1', 'На главной странице изменена локация пользователя с «Казахстан (KZT)» на «Россия (RUB)»', 'Стоимость тура «Жемчужина Тянь-Шаня» пересчитается с 207 900 ₸ в 41 160 ₽', 'Цена всех туров обновилась мгновенно; отображено 41 160 ₽'],
              ['2', 'Выбран фильтр транспорта «На поезде»', 'Скрываются авиатуры (Анталья); остаются только ж/д путёвки (Тальго, Афросиаб, EuroCity и др.)', 'Отфильтровано ровно 6 ж/д туров с указанием класса вагонов'],
              ['3', 'Выбран ж/д тур «Европейский экспресс», клиент Волков М. И., дата 2026-09-05, 2 чел., нажата кнопка «Оформить»', 'Присвоен номер ПТ-2026-0004, сумма 752 400 ₸, запись сохранена, места в туре уменьшились на 2', 'Номер ПТ-2026-0004 создан; после обновления страницы запись найдена в реестре'],
              ['4', 'Оформление путёвки с числом туристов 15 при остатке в туре 9 мест', 'Отказ сохранения; сообщение «Недостаточно свободных мест»; записи в БД не добавляются', 'Выведено сообщение об ошибке; число мест и записей не изменилось'],
              ['5', 'Попытка оформления путёвки без указания даты отправления', 'Ошибка валидации; путёвка не сохраняется', 'Показано предупреждение «Укажите дату отправления»'],
              ['6', 'Добавление нового клиента с уже существующим номером паспорта N09481254', 'Отклонение записи из-за нарушения уникальности паспорта', 'Система вывела ошибку уникальности; дубликат не создан'],
              ['7', 'Изменение статуса путёвки ПТ-2026-0003 на «Оплачена» и обновление страницы', 'Новый статус сохраняется в хранилище и отображается после перезапуска', 'Статус «Оплачена» сохранён и виден после F5'],
              ['8', 'Поиск в реестре оформленных путёвок по номеру «ПТ-2026-0001»', 'Показывается путёвка клиента Ахметова Е. С. на поезд «Тальго»', 'Найдена 1 точная запись; при вводе несуществующего номера выводится уведомление']
            ],
            [7, 33, 30, 30]
          ),
          p(
            'Все восемь контрольных сценариев завершились в полном соответствии с ожидаемыми результатами, что подтверждает корректность спроектированной базы данных и реализованного пользовательского интерфейса.',
            { spaceBefore: 120 }
          ),

          // =========================================================================
          // ЗАКЛЮЧЕНИЕ
          // =========================================================================
          structuralHeading('ЗАКЛЮЧЕНИЕ', true),
          p(
            `В ходе выполнения курсовой работы была спроектирована и разработана веб-ориентированная информационная система бюро путешествий «${meta.agencyName}», полностью отвечающая требованиям индивидуального задания.`
          ),
          p('По итогам работы достигнуты следующие практические результаты:'),
          p('1. Проанализирована предметная область туристического агентства, определены роли пользователей и формализованы семь функциональных требований, включая правила валидации данных.'),
          p('2. Спроектирована нормализованная реляционная база данных из шести таблиц (Countries, Hotels, Currencies, Tours, Clients, Bookings) с поддержкой ограничений целостности, первичных и внешних ключей, а также алгоритмов по ГОСТ 19.701-90.'),
          p('3. Реализована главная страница сайта с витриной путёвок по шести странам мира, автоматической сменой валюты (KZT, RUB, EUR, USD) в зависимости от страны нахождения пользователя и выделенным разделом железнодорожных путёвок на поезде.'),
          p('4. Созданы интерактивные модули ведения справочников стран, отелей, клиентов и журнал оформленных путёвок с автоматическим присвоением номеров договоров, пересчётом итоговой стоимости и списанием свободных мест.'),
          p('5. Проведено тестирование восьми основных и ошибочных сценариев, подтвердившее надёжность проверки ввода и сохранность сведений после перезапуска приложения.'),
          p(
            'К ограничениям текущей реализации относится использование локального хранилища браузера в демонстрационном режиме вместо удалённого сервера СУБД и отсутствие прямой интеграции с внешними платёжными системами, что может быть легко расширено на следующем этапе развития проекта путём подключения серверного API к разработанной SQL-схеме.'
          ),

          // =========================================================================
          // СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ
          // =========================================================================
          structuralHeading('СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ', true),
          p('1. Федеральное агентство по техническому регулированию и метрологии. ГОСТ 7.32-2017. Отчет о научно-исследовательской работе. Структура и правила оформления. — Москва : Стандартинформ, 2017. — 32 с.', { indent: false, spaceAfter: 80 }),
          p('2. Коннолли, Т. Базы данных. Проектирование, реализация и сопровождение. Теория и практика / Т. Коннолли, К. Бегг. — 4-е изд. — Москва : Вильямс, 2019. — 1440 с.', { indent: false, spaceAfter: 80 }),
          p('3. Дейт, К. Дж. Введение в системы баз данных / К. Дж. Дейт. — 8-е изд. — Москва : Вильямс, 2020. — 1328 с.', { indent: false, spaceAfter: 80 }),
          p('4. Документация SQLite. SQL Features & Constraints [Электронный ресурс]. — URL: https://www.sqlite.org/lang_createtable.html (дата обращения: 01.12.2026).', { indent: false, spaceAfter: 80 }),
          p('5. Документация TypeScript. TypeScript Handbook [Электронный ресурс] / Microsoft Corporation. — URL: https://www.typescriptlang.org/docs/ (дата обращения: 01.12.2026).', { indent: false, spaceAfter: 80 }),
          p('6. Документация React. React Reference Overview [Электронный ресурс] / Meta Open Source. — URL: https://react.dev/reference/react (дата обращения: 01.12.2026).', { indent: false, spaceAfter: 80 }),
          p('7. Web Storage API. Window.localStorage [Электронный ресурс] / MDN Web Docs. — URL: https://developer.mozilla.org/ru/docs/Web/API/Window/localStorage (дата обращения: 02.12.2026).', { indent: false, spaceAfter: 80 }),
          p('8. Государственный стандарт Союза ССР. ГОСТ 19.701-90 (ИСО 5807-85). Единая система программной документации. Схемы алгоритмов, программ, данных и систем. Условные обозначения и правила выполнения. — Москва : Стандартинформ, 2010. — 24 с.', { indent: false, spaceAfter: 80 }),

          // =========================================================================
          // ПРИЛОЖЕНИЕ А
          // =========================================================================
          structuralHeading('ПРИЛОЖЕНИЕ А', true),
          p('Скрипт создания структуры базы данных (database/schema.sql)', {
            align: AlignmentType.CENTER,
            indent: false,
            bold: true,
            spaceAfter: 140
          }),
          ...listingBlock('Листинг А.1 — SQL-скрипт таблиц информационной системы', SQL_SCRIPT_SNIPPET),

          // =========================================================================
          // ПРИЛОЖЕНИЕ Б
          // =========================================================================
          structuralHeading('ПРИЛОЖЕНИЕ Б', true),
          p('Инструкция по запуску и демонстрации информационной системы', {
            align: AlignmentType.CENTER,
            indent: false,
            bold: true,
            spaceAfter: 160
          }),
          p('1. Системные требования: установленная среда Node.js версии 18 или выше, современный веб-браузер (Google Chrome, Mozilla Firefox, Microsoft Edge).'),
          p('2. Установка зависимостей и запуск проекта из корневой папки: выполнить команды «npm install» и «npm run dev».'),
          p('3. После запуска открыть в браузере адрес «http://localhost:3000/».'),
          p('4. Демонстрация функций на защите:'),
          p('— на главной странице продемонстрировать смену страны нахождения пользователя (Казахстан -> Россия -> Евросоюз) и автоматический пересчёт стоимости туров в валютах KZT, RUB и EUR;'),
          p('— активировать фильтр «На поезде» и показать перечень доступных железнодорожных туров («Тальго», «Афросиаб», «EuroCity», «Восточный экспресс»);'),
          p('— перейти во вкладку справочников и показать таблицы стран, отелей и клиентов;'),
          p('— оформить новую путёвку клиенту, продемонстрировать ошибочный ввод (пустая дата или превышение мест), затем успешно сохранить путёвку, обновить страницу (F5) и убедиться, что запись сохранилась в журнале оформленных путёвок.')
        ]
      }
    ]
  });

  return Packer.toBlob(doc);
}
