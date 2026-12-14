import React, { useState } from 'react';
import {
  MapPin,
  Train,
  Plane,
  Search,
  Building2,
  Users,
  TicketCheck,
  Globe2,
  Plus,
  Check
} from 'lucide-react';
import {
  Booking,
  BookingStatus,
  Client,
  Country,
  Hotel,
  Tour,
  TransportType,
  UserLocationOption
} from '../types/travel';
import { USER_LOCATIONS } from '../data/travelDb';
import {
  convertTourPrice,
  createValidatedBooking,
  detectCurrencyByLocation,
  filterTours
} from '../services/travelService';

interface TravelAgencyAppProps {
  activeSection: 'catalog' | 'directories' | 'bookings';
  countries: Country[];
  hotels: Hotel[];
  tours: Tour[];
  clients: Client[];
  bookings: Booking[];
  locationCode: UserLocationOption['code'];
  onChangeLocation: (code: UserLocationOption['code']) => void;
  onAddBooking: (booking: Booking) => void;
  onUpdateBookingStatus: (bookingId: number, status: BookingStatus) => void;
  onAddClient: (client: Client) => void;
  onAddCountry: (country: Country) => void;
}

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Ожидает оплаты',
  confirmed: 'Подтверждена',
  paid: 'Оплачена',
  cancelled: 'Отменена'
};

