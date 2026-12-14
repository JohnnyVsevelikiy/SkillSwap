import {
  Booking,
  Client,
  Country,
  Hotel,
  Tour,
  UserLocationOption
} from '../types/travel';

export const USER_LOCATIONS: UserLocationOption[] = [
  {
    code: 'KZ',
    countryName: 'Казахстан',
    cityExample: 'г. Павлодар / Астана',
    currency: 'KZT',
    currencySymbol: '₸',
    currencyName: 'Казахстанский тенге',
    rateFromUsd: 495
  },
  {
    code: 'RU',
    countryName: 'Россия',
    cityExample: 'г. Москва / Новосибирск',
    currency: 'RUB',
    currencySymbol: '₽',
    currencyName: 'Российский рубль',
    rateFromUsd: 98
  },
  {
    code: 'EU',
    countryName: 'Евросоюз',
    cityExample: 'г. Прага / Берлин',
    currency: 'EUR',
    currencySymbol: '€',
    currencyName: 'Евро',
    rateFromUsd: 0.92
  },
  {
    code: 'US',
    countryName: 'США / Международный',
    cityExample: 'г. Нью-Йорк / Дубай',
    currency: 'USD',
    currencySymbol: '$',
    currencyName: 'Доллар США',
    rateFromUsd: 1
  }
];

export const INITIAL_COUNTRIES: Country[] = [
  {
    id: 1,
    name: 'Казахстан',
    isoCode: 'KZ',
    visaRequired: false,
    climate: 'Резко континентальный, горный',
    description: 'Живописные горные маршруты Тянь-Шаня, Большое Алматинское озеро и курорты Борового.'
  },
  {
    id: 2,
    name: 'Турция',
    isoCode: 'TR',
    visaRequired: false,
    climate: 'Средиземноморский, субтропический',
    description: 'Побережье Антальи, исторические маршруты и панорамный Восточный экспресс в Карс.'
  },
  {
    id: 3,
    name: 'Узбекистан',
    isoCode: 'UZ',
    visaRequired: false,
    climate: 'Тёплый континентальный',
    description: 'Древние города Великого Шёлкового пути: Самарканд, Бухара и Ташкент на скоростных поездах.'
  },
  {
    id: 4,
    name: 'Италия',
    isoCode: 'IT',
    visaRequired: true,
    climate: 'Средиземноморский',
    description: 'Архитектурное наследие Рима, Флоренции и Венеции, соединённое сетью скоростных поездов.'
  },
  {
    id: 5,
    name: 'Чехия',
    isoCode: 'CZ',
    visaRequired: true,
    climate: 'Умеренный европейский',
    description: 'Средневековые кварталы Праги и железнодорожные туры по Центральной Европе.'
  },
  {
    id: 6,
    name: 'Грузия',
    isoCode: 'GE',
    visaRequired: false,
    climate: 'Субтропический и горный',
    description: 'Кавказское гостеприимство, древний Тбилиси и черноморское побережье Батуми.'
  }
];

export const INITIAL_HOTELS: Hotel[] = [
  {
    id: 1,
    countryId: 1,
    name: 'Rixos Almaty',
    city: 'Алматы',
    stars: 5,
    mealPlan: 'BB',
    pricePerNightUsd: 135,
    address: 'пр. Сейфуллина, 506/99'
  },
  {
    id: 2,
    countryId: 2,
    name: 'Akra Antalya Resort',
    city: 'Анталья',
    stars: 5,
    mealPlan: 'AI',
    pricePerNightUsd: 145,
    address: 'Lara Yolu, Muratpasa 07100'
  },
  {
    id: 3,
    countryId: 2,
    name: 'Kars Konak Boutique',
    city: 'Карс',
    stars: 4,
    mealPlan: 'HB',
    pricePerNightUsd: 78,
    address: 'Ortakapi Mah., Faikbey Cad. 42'
  },
  {
    id: 4,
    countryId: 3,
    name: 'Silk Road Samarkand',
    city: 'Самарканд',
    stars: 5,
    mealPlan: 'BB',
    pricePerNightUsd: 110,
    address: 'ул. Конигил, туристический центр'
  },
  {
    id: 5,
    countryId: 4,
    name: 'Grand Hotel Palazzo Roma',
    city: 'Рим',
    stars: 4,
    mealPlan: 'BB',
    pricePerNightUsd: 165,
    address: 'Via Veneto 70'
  },
  {
    id: 6,
    countryId: 5,
    name: 'Bohemia Old Town Hotel',
    city: 'Прага',
    stars: 4,
    mealPlan: 'BB',
    pricePerNightUsd: 115,
    address: 'Kralodvorska 652/4'
  },
  {
    id: 7,
    countryId: 6,
    name: 'Stamba Tbilisi Hotel',
    city: 'Тбилиси',
    stars: 5,
    mealPlan: 'BB',
    pricePerNightUsd: 120,
    address: '14 Merab Kostava St'
  }
];

