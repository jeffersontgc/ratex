export type ProviderId = 'frankfurter' | 'currency_api' | 'exchangerate_api' | 'local_cache'

export type LimitType = 'unlimited' | 'quota' | 'offline'

export interface ProviderInfo {
  id: ProviderId
  name: string
  shortName: string
  tagline: string
  description: string
  source: string
  sourceUrl: string
  isCompletelyFree: boolean
  hasRateLimit: boolean
  limitType: LimitType
  rateLimitLabel: string
  monthlyLimit?: number
}

export interface ProviderStatus {
  isAvailable: boolean
  isLimitReached: boolean
  statusLabel: string
  usedRequests?: number
  maxLimit?: number
  lastChecked?: string
  errorMessage?: string
}

export const PROVIDERS_CONFIG: Record<ProviderId, ProviderInfo> = {
  frankfurter: {
    id: 'frankfurter',
    name: 'Frankfurter API',
    shortName: 'Frankfurter',
    tagline: 'Banco Central Europeo',
    description: 'Tasas de cambio oficiales del BCE. 100% gratuito y de código abierto sin clave requerida.',
    source: 'Banco Central Europeo (BCE)',
    sourceUrl: 'https://api.frankfurter.dev',
    isCompletelyFree: true,
    hasRateLimit: false,
    limitType: 'unlimited',
    rateLimitLabel: 'Sin límite (Ilimitado)',
  },
  currency_api: {
    id: 'currency_api',
    name: 'Currency-API (CDN)',
    shortName: 'Currency CDN',
    tagline: 'Red Global jsDelivr',
    description: 'Alta disponibilidad con 300+ divisas fiduciarias distribuidas a través de CDN global.',
    source: 'Fawaz Ahmed Currency API',
    sourceUrl: 'https://github.com/fawazahmed0/currency-api',
    isCompletelyFree: true,
    hasRateLimit: false,
    limitType: 'unlimited',
    rateLimitLabel: 'Sin límite (CDN)',
  },
  exchangerate_api: {
    id: 'exchangerate_api',
    name: 'ExchangeRate-API',
    shortName: 'ER-API',
    tagline: 'Open Access Tier',
    description: 'Cotizaciones mundiales actualizadas. Nivel gratuito con cuota mensual de peticiones.',
    source: 'ExchangeRate-API Open Tier',
    sourceUrl: 'https://open.er-api.com',
    isCompletelyFree: true,
    hasRateLimit: true,
    limitType: 'quota',
    rateLimitLabel: 'Límite: 1,500 req/mes',
    monthlyLimit: 1500,
  },
  local_cache: {
    id: 'local_cache',
    name: 'Caché Local Coinvert',
    shortName: 'Caché Local',
    tagline: 'Respaldo Sin Conexión',
    description: 'Conjunto de datos estático embebido para contingencias de red o cuotas agotadas.',
    source: 'Datos locales Coinvert',
    sourceUrl: '#',
    isCompletelyFree: true,
    hasRateLimit: false,
    limitType: 'offline',
    rateLimitLabel: 'Sin límite (Offline)',
  },
}

export const PROVIDERS_LIST: ProviderInfo[] = Object.values(PROVIDERS_CONFIG)
