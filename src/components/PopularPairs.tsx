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
      {/* ── Section Header ── */}
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/8 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-violet-400 border border-violet-500/20">
            <TrendingUp className="h-3 w-3" />
            <span>Mercados y Tendencias Reales</span>
          </div>
          <h3 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {UI_TEXTS.popularPairsTitle}
          </h3>
          <p className="mt-1.5 text-xs text-[var(--au-ink-2)] sm:text-sm">
            Cotizaciones oficiales y tendencias históricas reales del Banco Central Europeo ({historyDays} días)
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1 sm:pb-0 sm:flex-wrap">
          {/* Category Tabs */}
          <div className="flex items-center gap-1 rounded-2xl border border-[var(--au-border)] bg-[var(--au-surface)] p-1 backdrop-blur-lg">
            {(['all', 'majors', 'latam'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`cursor-pointer rounded-xl px-3 sm:px-3.5 py-2 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 ${
                  filter === f
                    ? 'bg-aurora-gradient text-white shadow-sm shadow-violet-500/20'
                    : 'text-[var(--au-ink-3)] hover:text-white'
                }`}
              >
                {f === 'all' ? 'Todos' : f === 'majors' ? 'Globales' : 'Latinoamérica'}
              </button>
            ))}
          </div>

          {/* History Period */}
          <div className="flex items-center gap-1 rounded-2xl border border-[var(--au-border)] bg-[var(--au-void)]/50 p-1 text-[11px] backdrop-blur-lg shrink-0">
            <Clock className="h-3 w-3 text-cyan-400 ml-2 mr-0.5" />
            {[7, 14, 30].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setHistoryDays(days)}
                className={`cursor-pointer rounded-xl px-2.5 py-1.5 font-semibold transition-all ${
                  historyDays === days
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/25'
                    : 'text-[var(--au-ink-3)] hover:text-white'
                }`}
              >
                {days}d
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Pair Cards Grid ── */}
      <div className="mt-5 sm:mt-7 grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filteredPairs.map((pair: PopularPair, index: number): React.JSX.Element => {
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
              className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[20px] sm:rounded-[24px] border border-[var(--au-border)] bg-[var(--au-card)] p-4 sm:p-5 text-left backdrop-blur-xl shadow-lg transition-all duration-300 hover:border-violet-500/40 hover:shadow-xl hover:shadow-violet-500/8 hover:-translate-y-1.5 active:scale-[0.99] animate-float-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {/* Aurora top highlight */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-violet-500/20 to-transparent group-hover:via-violet-400/60 transition-all duration-300" />

              {/* Pair Flags & Name */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center -space-x-1.5">
                    <FlagIcon countryCode={fromMeta.flag} alt={fromMeta.name} size="md" />
                    <FlagIcon countryCode={toMeta.flag} alt={toMeta.name} size="md" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-white group-hover:text-aurora transition-all duration-200">
                      {pair.from}/{pair.to}
                    </div>
                    <div className="text-[10.5px] text-[var(--au-ink-3)]">
                      {fromMeta.name}
                    </div>
                  </div>
                </div>

                <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--au-border)] bg-[var(--au-surface)] text-[var(--au-ink-3)] transition-all duration-200 group-hover:border-violet-500/40 group-hover:bg-aurora-gradient group-hover:text-white">
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>

              {/* Rate & Sparkline */}
              <div className="mt-4 flex items-end justify-between">
                <div>
                  <div className="text-[11px] text-[var(--au-ink-3)]">1 {pair.from} =</div>
                  <div className="font-display mt-0.5 text-2xl font-extrabold tabular-nums text-white">
                    {formatExchangeRate(rate)}{' '}
                    <span className="text-xs font-semibold text-cyan-400">{pair.to}</span>
                  </div>
                </div>

                {/* Real Trendline SVG from European Central Bank Quotes */}
                <div className="flex flex-col items-end gap-1">
                  {isLoading ? (
                    <div className="h-6 w-20 animate-shimmer rounded-lg" />
                  ) : hasRealHistory ? (
                    <>
                      <svg width="80" height="24" viewBox="0 0 80 24" className="overflow-visible">
                        <defs>
                          <linearGradient id={`grad-${pair.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor={pairHistory.isPositive ? '#10b981' : '#f43f5e'} stopOpacity="0.4" />
                            <stop offset="100%" stopColor={pairHistory.isPositive ? '#10b981' : '#f43f5e'} />
                          </linearGradient>
                        </defs>
                        <path
                          d={pairHistory.svgPath}
                          fill="none"
                          stroke={`url(#grad-${pair.id})`}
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
                    <span className="rounded-lg bg-violet-500/10 px-2 py-1 text-[10px] font-medium text-violet-400">
                      Tasa spot oficial
                    </span>
                  )}
                </div>
              </div>

              {/* Bottom action hint */}
              <div className="mt-4 flex items-center justify-between border-t border-[var(--au-border)] pt-2.5 text-[10.5px] text-[var(--au-ink-3)] group-hover:text-violet-300 transition-colors">
                <span>{hasRealHistory ? `Variación ${historyDays}d BCE` : 'Cotización directa'}</span>
                <span className="font-semibold text-violet-400 group-hover:text-cyan-300 transition-colors">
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
