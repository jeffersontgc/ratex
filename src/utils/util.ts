import {
  CONVERTER_ANCHOR_ID,
  DECIMAL_PLACES_DISPLAY,
  DECIMAL_PLACES_RATE,
  FLAG_ICON_FALLBACK_CODE,
  MAX_AMOUNT_VALUE,
  MIN_AMOUNT_VALUE,
} from './constants'
import { CURRENCY_INFO_LIST, CurrencyInfo } from './data'
import { scrollToElement } from './smoothScroll'

export const getCurrencyMeta = (code: string): CurrencyInfo => {
  const match = CURRENCY_INFO_LIST.find(
    (item: CurrencyInfo): boolean => item.code.toUpperCase() === code.toUpperCase()
  )

  if (match) {
    return match
  }

  return {
    code: code.toUpperCase(),
    name: code.toUpperCase(),
    symbol: code.toUpperCase(),
    flag: FLAG_ICON_FALLBACK_CODE,
    country: 'Internacional',
  }
}

export const getSingleRate = (
  fromCode: string,
  toCode: string,
  rates: Record<string, number>,
  baseCurrency: string
): number => {
  const normalizedFrom = fromCode.toUpperCase()
  const normalizedTo = toCode.toUpperCase()
  const normalizedBase = baseCurrency.toUpperCase()

  if (normalizedFrom === normalizedTo) {
    return 1
  }

  const fromRate = normalizedFrom === normalizedBase ? 1 : rates[normalizedFrom]
  const toRate = normalizedTo === normalizedBase ? 1 : rates[normalizedTo]

  if (typeof fromRate !== 'number' || typeof toRate !== 'number' || fromRate <= 0) {
    return 1
  }

  return toRate / fromRate
}

export const convertCurrency = (
  amount: number,
  fromCode: string,
  toCode: string,
  rates: Record<string, number>,
  baseCurrency: string
): number => {
  if (amount <= 0) {
    return 0
  }

  const unitRate = getSingleRate(fromCode, toCode, rates, baseCurrency)
  return amount * unitRate
}

export const calculateInverseRate = (rate: number): number => {
  if (rate <= 0) {
    return 0
  }
  return 1 / rate
}

export const formatCurrencyAmount = (
  amount: number,
  currencyCode?: string,
  locale: string = 'es-ES'
): string => {
  if (!currencyCode) {
    try {
      return new Intl.NumberFormat(locale, {
        minimumFractionDigits: DECIMAL_PLACES_DISPLAY,
        maximumFractionDigits: DECIMAL_PLACES_DISPLAY,
      }).format(amount)
    } catch {
      return amount.toFixed(DECIMAL_PLACES_DISPLAY)
    }
  }

  const safeCode = currencyCode.toUpperCase()
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: safeCode,
      minimumFractionDigits: DECIMAL_PLACES_DISPLAY,
      maximumFractionDigits: DECIMAL_PLACES_DISPLAY,
    }).format(amount)
  } catch {
    return `${amount.toFixed(DECIMAL_PLACES_DISPLAY)} ${safeCode}`
  }
}

export const formatExchangeRate = (rate: number): string => {
  if (!Number.isFinite(rate)) {
    return '0.0000'
  }
  return rate.toFixed(DECIMAL_PLACES_RATE)
}

export const formatDisplayDate = (dateStr: string, locale: string = 'es-ES'): string => {
  try {
    const parsedDate = new Date(`${dateStr}T12:00:00Z`)
    if (Number.isNaN(parsedDate.getTime())) {
      return dateStr
    }
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(parsedDate)
  } catch {
    return dateStr
  }
}

export const sanitizeAmountInput = (rawInput: string): number => {
  const cleanStr = rawInput.replace(/[^0-9.]/g, '')
  const parsed = Number.parseFloat(cleanStr)

  if (Number.isNaN(parsed) || parsed < MIN_AMOUNT_VALUE) {
    return MIN_AMOUNT_VALUE
  }

  if (parsed > MAX_AMOUNT_VALUE) {
    return MAX_AMOUNT_VALUE
  }

  return parsed
}

/**
 * Desplaza la vista hasta el conversor principal (usado por ticker, pares, gráfico y tabla).
 */
export const scrollToConverter = (): void => {
  if (typeof window === 'undefined') return
  const converter = document.getElementById(CONVERTER_ANCHOR_ID)
  if (converter) scrollToElement(converter)
}

const CURRENCY_SEARCH_LIMIT = 24

/**
 * Busca divisas por código, nombre o país. Sin consulta devuelve las más usadas.
 */
export const searchCurrencies = (query: string, limit: number = CURRENCY_SEARCH_LIMIT): CurrencyInfo[] => {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return CURRENCY_INFO_LIST.slice(0, limit)

  return CURRENCY_INFO_LIST.filter((currency) =>
    [currency.code, currency.name, currency.country].some((field) => field.toLowerCase().includes(normalizedQuery)),
  ).slice(0, limit)
}
