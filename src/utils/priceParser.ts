/**
 * Extracción de precios a partir del texto OCR de etiquetas y cartas.
 * Funciones puras: sin estado ni dependencias de React.
 */

export interface ParsedPrice {
  rawText: string
  amount: number
  currencyCode: string
  confidence: number
}

const MIN_PRICE = 0.1
const MAX_PRICE = 999999
const BASE_CONFIDENCE = 50
const CURRENCY_CONFIDENCE_BONUS = 35
const CONTEXT_CONFIDENCE_BONUS = 20
const DECIMAL_CONFIDENCE_BONUS = 15
const MAX_INTEGER_DIGITS = 6

const CURRENCY_TOKEN_REGEX = /([$€£¥₹]|AED|USD|EUR|MXN|COP|BRL|CAD|PEN|DHS|DH)/i
const CURRENCY_TOKEN_GLOBAL_REGEX = /[$€£¥₹]|AED|USD|EUR|MXN|COP|BRL|CAD|PEN|DHS|DH|[0-9.,]/gi
const DOLLAR_CURRENCIES = new Set(['USD', 'MXN', 'CAD', 'COP'])
const UNIT_WORD_REGEX =
  /^(?:g|gr|kg|kgr|mg|ml|cl|dl|l|lt|ltr|oz|lb|lbs|cm|mm|m|km|in|pcs|pza|pz|u|unid|pack|x|%|cal|kcal|kj|w|v|hz|mah|gb|mb|tb|dpi|fps|°c|°f)$/i
const ATTACHED_UNIT_REGEX = /[0-9](?:g|gr|kg|kgr|mg|ml|cl|l|lt|oz|lb|lbs|cm|mm|m|pcs|pz|pza|%|kcal|w|v|mah|gb)\b/i
const PRICE_CONTEXT_REGEX = /(?:precio|price|total|oferta|sale|promo|antes|ahora|cost|valor)/i
const IGNORED_LINE_MARKERS = ['sku', 'ref', 'lote', 'serial', 'barcode', 'http', 'www.']

const isNonPriceToken = (token: string, followingWord: string): boolean =>
  /^\d{6,}$/.test(token) || // código de barras
  /\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/.test(token) || // fecha
  /^\d{1,2}:\d{2}$/.test(token) || // hora
  /^(19\d\d|20\d\d)$/.test(token) || // año suelto
  /^\d+-\d+$/.test(token) || // teléfono o código con guion
  UNIT_WORD_REGEX.test(followingWord) ||
  ATTACHED_UNIT_REGEX.test(token)

const resolveCurrencySymbol = (symbol: string, fallbackCurrency: string): string => {
  const upper = symbol.toUpperCase()
  if (upper.includes('$')) return DOLLAR_CURRENCIES.has(fallbackCurrency) ? fallbackCurrency : 'USD'
  if (upper.includes('€')) return 'EUR'
  if (upper.includes('£')) return 'GBP'
  if (upper.includes('¥')) return 'JPY'
  if (upper.includes('AED') || upper.includes('DH')) return 'AED'
  return upper
}

/**
 * Distingue enteros (150), decimales (1.20 / 1,20) y miles (1.500 / 1,500).
 * Devuelve el importe y si el formato era decimal (más probable en un precio).
 */
const parseNumericToken = (digits: string): { amount: number; isDecimal: boolean } | null => {
  const hasComma = digits.includes(',')
  const hasDot = digits.includes('.')

  if (hasComma && hasDot) {
    const isDotDecimal = digits.lastIndexOf('.') > digits.lastIndexOf(',')
    const normalized = isDotDecimal ? digits.replace(/,/g, '') : digits.replace(/\./g, '').replace(',', '.')
    return { amount: parseFloat(normalized), isDecimal: true }
  }

  const separator = hasDot ? '.' : hasComma ? ',' : null
  if (!separator) {
    if (digits.length >= MAX_INTEGER_DIGITS) return null
    return { amount: parseInt(digits, 10), isDecimal: false }
  }

  const parts = digits.split(separator)
  if (parts.length !== 2) return { amount: parseFloat(digits.split(separator).join('')), isDecimal: false }

  const [whole = '', decimals = ''] = parts
  if (decimals.length === 1 || decimals.length === 2) {
    return { amount: parseFloat(`${whole}.${decimals}`), isDecimal: true }
  }
  if (decimals.length === 3 && whole.length <= 3) {
    return { amount: parseFloat(whole + decimals), isDecimal: false }
  }
  return { amount: parseFloat(`${whole}.${decimals}`), isDecimal: false }
}

const parsePriceToken = (
  token: string,
  precedingWord: string,
  followingWord: string,
  fallbackCurrency: string,
): ParsedPrice | null => {
  const trimmed = token.trim()
  if (isNonPriceToken(trimmed, followingWord)) return null

  let confidence = BASE_CONFIDENCE
  const currencySymbol =
    trimmed.match(CURRENCY_TOKEN_REGEX)?.[1] ?? `${precedingWord} ${followingWord}`.match(CURRENCY_TOKEN_REGEX)?.[1]
  if (currencySymbol) confidence += CURRENCY_CONFIDENCE_BONUS
  if (PRICE_CONTEXT_REGEX.test(precedingWord)) confidence += CONTEXT_CONFIDENCE_BONUS

  const digits = trimmed.replace(/[^0-9.,]/g, '').replace(/^[.,]+|[.,]+$/g, '')
  if (!digits) return null

  const parsed = parseNumericToken(digits)
  if (!parsed || !Number.isFinite(parsed.amount) || parsed.amount < MIN_PRICE || parsed.amount > MAX_PRICE) {
    return null
  }
  if (parsed.isDecimal) confidence += DECIMAL_CONFIDENCE_BONUS

  return {
    rawText: trimmed,
    amount: parsed.amount,
    currencyCode: currencySymbol ? resolveCurrencySymbol(currencySymbol, fallbackCurrency) : fallbackCurrency,
    confidence,
  }
}

const isIgnoredLine = (line: string): boolean => {
  const lowerLine = line.toLowerCase()
  return IGNORED_LINE_MARKERS.some((marker) => lowerLine.includes(marker))
}

// Una palabra con letras solo es candidata si esas letras son un código de moneda
const hasOnlyCurrencyLetters = (word: string): boolean =>
  word.replace(CURRENCY_TOKEN_GLOBAL_REGEX, '').length === 0

/**
 * Devuelve los precios detectados en el texto, sin duplicados y ordenados por confianza.
 */
export const extractPricesFromText = (text: string, fallbackCurrency: string): ParsedPrice[] => {
  const seenAmounts = new Set<number>()
  const candidates: ParsedPrice[] = []

  for (const line of text.split('\n')) {
    if (isIgnoredLine(line)) continue

    const words = line.trim().split(/\s+/).filter(Boolean)
    words.forEach((word, index) => {
      if (!/\d/.test(word) || !hasOnlyCurrencyLetters(word)) return

      const parsed = parsePriceToken(word, words[index - 1] ?? '', words[index + 1] ?? '', fallbackCurrency)
      if (!parsed || seenAmounts.has(parsed.amount)) return

      seenAmounts.add(parsed.amount)
      candidates.push(parsed)
    })
  }

  return candidates.sort((first, second) => second.confidence - first.confidence)
}
