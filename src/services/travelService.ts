import { USER_LOCATIONS } from '../data/travelDb';
import {
  Booking,
  Client,
  CurrencyCode,
  Tour,
  TransportType,
  UserLocationOption
} from '../types/travel';

/**
 * Определяет настройки валюты в зависимости от страны нахождения пользователя.
 */
export function detectCurrencyByLocation(
  locationCode: UserLocationOption['code']
): UserLocationOption {
  return (
    USER_LOCATIONS.find((loc) => loc.code === locationCode) || USER_LOCATIONS[0]
  );
}

/**
 * Конвертирует базовую стоимость тура из USD в локальную валюту клиента.
 */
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

  const formattedNumber = rounded.toLocaleString('ru-RU');
  return {
    amount: rounded,
    formatted: `${formattedNumber} ${location.currencySymbol}`,
    symbol: location.currencySymbol,
    rate: location.rateFromUsd
  };
}

/**
 * Фильтрует туры по стране назначения, типу транспорта (включая поезда) и поисковому запросу.
 */
export function filterTours(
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
}

export interface CreateBookingInput {
  tourId: number;
  clientId: number;
  departureDate: string;
  touristsCount: number;
  currency: CurrencyCode;
  notes: string;
}

export interface CreateBookingResult {
  success: boolean;
  error?: string;
  booking?: Booking;
}

/**
 * Проверяет правила предметной области и формирует новую оформленную путёвку.
 */
export function createValidatedBooking(
  input: CreateBookingInput,
  tours: Tour[],
  clients: Client[],
  existingBookings: Booking[]
): CreateBookingResult {
  const tour = tours.find((t) => t.id === input.tourId);
  if (!tour) {
    return { success: false, error: 'Не выбран тур для оформления путёвки.' };
  }

  const client = clients.find((c) => c.id === input.clientId);
  if (!client) {
    return { success: false, error: 'Не выбран клиент из справочника.' };
  }

  if (!input.departureDate) {
    return { success: false, error: 'Укажите дату отправления.' };
  }

  if (!Number.isFinite(input.touristsCount) || input.touristsCount < 1) {
    return {
      success: false,
      error: 'Количество туристов должно быть не менее 1 человека.'
    };
  }

  if (input.touristsCount > tour.availableSeats) {
    return {
      success: false,
      error: `Недостаточно свободных мест в туре (доступно: ${tour.availableSeats}).`
    };
  }

  const totalUsd = tour.basePriceUsd * input.touristsCount;
  const converted = convertTourPrice(totalUsd, input.currency);
  const nextNumber = existingBookings.length + 1;
  const voucherNumber = `ПТ-2026-${String(nextNumber).padStart(4, '0')}`;

  const booking: Booking = {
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
  };

  return { success: true, booking };
}
