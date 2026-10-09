import { unstable_cache } from 'next/cache'
import { apiClient } from './api.service'
import {
  CACHE_REVALIDATE_SECONDS,
  CACHE_TAG_RATES,
  DEFAULT_BASE_CURRENCY,
  ENDPOINT_RATES,
  FALLBACK_RATES_DATE,
} from '../utils/constants'
import { FALLBACK_RATES } from '../utils/data'
import {
  FrankfurterRatesResponseSchema,
  NormalizedRates,
} from '../schemas/rates.schema'

const fetchRatesFromApi = async (baseCurrency: string): Promise<NormalizedRates> => {
  try {
    const response = await apiClient.get<unknown>(ENDPOINT_RATES, {
      params: {
        base: baseCurrency.toUpperCase(),
      },
    })

    const validationResult = FrankfurterRatesResponseSchema.safeParse(response.data)

    if (!validationResult.success) {
      return {
        base: baseCurrency.toUpperCase(),
        date: FALLBACK_RATES_DATE,
        rates: FALLBACK_RATES,
      }
    }

    const ratesDictionary: Record<string, number> = {
      [baseCurrency.toUpperCase()]: 1.0,
    }

    let detectedDate = FALLBACK_RATES_DATE

    for (const item of validationResult.data) {
      ratesDictionary[item.quote] = item.rate
      detectedDate = item.date
    }

    return {
      base: baseCurrency.toUpperCase(),
      date: detectedDate,
      rates: ratesDictionary,
    }
  } catch {
    return {
      base: baseCurrency.toUpperCase(),
      date: FALLBACK_RATES_DATE,
      rates: FALLBACK_RATES,
    }
  }
}

const getCachedRates = unstable_cache(
  async (base: string): Promise<NormalizedRates> => {
    return fetchRatesFromApi(base)
  },
  [CACHE_TAG_RATES],
  {
    revalidate: CACHE_REVALIDATE_SECONDS,
    tags: [CACHE_TAG_RATES],
  }
)

export const getRates = async (
  baseCurrency: string = DEFAULT_BASE_CURRENCY
): Promise<NormalizedRates> => {
  return getCachedRates(baseCurrency)
}
