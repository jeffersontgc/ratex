"use client"

import React, { useState, useMemo } from 'react'
import { useConverterStore } from '../store/useConverterStore'
import { DEFAULT_BASE_CURRENCY } from '../utils/constants'
import { POPULAR_PAIRS_LIST, PopularPair, UI_TEXTS } from '../utils/data'
import { formatExchangeRate, getCurrencyMeta, getSingleRate } from '../utils/util'
import FlagIcon from './FlagIcon'
import { useHistoricalRates } from '../hooks/useHistoricalRates'
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
} from 'lucide-react'

export interface PopularPairsProps {
  rates: Record<string, number>
  base?: string
  className?: string
}

const LATAM_CURRENCIES = new Set(['MXN', 'BRL', 'COP', 'ARS', 'CLP', 'PEN', 'UYU'])

const PopularPairs: React.FC<PopularPairsProps> = ({
  rates,
  base = DEFAULT_BASE_CURRENCY,
  className = '',
}) => {
  const [filter, setFilter] = useState<'all' | 'latam' | 'majors'>('all')
  const [historyDays, setHistoryDays] = useState<number>(7)

  const setSourceCurrency = useConverterStore((state) => state.setSourceCurrency)
  const setTargetCurrency = useConverterStore((state) => state.setTargetCurrency)

  // Collect all unique target symbols to query real ECB historical time series
  const querySymbols = useMemo(() => {
    const set = new Set<string>()
    for (const p of POPULAR_PAIRS_LIST) {
      set.add(p.to)
      set.add(p.from)
    }
    return Array.from(set)
  }, [])

  // Fetch real historical quotes from European Central Bank (Frankfurter)
  const { historyData, isLoading } = useHistoricalRates(
    base || 'USD',
    querySymbols,
    historyDays
  )

  const handleSelectPair = (pair: PopularPair): void => {
    setSourceCurrency(pair.from)
    setTargetCurrency(pair.to)
    if (typeof window !== 'undefined') {
      const converterElement = document.getElementById('converter')
      if (converterElement) {
        converterElement.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  const filteredPairs = POPULAR_PAIRS_LIST.filter((pair) => {
    if (filter === 'latam') {
      return LATAM_CURRENCIES.has(pair.from) || LATAM_CURRENCIES.has(pair.to)
    }
    if (filter === 'majors') {
      return !LATAM_CURRENCIES.has(pair.from) && !LATAM_CURRENCIES.has(pair.to)
    }
    return true
  })

  return (
    <section id="popular" className={`w-full ${className}`}>
      {/* Section Header with Category Tabs and Real History Period Selector */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-indigo-400 border border-indigo-500/20">
            <TrendingUp className="h-3 w-3" />
            <span>Mercados y Tendencias Reales</span>
          </div>
          <h3 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {UI_TEXTS.popularPairsTitle}
          </h3>
          <p className="mt-1 text-xs text-[var(--gp-ink-2)] sm:text-sm">
            Cotizaciones oficiales y tendencias históricas reales del Banco Central Europeo ({historyDays} días)
          </p>
        </div>

        {/* Filter and Days Selector */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Tabs */}
          <div className="flex items-center gap-1 rounded-xl border border-[var(--gp-line)] bg-[var(--gp-surface)] p-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                filter === 'all'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-[var(--gp-ink-3)] hover:text-white'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setFilter('majors')}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                filter === 'majors'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-[var(--gp-ink-3)] hover:text-white'
              }`}
            >
              Globales
            </button>
            <button
              type="button"
              onClick={() => setFilter('latam')}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                filter === 'latam'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-[var(--gp-ink-3)] hover:text-white'
              }`}
            >
              Latinoamérica
            </button>
          </div>

          {/* Real History Period Toggle */}
          <div className="flex items-center gap-1 rounded-xl border border-[var(--gp-line)] bg-[#07090e] p-1 text-[11px]">
            <Clock className="h-3 w-3 text-indigo-400 ml-1.5 mr-0.5" />
            {[7, 14, 30].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setHistoryDays(days)}
                className={`cursor-pointer rounded-lg px-2 py-1 font-semibold transition-all ${
                  historyDays === days
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-[var(--gp-ink-3)] hover:text-white'
                }`}
              >
                {days}d
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of Pair Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filteredPairs.map((pair: PopularPair): React.JSX.Element => {
          const rate = getSingleRate(pair.from, pair.to, rates, base)
          const fromMeta = getCurrencyMeta(pair.from)
          const toMeta = getCurrencyMeta(pair.to)

          // Obtain authentic real historical metrics for this currency
          const pairHistory = historyData[pair.to]
          const hasRealHistory = pairHistory?.hasHistoricalData && pairHistory.svgPath

          return (
            <button
              key={pair.id}
              type="button"
              onClick={() => handleSelectPair(pair)}
              className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[22px] border border-[var(--gp-line)] bg-gradient-to-b from-[#0f172a]/70 to-[#07090e]/70 p-5 text-left shadow-lg transition-all duration-300 hover:border-indigo-500/50 hover:bg-[#121c32]/90 hover:shadow-indigo-500/10 hover:-translate-y-1 active:scale-[0.99]"
            >
              {/* Subtle top highlight */}
              <div className="pointer-events-none absolute inset-x-4 top-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent group-hover:via-indigo-400/50" />

              {/* Pair Flags and Names */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex items-center -space-x-1.5">
                    <FlagIcon countryCode={fromMeta.flag} alt={fromMeta.name} size="md" />
                    <FlagIcon countryCode={toMeta.flag} alt={toMeta.name} size="md" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-white group-hover:text-indigo-200">
                      {pair.from}/{pair.to}
                    </div>
                    <div className="text-[10.5px] text-[var(--gp-ink-3)]">
                      {fromMeta.name}
                    </div>
                  </div>
                </div>

                <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--gp-line)] bg-[var(--gp-surface)] text-[var(--gp-ink-3)] transition-all group-hover:border-indigo-500/40 group-hover:bg-indigo-600 group-hover:text-white">
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>

              {/* Middle Section: Live Rate & Real Mathematical Sparkline */}
              <div className="mt-4 flex items-end justify-between">
                <div>
                  <div className="text-[11px] text-[var(--gp-ink-3)]">1 {pair.from} =</div>
                  <div className="font-display mt-0.5 text-2xl font-extrabold tabular-nums text-white">
                    {formatExchangeRate(rate)}{' '}
                    <span className="text-xs font-semibold text-indigo-400">{pair.to}</span>
                  </div>
                </div>

                {/* Real Trendline SVG from European Central Bank Quotes */}
                <div className="flex flex-col items-end gap-1">
                  {isLoading ? (
                    <div className="h-6 w-20 animate-pulse rounded bg-[var(--gp-line)]/50" />
                  ) : hasRealHistory ? (
                    <>
                      <svg width="80" height="24" viewBox="0 0 80 24" className="overflow-visible">
                        <path
                          d={pairHistory.svgPath}
                          fill="none"
                          stroke={pairHistory.isPositive ? '#10b981' : '#f43f5e'}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span
                        className={`flex items-center text-[10px] font-bold ${
                          pairHistory.isPositive ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {pairHistory.isPositive ? (
                          <ArrowUpRight className="h-3 w-3" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3" />
                        )}
                        {pairHistory.changePercent > 0 ? '+' : ''}
                        {pairHistory.changePercent.toFixed(2)}%
                      </span>
                    </>
                  ) : (
                    <span className="rounded-md bg-[var(--gp-surface)] px-2 py-1 text-[10px] font-medium text-[var(--gp-ink-3)]">
                      Tasa spot oficial
                    </span>
                  )}
                </div>
              </div>

              {/* Bottom Quick Action hint */}
              <div className="mt-3.5 flex items-center justify-between border-t border-[var(--gp-line)]/50 pt-2 text-[10.5px] text-[var(--gp-ink-3)] group-hover:text-indigo-300">
                <span>{hasRealHistory ? `Variación ${historyDays}d BCE` : 'Cotización directa'}</span>
                <span className="font-semibold text-indigo-400 group-hover:underline">
                  Convertir →
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default PopularPairs
