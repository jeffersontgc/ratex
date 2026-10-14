export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
  flag: string;
  country: string;
}

export interface PopularPair {
  id: string;
  from: string;
  to: string;
  label: string;
}

export interface FeatureCardItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: "converter", label: "Conversor", href: "#converter" },
  { id: "popular", label: "Pares Populares", href: "#popular" },
  { id: "historical-rates", label: "Histórico", href: "#historical-rates" },
  { id: "rates-table", label: "Tabla de Tasas", href: "#rates-table" },
];

export const QUICK_AMOUNTS_LIST: readonly number[] = [
  10, 50, 100, 500, 1000, 5000,
];

export const POPULAR_PAIRS_LIST: readonly PopularPair[] = [
  { id: "usd-eur", from: "USD", to: "EUR", label: "USD a EUR" },
  { id: "eur-usd", from: "EUR", to: "USD", label: "EUR a USD" },
  { id: "usd-gbp", from: "USD", to: "GBP", label: "USD a GBP" },
  { id: "gbp-usd", from: "GBP", to: "USD", label: "GBP a USD" },
  { id: "usd-jpy", from: "USD", to: "JPY", label: "USD a JPY" },
  { id: "usd-mxn", from: "USD", to: "MXN", label: "USD a MXN" },
  { id: "eur-gbp", from: "EUR", to: "GBP", label: "EUR a GBP" },
  { id: "usd-cad", from: "USD", to: "CAD", label: "USD a CAD" },
];

export const FEATURE_CARDS: readonly FeatureCardItem[] = [
  {
    id: "real-time",
    title: "Tasas Oficiales del BCE",
    description:
      "Datos monetarios respaldados por el Banco Central Europeo a través del protocolo abierto Frankfurter.",
    iconName: "Activity",
  },
  {
    id: "cache",
    title: "Caché de Alto Rendimiento",
    description:
      "Optimización de respuestas en servidor con revalidación horaria inteligente.",
    iconName: "Zap",
  },
  {
    id: "precision",
    title: "Precisión Multidivisa",
    description:
      "Soporte para más de 160 monedas mundiales con cálculo de tipo de cambio cruzado.",
    iconName: "Globe",
  },
  {
    id: "security",
    title: "Validación Robusta",
    description:
      "Estructuras tipadas rigurosamente con Zod y TypeScript para máxima estabilidad.",
    iconName: "ShieldCheck",
  },
];

