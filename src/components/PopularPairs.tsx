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

      <ul className="no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {filteredPairs.map((pair) => {
          const rate = getSingleRate(pair.from, pair.to, rates, base)
          const fromMeta = getCurrencyMeta(pair.from)
          const toMeta = getCurrencyMeta(pair.to)
          const pairHistory = historyData[pair.to]
          const trendHistory = pairHistory?.hasHistoricalData && pairHistory.svgPath ? pairHistory : null

          return (
            <li key={pair.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <button
                type="button"
                onClick={() => handleSelectPair(pair)}
                aria-label={`Convertir ${pair.from} a ${pair.to}`}
                className="tile group flex h-full w-full cursor-pointer flex-col p-5 text-left transition-[box-shadow,border-color] duration-200 hover:border-ink hover:shadow-lift"
              >
                <div className="flex items-start justify-between">
                  <div className="flex -space-x-2">
                    <FlagIcon countryCode={fromMeta.flag} alt={fromMeta.name} size="md" className="!h-8 !w-8 rounded-full ring-2 ring-surface" />
                    <FlagIcon countryCode={toMeta.flag} alt={toMeta.name} size="md" className="!h-8 !w-8 rounded-full ring-2 ring-surface" />
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sunken text-ink transition-colors duration-200 group-hover:bg-lime">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <p className="font-display mt-5 text-lg font-semibold text-ink">
                  {pair.from}
                  <span className="text-ink-3"> / </span>
                  {pair.to}
                </p>
                <p className="font-display mt-1 text-3xl font-semibold tabular-nums text-ink">
                  {formatExchangeRate(rate)}
                </p>

                <div className="mt-4 flex h-8 items-center justify-between gap-3">
                  {isLoading && <span className="animate-shimmer h-6 w-full rounded-md" aria-hidden="true" />}
                  {!isLoading && trendHistory && (
                    <>
                      <svg width="96" height="28" viewBox="0 0 80 24" className="overflow-visible" aria-hidden="true">
                        <path
                          d={trendHistory.svgPath}
                          fill="none"
                          stroke={trendHistory.isPositive ? 'var(--rx-up)' : 'var(--rx-down)'}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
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
