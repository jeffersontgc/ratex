import axios from 'axios'

export interface HistoricalRatePoint {
  date: string
  rate: number
}

export interface PairHistoryData {
  symbol: string
  points: HistoricalRatePoint[]
  initialRate: number
  latestRate: number
  changePercent: number
  isPositive: boolean
  svgPath: string
  hasHistoricalData: boolean
}

// In-memory cache with 15-minute TTL to ensure fast responses and protect against rate limits
interface CacheEntry {
  data: Record<string, PairHistoryData>
  timestamp: number
}

const historyCache = new Map<string, CacheEntry>()
const CACHE_TTL_MS = 15 * 60 * 1000 // 15 minutes

/**
 * Calculates a smooth SVG polyline path mathematically mapped to width and height
 */
export function generateSvgSparkline(
  values: number[],
  width = 80,
  height = 24
): string {
  if (!values || values.length < 2) {
    return ''
  }

  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const paddingY = 3
  const usableHeight = height - paddingY * 2

  const points = values.map((val, index) => {
    const x = Math.round((index / (values.length - 1)) * width * 10) / 10
    // Invert Y so highest value is at the top
    const normalizedY = (val - min) / range
    const y = Math.round((height - paddingY - normalizedY * usableHeight) * 10) / 10
    return `${x},${y}`
  })

  return `M${points.join(' L')}`
}

/**
 * Formats a Date object to YYYY-MM-DD
 */
function formatDate(d: Date): string {
  return d.toISOString().split('T')[0] ?? ''
}

/**
 * Fetches real historical currency rates from the European Central Bank via Frankfurter API
 */
export async function getRealHistoricalRates(
  base = 'USD',
  symbols: string[] = ['EUR', 'GBP', 'MXN', 'CAD', 'JPY', 'BRL'],
  days = 7
): Promise<Record<string, PairHistoryData>> {
  const normalizedBase = base.toUpperCase()
  const normalizedSymbols = symbols.map((s) => s.toUpperCase())
  const cacheKey = `${normalizedBase}:${normalizedSymbols.sort().join(',')}:${days}`

  const now = Date.now()
  const cached = historyCache.get(cacheKey)
  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return cached.data
  }

  // Calculate start and end date (e.g., last 7-14 days)
  const endDateObj = new Date()
  const startDateObj = new Date()
  // Add 3 extra days to compensate for weekends/market closures
  startDateObj.setDate(startDateObj.getDate() - (days + 4))

  const startDate = formatDate(startDateObj)
  const endDate = formatDate(endDateObj)

  const url = `https://api.frankfurter.dev/v1/${startDate}..${endDate}?base=${encodeURIComponent(
    normalizedBase
  )}&symbols=${encodeURIComponent(normalizedSymbols.join(','))}`

  try {
    const response = await axios.get(url, {
      timeout: 8000,
      headers: {
        Accept: 'application/json',
      },
    })

    const rawRates: Record<string, Record<string, number>> = response.data?.rates || {}
    const dates = Object.keys(rawRates).sort()

    const result: Record<string, PairHistoryData> = {}

    for (const symbol of normalizedSymbols) {
      const points: HistoricalRatePoint[] = []

      for (const d of dates) {
        const dayRates = rawRates[d]
        if (dayRates && typeof dayRates[symbol] === 'number') {
          points.push({
            date: d,
            rate: dayRates[symbol]!,
          })
        }
      }

      if (points.length >= 2) {
        const initialPoint = points[0]!
        const latestPoint = points[points.length - 1]!
        const initialRate = initialPoint.rate
        const latestRate = latestPoint.rate
        const changePercent = ((latestRate - initialRate) / initialRate) * 100
        const isPositive = changePercent >= 0
        const values = points.map((p) => p.rate)
        const svgPath = generateSvgSparkline(values, 80, 24)

        result[symbol] = {
          symbol,
          points,
          initialRate,
          latestRate,
          changePercent: Math.round(changePercent * 100) / 100,
          isPositive,
          svgPath,
          hasHistoricalData: true,
        }
      } else {
        result[symbol] = {
          symbol,
          points: [],
          initialRate: 0,
          latestRate: 0,
          changePercent: 0,
          isPositive: true,
          svgPath: '',
          hasHistoricalData: false,
        }
      }
    }

    historyCache.set(cacheKey, { data: result, timestamp: now })
    return result
  } catch (error) {
    console.warn('Error fetching real historical rates from Frankfurter:', error)
    // Return empty results with hasHistoricalData: false - never fabricate data
    const emptyResult: Record<string, PairHistoryData> = {}
    for (const symbol of normalizedSymbols) {
      emptyResult[symbol] = {
        symbol,
        points: [],
        initialRate: 0,
        latestRate: 0,
        changePercent: 0,
        isPositive: true,
        svgPath: '',
        hasHistoricalData: false,
      }
    }
    return emptyResult
  }
}