export const CURRENCY_INFO_LIST: readonly CurrencyInfo[] = [
  // --- Principales del mundo ---
  {
    code: "USD",
    name: "Dólar Estadounidense",
    symbol: "$",
    flag: "us",
    country: "Estados Unidos",
  },
  {
    code: "EUR",
    name: "Euro",
    symbol: "€",
    flag: "eu",
    country: "Unión Europea",
  },
  {
    code: "GBP",
    name: "Libra Esterlina",
    symbol: "£",
    flag: "gb",
    country: "Reino Unido",
  },
  {
    code: "JPY",
    name: "Yen Japonés",
    symbol: "¥",
    flag: "jp",
    country: "Japón",
  },
  {
    code: "CAD",
    name: "Dólar Canadiense",
    symbol: "C$",
    flag: "ca",
    country: "Canadá",
  },
  {
    code: "AUD",
    name: "Dólar Australiano",
    symbol: "A$",
    flag: "au",
    country: "Australia",
  },
  {
    code: "CHF",
    name: "Franco Suizo",
    symbol: "CHF",
    flag: "ch",
    country: "Suiza",
  },
  {
    code: "CNY",
    name: "Yuan Chino",
    symbol: "¥",
    flag: "cn",
    country: "China",
  },
  {
    code: "INR",
    name: "Rupia India",
    symbol: "₹",
    flag: "in",
    country: "India",
  },
  {
    code: "KRW",
    name: "Won Surcoreano",
    symbol: "₩",
    flag: "kr",
    country: "Corea del Sur",
  },
  {
    code: "SEK",
    name: "Corona Sueca",
    symbol: "kr",
    flag: "se",
    country: "Suecia",
  },
  {
    code: "NOK",
    name: "Corona Noruega",
    symbol: "kr",
    flag: "no",
    country: "Noruega",
  },
  {
    code: "NZD",
    name: "Dólar Neozelandés",
    symbol: "NZ$",
    flag: "nz",
    country: "Nueva Zelanda",
  },
  {
    code: "SGD",
    name: "Dólar de Singapur",
    symbol: "S$",
    flag: "sg",
    country: "Singapur",
  },
  {
    code: "HKD",
    name: "Dólar de Hong Kong",
    symbol: "HK$",
    flag: "hk",
    country: "Hong Kong",
  },
  {
    code: "ZAR",
    name: "Rand Sudafricano",
    symbol: "R",
    flag: "za",
    country: "Sudáfrica",
  },
  {
    code: "TRY",
    name: "Lira Turca",
    symbol: "₺",
    flag: "tr",
    country: "Turquía",
  },
  {
    code: "AED",
    name: "Dirham de los EAU",
    symbol: "د.إ",
    flag: "ae",
    country: "Emiratos Árabes",
  },
  // --- Latinoamérica ---
  {
    code: "MXN",
    name: "Peso Mexicano",
    symbol: "$",
    flag: "mx",
    country: "México",
  },
  {
    code: "BRL",
    name: "Real Brasileño",
    symbol: "R$",
    flag: "br",
    country: "Brasil",
  },
  {
    code: "COP",
    name: "Peso Colombiano",
    symbol: "$",
    flag: "co",
    country: "Colombia",
  },
  {
    code: "ARS",
    name: "Peso Argentino",
    symbol: "$",
    flag: "ar",
    country: "Argentina",
  },
  {
    code: "CLP",
    name: "Peso Chileno",
    symbol: "$",
    flag: "cl",
    country: "Chile",
  },
  {
    code: "PEN",
    name: "Sol Peruano",
    symbol: "S/",
    flag: "pe",
    country: "Perú",
  },
  {
    code: "UYU",
    name: "Peso Uruguayo",
    symbol: "$U",
    flag: "uy",
    country: "Uruguay",
  },
  {
    code: "PYG",
    name: "Guaraní Paraguayo",
    symbol: "₲",
    flag: "py",
    country: "Paraguay",
  },
  {
    code: "BOB",
    name: "Boliviano",
    symbol: "Bs",
    flag: "bo",
    country: "Bolivia",
  },
  {
    code: "VES",
    name: "Bolívar Soberano",
    symbol: "Bs",
    flag: "ve",
    country: "Venezuela",
  },
  {
    code: "CRC",
    name: "Colón Costarricense",
    symbol: "₡",
    flag: "cr",
    country: "Costa Rica",
  },
  {
    code: "GTQ",
    name: "Quetzal",
    symbol: "Q",
    flag: "gt",
    country: "Guatemala",
  },
  {
    code: "HNL",
    name: "Lempira",
    symbol: "L",
    flag: "hn",
    country: "Honduras",
  },
  {
    code: "NIO",
    name: "Córdoba Oro",
    symbol: "C$",
    flag: "ni",
    country: "Nicaragua",
  },
  { code: "PAB", name: "Balboa", symbol: "B/.", flag: "pa", country: "Panamá" },
  {
    code: "DOP",
    name: "Peso Dominicano",
    symbol: "RD$",
    flag: "do",
    country: "República Dominicana",
  },
  {
    code: "CUP",
    name: "Peso Cubano",
    symbol: "$",
    flag: "cu",
    country: "Cuba",
  },
  {
    code: "HTG",
    name: "Gourde Haitiano",
    symbol: "G",
    flag: "ht",
    country: "Haití",
  },
  {
    code: "JMD",
    name: "Dólar Jamaicano",
    symbol: "J$",
    flag: "jm",
    country: "Jamaica",
  },
  {
    code: "TTD",
    name: "Dólar Trinitense",
    symbol: "TT$",
    flag: "tt",
    country: "Trinidad y Tobago",
  },
  {
    code: "SVC",
    name: "Colón Salvadoreño",
    symbol: "₡",
    flag: "sv",
    country: "El Salvador",
  },
  {
    code: "BZD",
    name: "Dólar Beliceño",
    symbol: "BZ$",
    flag: "bz",
    country: "Belice",
  },
  {
    code: "GYD",
    name: "Dólar Guyanés",
    symbol: "G$",
    flag: "gy",
    country: "Guyana",
  },
  {
    code: "SRD",
    name: "Dólar Surinamés",
    symbol: "$",
    flag: "sr",
    country: "Surinam",
  },
  {
    code: "BSD",
    name: "Dólar Bahameño",
    symbol: "B$",
    flag: "bs",
    country: "Bahamas",
  },
  {
    code: "BBD",
    name: "Dólar de Barbados",
    symbol: "Bds$",
    flag: "bb",
    country: "Barbados",
  },
];

export const FALLBACK_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.8925,
  GBP: 0.756,
  JPY: 153.2,
  CAD: 1.365,
  AUD: 1.492,
  CHF: 0.862,
  CNY: 7.085,
  INR: 83.95,
  KRW: 1345.0,
  SEK: 10.25,
  NOK: 10.65,
  NZD: 1.625,
  SGD: 1.305,
  HKD: 7.77,
  ZAR: 17.55,
  TRY: 34.2,
  AED: 3.6725,
  // Latinoamérica
  MXN: 19.34,
  BRL: 5.48,
  COP: 4180.0,
  ARS: 975.0,
  CLP: 928.0,
  PEN: 3.75,
  UYU: 40.14,
  PYG: 7550.0,
  BOB: 6.91,
  VES: 872.57,
  CRC: 515.0,
  GTQ: 7.72,
  HNL: 24.85,
  NIO: 36.8,
  PAB: 1.0,
  DOP: 60.35,
  CUP: 24.0,
  HTG: 131.5,
  JMD: 155.8,
  TTD: 6.75,
  SVC: 8.75,
  BZD: 2.0,
  GYD: 209.3,
  SRD: 37.67,
  BSD: 1.0,
  BBD: 2.0,
};

