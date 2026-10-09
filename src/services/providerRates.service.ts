import { FALLBACK_RATES } from '../utils/data'
import { FALLBACK_RATES_DATE } from '../utils/constants'
import { NormalizedRates } from '../schemas/rates.schema'
import { ProviderId } from '../types/provider.types'

export interface ProviderFetchResult {
  data: NormalizedRates
  providerId: ProviderId
  isLimitReached: boolean
  error?: string
}

const FETCH_TIMEOUT_MS = 8000

const createTimeoutSignal = (ms: number): AbortSignal => {
  return AbortSignal.timeout(ms)
}

/**
 * Fetch rates from Frankfurter API (ECB official data, completely free, no API key)
 */
export const fetchFrankfurterRates = async (
  baseCurrency: string = 'USD'
): Promise<ProviderFetchResult> => {
  const base = baseCurrency.toUpperCase()
  try {
    const res = await fetch(`https://api.frankfurter.dev/v2/rates?base=${base}`, {
      signal: createTimeoutSignal(FETCH_TIMEOUT_MS),
      headers: { Accept: 'application/json' },
    })

    if (!res.ok) {
      if (res.status === 429) {
        return {
          data: { base, date: FALLBACK_RATES_DATE, rates: FALLBACK_RATES },
          providerId: 'frankfurter',
          isLimitReached: true,
          error: 'Límite de peticiones alcanzado en Frankfurter',
        }
      }
      throw new Error(`Frankfurter error status ${res.status}`)
    }

    const data = (await res.json()) as Array<{
      quote: string
      rate: number
      date: string
    }>

    const ratesDictionary: Record<string, number> = {
      [base]: 1.0,
    }

    let detectedDate = FALLBACK_RATES_DATE

    for (const item of data) {
      ratesDictionary[item.quote] = item.rate
      detectedDate = item.date
    }

    return {
      data: {
        base,
        date: detectedDate,
        rates: ratesDictionary,
      },
      providerId: 'frankfurter',
      isLimitReached: false,
    }
  } catch (error) {
    // Secondary fallback URL for Frankfurter
    try {
      const resAlt = await fetch(`https://api.frankfurter.app/latest?from=${base}`, {
        signal: createTimeoutSignal(FETCH_TIMEOUT_MS),
        headers: { Accept: 'application/json' },
      })

      if (resAlt.ok) {
        const altData = (await resAlt.json()) as {
          date: string
          rates: Record<string, number>
        }
        return {
          data: {
            base,
            date: altData.date,
            rates: { [base]: 1.0, ...altData.rates },
          },
          providerId: 'frankfurter',
          isLimitReached: false,
        }
      }
    } catch {
      // Continue to local fallback
    }

    return {
      data: { base, date: FALLBACK_RATES_DATE, rates: FALLBACK_RATES },
      providerId: 'frankfurter',
      isLimitReached: false,
      error: error instanceof Error ? error.message : 'Error al conectar con Frankfurter',
    }
  }
}

/**
 * Fetch rates from Fawaz Ahmed Currency-API (Served over jsDelivr CDN, 100% free, unlimited)
 */
export const fetchCurrencyApiRates = async (
  baseCurrency: string = 'USD'
): Promise<ProviderFetchResult> => {
  const base = baseCurrency.toUpperCase()
  const baseLower = baseCurrency.toLowerCase()

  try {
    const res = await fetch(
      `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${baseLower}.json`,
      {
        signal: createTimeoutSignal(FETCH_TIMEOUT_MS),
        headers: { Accept: 'application/json' },
      }
    )

    if (!res.ok) {
      if (res.status === 429) {
        return {
          data: { base, date: FALLBACK_RATES_DATE, rates: FALLBACK_RATES },
          providerId: 'currency_api',
          isLimitReached: true,
          error: 'Límite de peticiones alcanzado en CDN Currency-API',
        }
      }
      throw new Error(`Currency-API status ${res.status}`)
    }

    const json = (await res.json()) as {
      date: string
      [key: string]: unknown
    }

    const rawRates = (json[baseLower] as Record<string, number>) || {}
    const ratesDictionary: Record<string, number> = {
      [base]: 1.0,
    }

    for (const [key, value] of Object.entries(rawRates)) {
      if (typeof value === 'number') {
        ratesDictionary[key.toUpperCase()] = value
      }
    }

    return {
      data: {
        base,
        date: json.date || FALLBACK_RATES_DATE,
        rates: ratesDictionary,
      },
      providerId: 'currency_api',
      isLimitReached: false,
    }
  } catch (error) {
    return {
      data: { base, date: FALLBACK_RATES_DATE, rates: FALLBACK_RATES },
      providerId: 'currency_api',
      isLimitReached: false,
      error: error instanceof Error ? error.message : 'Error al conectar con Currency-API',
    }
  }
}

