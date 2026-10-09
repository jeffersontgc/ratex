import { NextRequest, NextResponse } from 'next/server'
import { getRealHistoricalRates } from '@/src/services/historyRates.service'
import { DEFAULT_BASE_CURRENCY } from '@/src/utils/constants'

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const base = searchParams.get('base') || DEFAULT_BASE_CURRENCY
  const symbolsParam = searchParams.get('symbols') || 'EUR,GBP,MXN,CAD,JPY,BRL'
  const daysParam = parseInt(searchParams.get('days') || '7', 10)

  const symbols = symbolsParam
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)

  const validDays = Math.min(Math.max(daysParam || 7, 3), 30)

  try {
    const historicalData = await getRealHistoricalRates(base, symbols, validDays)

    return NextResponse.json(
      {
        success: true,
        base: base.toUpperCase(),
        days: validDays,
        history: historicalData,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
        },
      }
    )
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Error al consultar historial de tasas',
      },
      { status: 500 }
    )
  }
}