export const TravelAgencyApp: React.FC<TravelAgencyAppProps> = ({
  activeSection,
  countries,
  hotels,
  tours,
  clients,
  bookings,
  locationCode,
  onChangeLocation,
  onAddBooking,
  onUpdateBookingStatus,
  onAddClient,
  onAddCountry
}) => {
  const currentLocation = detectCurrencyByLocation(locationCode);

  // Catalog filters
  const [selectedCountryId, setSelectedCountryId] = useState<number | 'all'>('all');
  const [transportFilter, setTransportFilter] = useState<TransportType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Booking modal state
  const [bookingTour, setBookingTour] = useState<Tour | null>(null);
  const [bookingClientId, setBookingClientId] = useState<number>(clients[0]?.id || 1);
  const [bookingDate, setBookingDate] = useState('2026-07-15');
  const [bookingTourists, setBookingTourists] = useState(2);
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Bookings search
  const [bookingSearch, setBookingSearch] = useState('');

  // Directory forms
  const [directoryTab, setDirectoryTab] = useState<'countries' | 'hotels' | 'clients'>('countries');
  const [newClientName, setNewClientName] = useState('');
  const [newClientPassport, setNewClientPassport] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [clientFormError, setClientFormError] = useState<string | null>(null);

  const [newCountryName, setNewCountryName] = useState('');
  const [newCountryIso, setNewCountryIso] = useState('');
  const [newCountryClimate, setNewCountryClimate] = useState('');
  const [countryFormError, setCountryFormError] = useState<string | null>(null);

  const filteredTours = filterTours(tours, {
    countryId: selectedCountryId,
    transportType: transportFilter,
    searchQuery
  });

  const handleOpenBookingModal = (tour: Tour) => {
    setBookingTour(tour);
    setBookingClientId(clients[0]?.id || 1);
    setBookingDate('2026-07-15');
    setBookingTourists(2);
    setBookingNotes('');
    setBookingError(null);
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTour) return;

    const result = createValidatedBooking(
      {
        tourId: bookingTour.id,
        clientId: bookingClientId,
        departureDate: bookingDate,
        touristsCount: Number(bookingTourists),
        currency: currentLocation.currency,
        notes: bookingNotes
      },
      tours,
      clients,
      bookings
    );

    if (!result.success || !result.booking) {
      setBookingError(result.error || 'Ошибка оформления путёвки.');
      return;
    }

    onAddBooking(result.booking);
    setBookingTour(null);
    const formattedTotal = convertTourPrice(result.booking.totalPriceUsd, currentLocation.currency).formatted;
    setFeedbackBanner(
      `Оформлена путёвка ${result.booking.voucherNumber} на сумму ${formattedTotal} (${currentLocation.currency}). Запись сохранена.`
    );
    setTimeout(() => setFeedbackBanner(null), 6000);
  };

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    setClientFormError(null);
    if (!newClientName.trim() || !newClientPassport.trim() || !newClientPhone.trim()) {
      setClientFormError('Заполните ФИО, номер паспорта и телефон.');
      return;
    }
    const duplicate = clients.some(
      (c) => c.passportNumber.trim().toLowerCase() === newClientPassport.trim().toLowerCase()
    );
    if (duplicate) {
      setClientFormError('Клиент с таким номером паспорта уже зарегистрирован в базе.');
      return;
    }
    onAddClient({
      id: Date.now(),
      fullName: newClientName.trim(),
      passportNumber: newClientPassport.trim(),
      phone: newClientPhone.trim(),
      email: newClientEmail.trim() || 'client@horizon.kz',
      residenceCountry: currentLocation.countryName
    });
    setNewClientName('');
    setNewClientPassport('');
    setNewClientPhone('');
    setNewClientEmail('');
    setFeedbackBanner('Новый клиент успешно добавлен в справочник.');
    setTimeout(() => setFeedbackBanner(null), 4000);
  };

  const handleCreateCountry = (e: React.FormEvent) => {
    e.preventDefault();
    setCountryFormError(null);
    if (!newCountryName.trim() || newCountryIso.trim().length !== 2) {
      setCountryFormError('Укажите название страны и двухбуквенный ISO-код (например, FR).');
      return;
    }
    const duplicate = countries.some(
      (c) => c.isoCode.toLowerCase() === newCountryIso.trim().toLowerCase()
    );
    if (duplicate) {
      setCountryFormError('Страна с таким ISO-кодом уже существует.');
      return;
    }
    onAddCountry({
      id: Date.now(),
      name: newCountryName.trim(),
      isoCode: newCountryIso.trim().toUpperCase(),
      visaRequired: false,
      climate: newCountryClimate.trim() || 'Умеренный',
      description: 'Новое направление бюро путешествий.'
    });
    setNewCountryName('');
    setNewCountryIso('');
    setNewCountryClimate('');
    setFeedbackBanner('Страна успешно добавлена в справочник.');
    setTimeout(() => setFeedbackBanner(null), 4000);
  };

  return (
    <div className="space-y-8">
      {/* Feedback banner */}
      {feedbackBanner && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-5 py-3.5 rounded-lg text-sm font-medium flex items-center gap-2.5">
          <Check className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 1: ГЛАВНАЯ ВИТРИНА ТУРОВ (СТРАНЫ, ВАЛЮТЫ ПО ЛОКАЦИИ, ПОЕЗДА)    */}
      {/* ========================================================================= */}
      {activeSection === 'catalog' && (
        <div className="space-y-8">
          {/* Split Hero with Scenic Train Route */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 p-8 md:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="text-xs font-medium text-slate-500">
                  Бюро путешествий «Horizon Travel» · Авиа и железнодорожные туры
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight max-w-xl">
                  Путёвки по странам мира и туры на поезде
                </h1>
                <p className="text-sm md:text-base text-slate-600 leading-relaxed max-w-lg">
                  Выберите страну вашего текущего местоположения — стоимость всех путёвок, отелей и железнодорожных билетов автоматически рассчитывается в вашей национальной валюте.
                </p>
              </div>

              {/* Location -> Currency Selector */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-600" />
                  <span>Где вы сейчас находитесь (автоматический выбор валюты):</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {USER_LOCATIONS.map((loc) => (
                    <button
                      key={loc.code}
                      onClick={() => onChangeLocation(loc.code)}
                      className={`px-3 py-2 rounded-md text-left text-xs transition-colors border cursor-pointer ${
                        loc.code === locationCode
                          ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="truncate">{loc.countryName}</div>
                      <div className={`font-mono-tabular text-[11px] mt-0.5 ${loc.code === locationCode ? 'text-slate-300' : 'text-slate-500'}`}>
                        {loc.currency} ({loc.currencySymbol})
                      </div>
                    </button>
                  ))}
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  Активная валюта: <strong>{currentLocation.currencyName} ({currentLocation.currency})</strong> · Курс: 1 USD = {currentLocation.rateFromUsd} {currentLocation.currencySymbol}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[260px] lg:h-full bg-slate-100">
              <img
                src="/src/assets/images/scenic_train_travel_hero_1796379586295.jpg"
                alt="Туристический поезд по горному виадуку"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </section>

          {/* Filter & Search Toolbar */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Country Filter */}
              <div className="flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-slate-500" />
                <select
                  value={selectedCountryId}
                  onChange={(e) =>
                    setSelectedCountryId(e.target.value === 'all' ? 'all' : Number(e.target.value))
                  }
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
                >
                  <option value="all">Все страны ({countries.length})</option>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.isoCode})
                    </option>
                  ))}
                </select>
              </div>

              {/* Transport Segmented Filter (including Train Tours!) */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  onClick={() => setTransportFilter('all')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    transportFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Все туры
                </button>
                <button
                  onClick={() => setTransportFilter('train')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    transportFilter === 'train'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Train className="w-3.5 h-3.5" />
                  <span>Путёвки на поезде</span>
                </button>
                <button
                  onClick={() => setTransportFilter('plane')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    transportFilter === 'plane'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Plane className="w-3.5 h-3.5" />
                  <span>Авиатуры</span>
                </button>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по туру, городу, поезду..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>
          </section>

          {/* 3-Column Tour Grid */}
          {filteredTours.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-2">
              <div className="text-lg font-semibold text-slate-900">
                По заданным фильтрам путёвки не найдены
              </div>
              <p className="text-sm text-slate-500">
                Сбросьте фильтр страны или измените строку поиска.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTours.map((tour) => {
                const country = countries.find((c) => c.id === tour.countryId);
                const hotel = hotels.find((h) => h.id === tour.hotelId);
                const converted = convertTourPrice(tour.basePriceUsd, currentLocation.currency);

                return (
                  <article
                    key={tour.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                        <img
                          src={tour.imageUrl}
                          alt={tour.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                          <span className="font-medium text-slate-700">{country?.name}</span>
                          <span aria-hidden="true">·</span>
                          <span>{tour.transportType === 'train' ? 'На поезде' : 'Авиаперелёт'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{tour.durationDays} дн.</span>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900 leading-snug">
                          {tour.title}
                        </h3>

                        <div className="text-xs text-slate-600 space-y-1">
                          <div>
                            Отель: <span className="font-medium text-slate-800">{hotel?.name} ({hotel?.stars}*, {hotel?.mealPlan})</span>
                          </div>
                          <div>
                            Транспорт: <span className="text-slate-700">{tour.transportDetails}</span>
                          </div>
                          <div>
                            Отправление: <span className="text-slate-700">{tour.departureCity}</span> · Мест: <span className="font-semibold tabular-nums">{tour.availableSeats}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-lg font-bold text-slate-900 font-mono-tabular">
                          {converted.formatted}
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          за 1 чел. (${tour.basePriceUsd} USD)
                        </div>
                      </div>

                      <button
                        onClick={() => handleOpenBookingModal(tour)}
                        disabled={tour.availableSeats === 0}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Оформить путёвку
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 2: СПРАВОЧНИКИ БД (СТРАНЫ, ОТЕЛИ, КЛИЕНТЫ)                      */}
      {/* ========================================================================= */}
      {activeSection === 'directories' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Справочники информационной системы</h2>
              <p className="text-sm text-slate-500">
                Таблицы Countries, Hotels и Clients реляционной базы данных.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                onClick={() => setDirectoryTab('countries')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  directoryTab === 'countries' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>Страны ({countries.length})</span>
              </button>
              <button
                onClick={() => setDirectoryTab('hotels')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  directoryTab === 'hotels' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Отели ({hotels.length})</span>
              </button>
              <button
                onClick={() => setDirectoryTab('clients')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  directoryTab === 'clients' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Клиенты ({clients.length})</span>
              </button>
            </div>
          </div>

          {directoryTab === 'countries' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
                    <tr>
                      <th className="px-4 py-3">ISO</th>
                      <th className="px-4 py-3">Страна</th>
                      <th className="px-4 py-3">Виза</th>
                      <th className="px-4 py-3">Климат</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {countries.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3 font-mono-tabular font-semibold">{c.isoCode}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">{c.name}</td>
                        <td className="px-4 py-3 text-slate-600">{c.visaRequired ? 'Требуется' : 'Без визы'}</td>
                        <td className="px-4 py-3 text-slate-600">{c.climate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form onSubmit={handleCreateCountry} className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h3 className="text-lg font-bold text-slate-900">Добавить страну</h3>
                {countryFormError && (
                  <div className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">
                    {countryFormError}
                  </div>
                )}
                <div className="space-y-3 text-sm">
                  <input
                    type="text"
                    placeholder="Название страны (напр., Франция)"
                    value={newCountryName}
                    onChange={(e) => setNewCountryName(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
                  />
                  <input
                    type="text"
                    maxLength={2}
                    placeholder="ISO-код (2 буквы, напр., FR)"
                    value={newCountryIso}
                    onChange={(e) => setNewCountryIso(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg uppercase"
                  />
                  <input
                    type="text"
                    placeholder="Климат"
                    value={newCountryClimate}
                    onChange={(e) => setNewCountryClimate(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Сохранить страну</span>
                </button>
              </form>
            </div>
          )}

          {directoryTab === 'hotels' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-3">Отель</th>
                    <th className="px-4 py-3">Страна и город</th>
                    <th className="px-4 py-3">Категория</th>
                    <th className="px-4 py-3">Питание</th>
                    <th className="px-4 py-3">Цена/ночь ({currentLocation.currency})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {hotels.map((h) => {
                    const country = countries.find((c) => c.id === h.countryId);
                    const localPrice = convertTourPrice(h.pricePerNightUsd, currentLocation.currency);
                    return (
                      <tr key={h.id}>
                        <td className="px-4 py-3 font-medium text-slate-900">{h.name}</td>
                        <td className="px-4 py-3 text-slate-600">{country?.name}, г. {h.city}</td>
                        <td className="px-4 py-3 tabular-nums">{h.stars} звёзд</td>
                        <td className="px-4 py-3 font-mono-tabular">{h.mealPlan}</td>
                        <td className="px-4 py-3 font-mono-tabular font-semibold">{localPrice.formatted}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {directoryTab === 'clients' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
                    <tr>
                      <th className="px-4 py-3">ФИО клиента</th>
                      <th className="px-4 py-3">Паспорт</th>
                      <th className="px-4 py-3">Телефон</th>
                      <th className="px-4 py-3">Страна</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {clients.map((cl) => (
                      <tr key={cl.id}>
                        <td className="px-4 py-3 font-medium text-slate-900">{cl.fullName}</td>
                        <td className="px-4 py-3 font-mono-tabular text-slate-600">{cl.passportNumber}</td>
                        <td className="px-4 py-3 text-slate-600 tabular-nums">{cl.phone}</td>
                        <td className="px-4 py-3 text-slate-600">{cl.residenceCountry}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form onSubmit={handleCreateClient} className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h3 className="text-lg font-bold text-slate-900">Регистрация клиента</h3>
                {clientFormError && (
                  <div className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">
                    {clientFormError}
                  </div>
                )}
                <div className="space-y-3 text-sm">
                  <input
                    type="text"
                    placeholder="ФИО клиента"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Номер паспорта / уд. личности"
                    value={newClientPassport}
                    onChange={(e) => setNewClientPassport(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Телефон"
                    value={newClientPhone}
                    onChange={(e) => setNewClientPhone(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
                  />
                  <input
                    type="email"
                    placeholder="Email (по желанию)"
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Добавить клиента</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 3: ЖУРНАЛ ОФОРМЛЕННЫХ ПУТЁВОК (ТАБЛИЦА BOOKINGS)                 */}
      {/* ========================================================================= */}
      {activeSection === 'bookings' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <TicketCheck className="w-5 h-5 text-slate-700" />
                <span>Журнал оформленных путёвок</span>
              </h2>
              <p className="text-sm text-slate-500">
                Всего зарегистрировано договоров: <span className="font-semibold tabular-nums">{bookings.length}</span>
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Поиск по номеру ПТ или ФИО..."
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Номер путёвки</th>
                  <th className="px-4 py-3">Клиент</th>
                  <th className="px-4 py-3">Тур и транспорт</th>
                  <th className="px-4 py-3">Дата выезда</th>
                  <th className="px-4 py-3">Туристы</th>
                  <th className="px-4 py-3">Сумма оформления</th>
                  <th className="px-4 py-3">Статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings
                  .filter((b) => {
                    const q = bookingSearch.trim().toLowerCase();
                    if (!q) return true;
                    const cl = clients.find((c) => c.id === b.clientId);
                    return (
                      b.voucherNumber.toLowerCase().includes(q) ||
                      (cl?.fullName.toLowerCase().includes(q) ?? false)
                    );
                  })
                  .map((b) => {
                    const tour = tours.find((t) => t.id === b.tourId);
                    const client = clients.find((c) => c.id === b.clientId);
                    const symbol =
                      USER_LOCATIONS.find((l) => l.currency === b.currency)?.currencySymbol || '';
                    return (
                      <tr key={b.id}>
                        <td className="px-4 py-3 font-mono-tabular font-semibold text-slate-900">
                          {b.voucherNumber}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {client?.fullName}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          <div>{tour?.title}</div>
                          <div className="text-xs text-slate-400">
                            {tour?.transportType === 'train' ? 'Железнодорожный тур' : 'Авиатур'}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono-tabular text-slate-600">{b.departureDate}</td>
                        <td className="px-4 py-3 tabular-nums text-slate-600">{b.touristsCount} чел.</td>
                        <td className="px-4 py-3 font-mono-tabular font-semibold text-slate-900">
                          {b.totalPriceLocal.toLocaleString('ru-RU')} {symbol} ({b.currency})
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={b.status}
                            onChange={(e) =>
                              onUpdateBookingStatus(b.id, e.target.value as BookingStatus)
                            }
                            className="bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1 text-xs font-medium text-slate-800"
                          >
                            {Object.entries(STATUS_LABELS).map(([key, label]) => (
                              <option key={key} value={key}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {bookingTour && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 border border-slate-200 shadow-xl space-y-5">
            <div>
              <div className="text-xs text-slate-500">
                {bookingTour.transportType === 'train' ? 'Железнодорожная путёвка (на поезде)' : 'Авиатур'}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-1">
                Оформление путёвки: {bookingTour.title}
              </h3>
            </div>

            {bookingError && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">
                {bookingError}
              </div>
            )}

            <form onSubmit={handleSubmitBooking} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Клиент</label>
                <select
                  value={bookingClientId}
                  onChange={(e) => setBookingClientId(Number(e.target.value))}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName} (паспорт: {c.passportNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Дата выезда</label>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Туристов (доступно: {bookingTour.availableSeats})
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={bookingTourists}
                    onChange={(e) => setBookingTourists(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Примечания к путёвке
                </label>
                <input
                  type="text"
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder="Напр., купе СВ, места рядом"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex items-center justify-between">
                <span className="text-xs text-slate-600">
                  Итого в валюте ({currentLocation.countryName} · {currentLocation.currency}):
                </span>
                <span className="text-base font-bold font-mono-tabular text-slate-900">
                  {
                    convertTourPrice(
                      bookingTour.basePriceUsd * Math.max(1, bookingTourists || 1),
                      currentLocation.currency
                    ).formatted
                  }
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingTour(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  Подтвердить оформление
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
