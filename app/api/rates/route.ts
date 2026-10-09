import { NextRequest, NextResponse } from 'next/server'
import { fetchRatesByProvider } from '@/src/services/providerRates.service'
import { ProviderId, PROVIDERS_CONFIG } from '@/src/types/provider.types'
import { DEFAULT_BASE_CURRENCY } from '@/src/utils/constants'

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const providerParam = (searchParams.get('provider') || 'frankfurter') as ProviderId
  const baseParam = searchParams.get('base') || DEFAULT_BASE_CURRENCY

  const validProviderId: ProviderId = PROVIDERS_CONFIG[providerParam]
    ? providerParam
    : 'frankfurter'

  try {
    const result = await fetchRatesByProvider(validProviderId, baseParam)

    return NextResponse.json(
      {
        success: !result.error,
        providerId: result.providerId,
        isLimitReached: result.isLimitReached,
        error: result.error,
        base: result.data.base,
        date: result.data.date,
        rates: result.data.rates,
      },
      {
        status: result.isLimitReached ? 429 : 200,
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      }
    )
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        providerId: validProviderId,
        isLimitReached: false,
        error: error instanceof Error ? error.message : 'Error interno al consultar tasas',
      },
      { status: 500 }
    )
  }
}
