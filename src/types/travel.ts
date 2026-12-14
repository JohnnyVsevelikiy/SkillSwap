export type CurrencyCode = 'KZT' | 'RUB' | 'USD' | 'EUR';

export type TransportType = 'plane' | 'train';

export type BookingStatus = 'pending' | 'confirmed' | 'paid' | 'cancelled';

export interface UserLocationOption {
  code: 'KZ' | 'RU' | 'EU' | 'US';
  countryName: string;
  cityExample: string;
  currency: CurrencyCode;
  currencySymbol: string;
  currencyName: string;
  rateFromUsd: number;
}

export interface Country {
  id: number;
  name: string;
  isoCode: string;
  visaRequired: boolean;
  climate: string;
  description: string;
}

export interface Hotel {
  id: number;
  countryId: number;
  name: string;
  city: string;
  stars: 3 | 4 | 5;
  mealPlan: 'RO' | 'BB' | 'HB' | 'FB' | 'AI';
  pricePerNightUsd: number;
  address: string;
}

export interface Tour {
  id: number;
  title: string;
  countryId: number;
  hotelId: number;
  transportType: TransportType;
  transportDetails: string;
  departureCity: string;
  durationDays: number;
  basePriceUsd: number;
  availableSeats: number;
  imageUrl: string;
  highlights: string[];
}

export interface Client {
  id: number;
  fullName: string;
  passportNumber: string;
  phone: string;
  email: string;
  residenceCountry: string;
}

export interface Booking {
  id: number;
  voucherNumber: string;
  tourId: number;
  clientId: number;
  departureDate: string;
  touristsCount: number;
  currency: CurrencyCode;
  totalPriceLocal: number;
  totalPriceUsd: number;
  status: BookingStatus;
  notes: string;
  createdAt: string;
}

export interface CourseworkMeta {
  collegeName: string;
  discipline: string;
  topic: string;
  groupName: string;
  studentName: string;
  supervisorName: string;
  city: string;
  year: string;
  agencyName: string;
}
