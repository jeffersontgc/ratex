"use client"

import React, { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useConverterStore } from '../store/useConverterStore'
import { useHistoricalRates } from '../hooks/useHistoricalRates'
import { DEFAULT_BASE_CURRENCY } from '../utils/constants'
import {
  HISTORY_RANGE_OPTIONS,
  LATAM_CURRENCY_CODES,
  PAIR_FILTER_OPTIONS,
  POPULAR_PAIRS_LIST,
  POPULAR_PAIRS_SYMBOLS,
  UI_TEXTS,
  type PairFilter,
  type PopularPair,
} from '../utils/data'
import { formatExchangeRate, getCurrencyMeta, getSingleRate, scrollToConverter } from '../utils/util'
import FlagIcon from './FlagIcon'
import SectionHeading from './SectionHeading'
import SegmentedControl from './SegmentedControl'
import TrendBadge from './TrendBadge'

export interface PopularPairsProps {
  rates: Record<string, number>
  base?: string
  className?: string
}

const DEFAULT_HISTORY_DAYS = 7

const isLatamPair = (pair: PopularPair): boolean =>
  LATAM_CURRENCY_CODES.has(pair.from) || LATAM_CURRENCY_CODES.has(pair.to)

const filterPairs = (filter: PairFilter): readonly PopularPair[] => {
  if (filter === 'latam') return POPULAR_PAIRS_LIST.filter(isLatamPair)
  if (filter === 'majors') return POPULAR_PAIRS_LIST.filter((pair) => !isLatamPair(pair))
  return POPULAR_PAIRS_LIST
}

const PopularPairs = ({
  rates,
  base = DEFAULT_BASE_CURRENCY,
  className = '',
}: PopularPairsProps): React.JSX.Element => {
  const [filter, setFilter] = useState<PairFilter>('all')
  const [historyDays, setHistoryDays] = useState<number>(DEFAULT_HISTORY_DAYS)

  const setSourceCurrency = useConverterStore((state) => state.setSourceCurrency)
  const setTargetCurrency = useConverterStore((state) => state.setTargetCurrency)
  const { historyData, isLoading } = useHistoricalRates(base, POPULAR_PAIRS_SYMBOLS, historyDays)

  const filteredPairs = filterPairs(filter)

  const handleSelectPair = (pair: PopularPair): void => {
    setSourceCurrency(pair.from)
    setTargetCurrency(pair.to)
    scrollToConverter()
  }

  return (
    <section id="popular" aria-labelledby="popular-title" className={`scroll-mt-24 ${className}`}>
      <SectionHeading
        id="popular-title"
        index="01"
        eyebrow="Mercados"
        title={UI_TEXTS.popularPairsTitle}
        description={`Tasa spot y variación real del BCE en los últimos ${historyDays} días. Toca un par para convertirlo.`}
      >
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
          <SegmentedControl label="Filtrar pares" options={PAIR_FILTER_OPTIONS} value={filter} onChange={setFilter} />
          <SegmentedControl label="Periodo" options={HISTORY_RANGE_OPTIONS} value={historyDays} onChange={setHistoryDays} />
        </div>
      </SectionHeading>

      {/* Móvil: bloques en 2 columnas · Escritorio: tarjetas completas en 4 columnas */}
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {filteredPairs.map((pair) => {
          const rate = getSingleRate(pair.from, pair.to, rates, base)
          const fromMeta = getCurrencyMeta(pair.from)
          const toMeta = getCurrencyMeta(pair.to)
          const pairHistory = historyData[pair.to]
          const trendHistory = pairHistory?.hasHistoricalData && pairHistory.svgPath ? pairHistory : null

          return (
            <li key={pair.id}>
              <button
                type="button"
                onClick={() => handleSelectPair(pair)}
                aria-label={`Convertir ${pair.from} a ${pair.to}`}
                className="tile group flex h-full w-full cursor-pointer flex-col p-4 text-left sm:p-5 transition-[box-shadow,border-color] duration-200 hover:border-ink hover:shadow-lift"
              >
                <div className="flex items-start justify-between">
                  <div className="flex -space-x-2">
                    <FlagIcon countryCode={fromMeta.flag} alt={fromMeta.name} size="md" className="!h-7 !w-7 rounded-full ring-2 ring-surface sm:!h-8 sm:!w-8" />
                    <FlagIcon countryCode={toMeta.flag} alt={toMeta.name} size="md" className="!h-7 !w-7 rounded-full ring-2 ring-surface sm:!h-8 sm:!w-8" />
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sunken sm:h-9 sm:w-9 text-ink transition-colors duration-200 group-hover:bg-lime">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <p className="font-display mt-4 text-base font-semibold text-ink sm:mt-5 sm:text-lg">
                  {pair.from}
                  <span className="text-ink-3"> / </span>
                  {pair.to}
                </p>
                <p className="font-display mt-1 truncate text-2xl font-semibold tabular-nums text-ink sm:text-3xl">
                  {formatExchangeRate(rate)}
                </p>

                <div className="mt-3 flex min-h-8 flex-col items-start gap-2 sm:mt-4 sm:h-8 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  {isLoading && <span className="animate-shimmer h-6 w-full rounded-md" aria-hidden="true" />}
                  {!isLoading && trendHistory && (
                    <>
                      <svg viewBox="0 0 80 24" preserveAspectRatio="none" className="h-7 w-full overflow-visible sm:w-24" aria-hidden="true">
                        <path
                          d={trendHistory.svgPath}
                          fill="none"
                          stroke={trendHistory.isPositive ? 'var(--rx-up)' : 'var(--rx-down)'}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                      <TrendBadge changePercent={trendHistory.changePercent} isPositive={trendHistory.isPositive} />
                    </>
                  )}
                  {!isLoading && !trendHistory && <span className="text-xs text-ink-3">Tasa spot oficial</span>}
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default PopularPairs