export const INITIAL_TOURS: Tour[] = [
  {
    id: 1,
    title: 'Жемчужина Тянь-Шаня (скоростной поезд «Тальго»)',
    countryId: 1,
    hotelId: 1,
    transportType: 'train',
    transportDetails: 'Фирменный поезд «Тальго» №3/4 (вагоны Гранд-класса СВ и Купе, кондиционер, питание)',
    departureCity: 'Павлодар / Астана',
    durationDays: 6,
    basePriceUsd: 420,
    availableSeats: 18,
    imageUrl: '/src/assets/images/kazakhstan_almaty_mountains_1796379587480.jpg',
    highlights: ['Ж/д переезд в вагоне повышенной комфортности', 'Экскурсия на Большое Алматинское озеро', 'Подъём на канатной дороге Чимбулак']
  },
  {
    id: 2,
    title: 'Бирюзовый берег Антальи (Всё включено)',
    countryId: 2,
    hotelId: 2,
    transportType: 'plane',
    transportDetails: 'Прямой чартерный авиарейс, багаж 23 кг, трансфер аэропорт — отель',
    departureCity: 'Астана / Алматы',
    durationDays: 7,
    basePriceUsd: 890,
    availableSeats: 12,
    imageUrl: '/src/assets/images/turkey_antalya_resort_1796379586326.jpg',
    highlights: ['Первая береговая линия Средиземного моря', 'Система питания All Inclusive', 'Медицинская страховка включена']
  },
  {
    id: 3,
    title: 'Шёлковый путь: поезд «Афросиаб» (Самарканд — Бухара)',
    countryId: 3,
    hotelId: 4,
    transportType: 'train',
    transportDetails: 'Высокоскоростной электропоезд «Афросиаб» (Talgo 250), бизнес-класс, 250 км/ч',
    departureCity: 'Ташкент / Шымкент',
    durationDays: 5,
    basePriceUsd: 540,
    availableSeats: 14,
    imageUrl: '/src/assets/images/scenic_train_travel_hero_1796379586295.jpg',
    highlights: ['Скоростные ж/д билеты Ташкент — Самарканд — Бухара', 'Площадь Регистан с гидом', 'Дегустация национальной кухни']
  },
  {
    id: 4,
    title: 'Европейский экспресс: Прага и Центральная Европа',
    countryId: 5,
    hotelId: 6,
    transportType: 'train',
    transportDetails: 'Международный экспресс EuroCity (панорамный вагон 1/2 класса, Wi-Fi)',
    departureCity: 'Прага — Вена',
    durationDays: 6,
    basePriceUsd: 760,
    availableSeats: 9,
    imageUrl: '/src/assets/images/europe_railway_city_1796379587431.jpg',
    highlights: ['Проездной билет EuroCity без пересадок', 'Староместская площадь и Карлов мост', 'Экскурсионный пакет']
  },
  {
    id: 5,
    title: 'Восточный экспресс в Карс (Turistik Dogu Ekspresi)',
    countryId: 2,
    hotelId: 3,
    transportType: 'train',
    transportDetails: 'Легендарный туристический спальный поезд через Анатолию (купе со спальными местами)',
    departureCity: 'Анкара — Карс',
    durationDays: 5,
    basePriceUsd: 680,
    availableSeats: 8,
    imageUrl: '/src/assets/images/scenic_train_travel_hero_1796379586295.jpg',
    highlights: ['24-часовое панорамное путешествие на поезде', 'Остановки в Эрзинджане и Эрзуруме', 'Древний город Ани и озеро Чилдыр']
  },
  {
    id: 6,
    title: 'Классическая Италия по железной дороге (Frecciarossa)',
    countryId: 4,
    hotelId: 5,
    transportType: 'train',
    transportDetails: 'Скоростной поезд Frecciarossa 1000: Рим — Флоренция — Венеция',
    departureCity: 'Рим',
    durationDays: 7,
    basePriceUsd: 1120,
    availableSeats: 11,
    imageUrl: '/src/assets/images/europe_railway_city_1796379587431.jpg',
    highlights: ['Все ж/д переезды между тремя городами', 'Проживание в историческом центре', 'Обзорная экскурсия по Риму']
  },
  {
    id: 7,
    title: 'Тбилиси и Батуми на двухэтажном экспрессе Stadler',
    countryId: 6,
    hotelId: 7,
    transportType: 'train',
    transportDetails: 'Двухэтажный скорый поезд Stadler KISS через Рикотский перевал к Чёрному морю',
    departureCity: 'Тбилиси',
    durationDays: 6,
    basePriceUsd: 610,
    availableSeats: 16,
    imageUrl: '/src/assets/images/kazakhstan_almaty_mountains_1796379587480.jpg',
    highlights: ['Комфортный ж/д переезд Тбилиси — Батуми', 'Старый город и серные бани', 'Посещение Мцхеты']
  }
];

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 1,
    fullName: 'Ахметов Ерлан Серикович',
    passportNumber: 'N09481254',
    phone: '+7 (701) 542-18-90',
    email: 'erlan.akhmetov@mail.kz',
    residenceCountry: 'Казахстан'
  },
  {
    id: 2,
    fullName: 'Смирнова Анна Викторовна',
    passportNumber: '75 4189201',
    phone: '+7 (916) 334-77-12',
    email: 'smirnova.anna@yandex.ru',
    residenceCountry: 'Россия'
  },
  {
    id: 3,
    fullName: 'Касымова Динара Маратовна',
    passportNumber: 'N11204578',
    phone: '+7 (777) 890-12-34',
    email: 'dinara.k@inbox.kz',
    residenceCountry: 'Казахстан'
  },
  {
    id: 4,
    fullName: 'Волков Максим Игоревич',
    passportNumber: 'N08843219',
    phone: '+7 (705) 211-44-60',
    email: 'm.volkov@pavlodar.kz',
    residenceCountry: 'Казахстан'
  }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 1,
    voucherNumber: 'ПТ-2026-0001',
    tourId: 1,
    clientId: 1,
    departureDate: '2026-06-15',
    touristsCount: 2,
    currency: 'KZT',
    totalPriceLocal: 415800,
    totalPriceUsd: 840,
    status: 'paid',
    notes: 'Оформлена путёвка на фирменный поезд Тальго, 2 места в купе СВ.',
    createdAt: '2026-05-10'
  },
  {
    id: 2,
    voucherNumber: 'ПТ-2026-0002',
    tourId: 2,
    clientId: 2,
    departureDate: '2026-07-02',
    touristsCount: 2,
    currency: 'RUB',
    totalPriceLocal: 174440,
    totalPriceUsd: 1780,
    status: 'confirmed',
    notes: 'Раннее бронирование, номер с видом на море.',
    createdAt: '2026-05-14'
  },
  {
    id: 3,
    voucherNumber: 'ПТ-2026-0003',
    tourId: 3,
    clientId: 3,
    departureDate: '2026-08-10',
    touristsCount: 1,
    currency: 'KZT',
    totalPriceLocal: 267300,
    totalPriceUsd: 540,
    status: 'pending',
    notes: 'Требуется бронирование места у окна в поезде Афросиаб.',
    createdAt: '2026-05-20'
  }
];
