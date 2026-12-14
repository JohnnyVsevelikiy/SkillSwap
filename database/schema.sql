-- Скрипт создания базы данных ИС «Бюро путешествий» (SQLite / PostgreSQL)

CREATE TABLE Countries (
    country_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    name            VARCHAR(100) NOT NULL UNIQUE,
    iso_code        CHAR(2) NOT NULL UNIQUE,
    visa_required   BOOLEAN NOT NULL DEFAULT 0,
    climate         VARCHAR(120) NOT NULL,
    description     TEXT
);

CREATE TABLE Hotels (
    hotel_id            INTEGER PRIMARY KEY AUTOINCREMENT,
    country_id          INTEGER NOT NULL,
    name                VARCHAR(150) NOT NULL,
    city                VARCHAR(100) NOT NULL,
    stars               INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
    meal_plan           VARCHAR(10) NOT NULL CHECK (meal_plan IN ('RO','BB','HB','FB','AI')),
    price_per_night_usd DECIMAL(10, 2) NOT NULL CHECK (price_per_night_usd > 0),
    address             VARCHAR(200) NOT NULL,
    FOREIGN KEY (country_id) REFERENCES Countries(country_id) ON DELETE RESTRICT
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
    FOREIGN KEY (country_id) REFERENCES Countries(country_id) ON DELETE RESTRICT,
    FOREIGN KEY (hotel_id)   REFERENCES Hotels(hotel_id) ON DELETE RESTRICT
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
    status              VARCHAR(20) NOT NULL CHECK (status IN ('pending','confirmed','paid','cancelled')),
    notes               TEXT,
    created_at          DATE NOT NULL,
    FOREIGN KEY (tour_id)       REFERENCES Tours(tour_id) ON DELETE RESTRICT,
    FOREIGN KEY (client_id)     REFERENCES Clients(client_id) ON DELETE RESTRICT,
    FOREIGN KEY (currency_code) REFERENCES Currencies(currency_code) ON DELETE RESTRICT
);

-- Начальное заполнение справочника валют и стран
INSERT INTO Currencies (currency_code, location_name, symbol, rate_from_usd) VALUES
('KZT', 'Казахстан', '₸', 495.0000),
('RUB', 'Россия', '₽', 98.0000),
('EUR', 'Евросоюз', '€', 0.9200),
('USD', 'Международный', '$', 1.0000);

INSERT INTO Countries (name, iso_code, visa_required, climate) VALUES
('Казахстан', 'KZ', 0, 'Резко континентальный, горный'),
('Турция', 'TR', 0, 'Средиземноморский'),
('Узбекистан', 'UZ', 0, 'Тёплый континентальный'),
('Италия', 'IT', 1, 'Средиземноморский'),
('Чехия', 'CZ', 1, 'Умеренный европейский'),
('Грузия', 'GE', 0, 'Субтропический');