export const UI_TEXTS = {
  heroBadge: "Tasas de referencia oficiales",
  heroTitle: "Tasas de cambio oficiales para Latinoamérica y el mundo",
  heroSubtitle:
    "Cotizaciones directas basadas en tipos de cambio de referencia del BCE. Sin márgenes ocultos.",
  converterTitle: "Conversor de Divisas",
  converterSubtitle: "Ingresa el monto y selecciona las divisas para calcular la cotización",
  amountInputLabel: "Monto",
  amountPlaceholder: "0.00",
  fromCurrencyLabel: "De",
  toCurrencyLabel: "A",
  swapCurrenciesAria: "Intercambiar divisas",
  quickAmountsLabel: "Montos frecuentes:",
  convertedAmountLabel: "Resultado de la conversión",
  exchangeRateBadgeLabel: "Tipo de cambio:",
  inverseRateLabel: "Tipo inverso:",
  lastUpdateLabel: "Última actualización:",
  popularPairsTitle: "Pares más consultados",
  popularPairsSubtitle: "Tipos de cambio de referencia frecuentes",
  ratesTableTitle: "Tabla de cotizaciones",
  ratesTableSubtitle: "Valores frente a la divisa seleccionada",
  tableColCurrency: "Divisa",
  tableColName: "Nombre",
  tableColRate: "Cotización",
  tableColInverse: "Inversa (1 divisa)",
  featuresTitle: "Características",
  featuresSubtitle: "Datos verificables y tipos de cambio oficiales",
  footerTagline: "Cotizaciones oficiales y tipos de cambio de referencia.",
  footerApiNotice: "Datos provistos por Frankfurter API (referencia del Banco Central Europeo).",
  liveStatusText: "En línea",
} as const;

// ──── Home page: hero, ticker y filtros ────

export interface HeroStat {
  id: string;
  value: string;
  label: string;
}

export const HERO_STATS: readonly HeroStat[] = [
  { id: "currencies", value: "160+", label: "Monedas soportadas" },
  { id: "source", value: "BCE", label: "Fuente oficial" },
  { id: "margin", value: "0%", label: "Margen oculto" },
];

export interface CurrencyPairRef {
  from: string;
  to: string;
}

export const TICKER_PAIRS: readonly CurrencyPairRef[] = [
  { from: "USD", to: "EUR" },
  { from: "EUR", to: "USD" },
  { from: "USD", to: "MXN" },
  { from: "USD", to: "COP" },
  { from: "USD", to: "BRL" },
  { from: "GBP", to: "USD" },
  { from: "USD", to: "JPY" },
  { from: "USD", to: "CAD" },
  { from: "USD", to: "CLP" },
  { from: "USD", to: "PEN" },
];

// Mutable a propósito: useHistoricalRates ordena el arreglo que recibe
export const TICKER_HISTORY_SYMBOLS: string[] = ["EUR", "GBP", "MXN", "BRL", "JPY", "CAD"];

export const POPULAR_PAIRS_SYMBOLS: string[] = Array.from(
  new Set(POPULAR_PAIRS_LIST.flatMap((pair) => [pair.from, pair.to])),
);

export const LATAM_CURRENCY_CODES: ReadonlySet<string> = new Set([
  "MXN", "BRL", "COP", "ARS", "CLP", "PEN", "UYU", "PYG", "BOB", "VES",
  "CRC", "GTQ", "HNL", "NIO", "PAB", "DOP", "CUP", "HTG", "JMD", "TTD", "SVC", "BZD", "GYD", "SRD", "BSD", "BBD",
]);

export const G10_CURRENCY_CODES: ReadonlySet<string> = new Set([
  "USD", "EUR", "GBP", "JPY", "CAD", "AUD", "CHF", "SEK", "NOK", "NZD",
]);

export type PairFilter = "all" | "majors" | "latam";

export const PAIR_FILTER_OPTIONS: readonly { id: PairFilter; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "majors", label: "Globales" },
  { id: "latam", label: "LatAm" },
];

export const HISTORY_RANGE_OPTIONS: readonly { id: number; label: string }[] = [
  { id: 7, label: "7D" },
  { id: 14, label: "14D" },
  { id: 30, label: "30D" },
];

export type RegionFilter = "all" | "latam" | "g10";

export const REGION_FILTER_OPTIONS: readonly { id: RegionFilter; label: string }[] = [
  { id: "all", label: `Todas (${CURRENCY_INFO_LIST.length})` },
  {
    id: "latam",
    label: `Latinoamérica (${CURRENCY_INFO_LIST.filter((currency) => LATAM_CURRENCY_CODES.has(currency.code)).length})`,
  },
  { id: "g10", label: "G10 / Reservas" },
];

// Las selecciones del gráfico se limitan a las divisas más líquidas
export const CHART_CURRENCY_OPTIONS: readonly CurrencyInfo[] = CURRENCY_INFO_LIST.slice(0, 24);

// Destinos rápidos del escáner (cambio de divisa con un toque)
export const SCANNER_QUICK_TARGETS: readonly string[] = ["USD", "EUR", "MXN", "COP", "GBP", "BRL", "JPY"];
