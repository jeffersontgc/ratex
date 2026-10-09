"use client"

import React, { useMemo } from 'react'
import { Sparkles, ShieldCheck, Zap, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { useConverterStore } from '../store/useConverterStore'
import { formatExchangeRate, getSingleRate, getCurrencyMeta } from '../utils/util'
import FlagIcon from './FlagIcon'
import { useHistoricalRates } from '../hooks/useHistoricalRates'

export interface HeroSectionProps {
  rates?: Record<string, number>
  base?: string
  className?: string
}

const TICKER_PAIRS = [
  { from: 'USD', to: 'EUR' },
  { from: 'EUR', to: 'USD' },
  { from: 'USD', to: 'MXN' },
  { from: 'USD', to: 'COP' },
  { from: 'USD', to: 'BRL' },
  { from: 'GBP', to: 'USD' },
  { from: 'USD', to: 'JPY' },
  { from: 'USD', to: 'CAD' },
  { from: 'USD', to: 'CLP' },
  { from: 'USD', to: 'PEN' },
]

const HeroSection: React.FC<HeroSectionProps> = ({
  rates = {},
  base = 'USD',
  className = '',
}) => {
  const setSourceCurrency = useConverterStore((state) => state.setSourceCurrency)
  const setTargetCurrency = useConverterStore((state) => state.setTargetCurrency)

  // Collect symbols for genuine historical query
  const tickerSymbols = useMemo(() => ['EUR', 'GBP', 'MXN', 'BRL', 'JPY', 'CAD'], [])
  const { historyData } = useHistoricalRates(base || 'USD', tickerSymbols, 7)

  const handlePairClick = (from: string, to: string) => {
    setSourceCurrency(from)
    setTargetCurrency(to)
    if (typeof window !== 'undefined') {
      const el = document.getElementById('converter')
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section className={`relative pt-3 pb-8 text-center ${className}`}>
      {/* Background ambient radial glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 h-[320px] w-[600px] rounded-full bg-gradient-to-tr from-indigo-500/10 via-purple-500/10 to-transparent blur-3xl" />

      {/* Eyebrow Badge */}
      <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300 shadow-inner">
        <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
        <span>Tasas de cambio oficiales en tiempo real</span>
        <span className="h-1 w-1 rounded-full bg-indigo-400"></span>
        <span className="text-[11px] text-indigo-400/80">0% márgenes bancarios</span>
      </div>

      {/* Main H1 Headline */}
      <h1 className="font-display mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl text-balance">
        El conversor de divisas más{' '}
        <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-300 bg-clip-text text-transparent">
          rápido y confiable
        </span>
      </h1>

      {/* Subtitle */}
      <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[var(--gp-ink-2)] sm:text-base">
        Cotizaciones oficiales respaldadas por bancos centrales y redes financieras globales.
        Convierte al instante con total precisión y transparencia.
      </p>

      {/* Trust & Guarantee Micro Pills */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--gp-ink-3)]">
        <div className="flex items-center gap-1.5 rounded-lg border border-[var(--gp-line)]/50 bg-[var(--gp-surface)]/50 px-3 py-1">
          <Zap className="h-3.5 w-3.5 text-amber-400" />
          <span>Cálculo instantáneo</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-[var(--gp-line)]/50 bg-[var(--gp-surface)]/50 px-3 py-1">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span>Datos monetarios verificados</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-[var(--gp-line)]/50 bg-[var(--gp-surface)]/50 px-3 py-1">
          <span className="h-2 w-2 rounded-full bg-indigo-400"></span>
          <span>160+ Países cubiertos</span>
        </div>
      </div>

      {/* Live Market Ticker Strip */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-[var(--gp-line)] bg-[var(--gp-surface)]/40 p-1.5 backdrop-blur-md">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-2 sm:justify-center">
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[var(--gp-ink-3)] pl-1 pr-2 border-r border-[var(--gp-line)]">
            En vivo
          </span>
          {TICKER_PAIRS.map((item) => {
            const currentRate = Object.keys(rates).length > 0
              ? getSingleRate(item.from, item.to, rates, base)
              : null
            const fromMeta = getCurrencyMeta(item.from)
            const toMeta = getCurrencyMeta(item.to)

            // Real delta from ECB history
            const history = historyData[item.to]
            const hasRealDelta = history && history.hasHistoricalData

            return (
              <button
                key={`${item.from}-${item.to}`}
                type="button"
                onClick={() => handlePairClick(item.from, item.to)}
                title={`Convertir ${item.from} a ${item.to}`}
                className="group flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-transparent bg-[var(--gp-canvas)]/60 px-3 py-1.5 text-xs transition-all hover:border-indigo-500/40 hover:bg-[var(--gp-elevated)]"
              >
                <div className="flex items-center -space-x-1">
                  <FlagIcon countryCode={fromMeta.flag} alt={fromMeta.name} size="sm" />
                  <FlagIcon countryCode={toMeta.flag} alt={toMeta.name} size="sm" />
                </div>
                <span className="font-semibold text-white">
                  {item.from}/{item.to}
                </span>
                {currentRate !== null && (
                  <span className="font-display tabular-nums text-[var(--gp-ink-2)]">
                    {formatExchangeRate(currentRate)}
                  </span>
                )}
                {hasRealDelta ? (
                  <span
                    className={`flex items-center text-[10px] font-semibold ${
                      history.isPositive ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {history.isPositive ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {history.changePercent > 0 ? '+' : ''}
                    {history.changePercent.toFixed(2)}%
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-[var(--gp-ink-3)]">
                    Spot
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default HeroSection