/**
 * Fetch rates from ExchangeRate-API (Free tier open endpoint with monthly rate limit quota)
 */
export const fetchExchangeRateApiRates = async (
  baseCurrency: string = 'USD'
): Promise<ProviderFetchResult> => {
  const base = baseCurrency.toUpperCase()

  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${base}`, {
      signal: createTimeoutSignal(FETCH_TIMEOUT_MS),
      headers: { Accept: 'application/json' },
    })

    if (!res.ok) {
      // 429 or quota exceeded HTTP status
      if (res.status === 429) {
        return {
          data: { base, date: FALLBACK_RATES_DATE, rates: FALLBACK_RATES },
          providerId: 'exchangerate_api',
          isLimitReached: true,
          error: 'Límite mensual de cuota gratuita alcanzado (1,500 peticiones)',
        }
      }
      throw new Error(`ExchangeRate-API status ${res.status}`)
    }

    const json = (await res.json()) as {
      result: string
      rates?: Record<string, number>
      time_last_update_utc?: string
      'error-type'?: string
    }

    if (json.result !== 'success' || !json.rates) {
      const isQuotaError = json['error-type'] === 'quota-reached'
      return {
        data: { base, date: FALLBACK_RATES_DATE, rates: FALLBACK_RATES },
        providerId: 'exchangerate_api',
        isLimitReached: isQuotaError,
        error: isQuotaError
          ? 'Límite de peticiones alcanzado en ExchangeRate-API'
          : `Error en ExchangeRate-API: ${json['error-type'] || 'desconocido'}`,
      }
    }

    let detectedDate = FALLBACK_RATES_DATE
    if (json.time_last_update_utc) {
      try {
        const parsed = new Date(json.time_last_update_utc)
        const [datePart] = parsed.toISOString().split('T')
        if (datePart) {
          detectedDate = datePart
        }
      } catch {
        detectedDate = FALLBACK_RATES_DATE
      }
    }

    const ratesDictionary: Record<string, number> = {
      [base]: 1.0,
      ...json.rates,
    }

    return {
      data: {
        base,
        date: detectedDate,
        rates: ratesDictionary,
      },
      providerId: 'exchangerate_api',
      isLimitReached: false,
    }
  } catch (error) {
    return {
      data: { base, date: FALLBACK_RATES_DATE, rates: FALLBACK_RATES },
      providerId: 'exchangerate_api',
      isLimitReached: false,
      error: error instanceof Error ? error.message : 'Error al conectar con ExchangeRate-API',
    }
  }
}

/**
 * Fallback to local offline cache
 */
export const fetchLocalCacheRates = (
  baseCurrency: string = 'USD'
): ProviderFetchResult => {
  const base = baseCurrency.toUpperCase()
  return {
    data: {
      base,
      date: FALLBACK_RATES_DATE,
      rates: FALLBACK_RATES,
    },
    providerId: 'local_cache',
    isLimitReached: false,
  }
}

/**
 * Universal dispatcher to fetch rates by provider ID
 */
export const fetchRatesByProvider = async (
  providerId: ProviderId,
  baseCurrency: string = 'USD'
): Promise<ProviderFetchResult> => {
  switch (providerId) {
    case 'frankfurter':
      return fetchFrankfurterRates(baseCurrency)
    case 'currency_api':
      return fetchCurrencyApiRates(baseCurrency)
    case 'exchangerate_api':
      return fetchExchangeRateApiRates(baseCurrency)
    case 'local_cache':
      return fetchLocalCacheRates(baseCurrency)
    default:
      return fetchFrankfurterRates(baseCurrency)
  }
}
