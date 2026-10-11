"use client"

import React, { useMemo } from 'react'
import { Sparkles, ShieldCheck, Zap, ArrowUpRight, ArrowDownRight, Globe } from 'lucide-react'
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
    <section className={`relative pt-6 pb-10 text-center overflow-hidden ${className}`}>
      {/* ── Aurora ambient orbs ── */}
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/3 h-[500px] w-[800px]">
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-violet-600/15 via-cyan-500/10 to-emerald-500/8 blur-[100px] animate-breath" />
        <div className="absolute right-0 top-1/4 h-48 w-48 rounded-full bg-fuchsia-500/10 blur-[80px] animate-pulse-glow" />
      </div>

      {/* ── Eyebrow Badge ── */}
      <div className="animate-float-up relative inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/8 px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-semibold text-violet-300 shadow-lg shadow-violet-500/5 max-w-[92vw]">
        <Sparkles className="h-3.5 w-3.5 text-violet-400 animate-breath shrink-0" />
        <span className="truncate">Tasas de cambio oficiales en tiempo real</span>
        <span className="hidden sm:inline-block h-1 w-1 rounded-full bg-violet-400"></span>
        <span className="hidden sm:inline text-[11px] text-cyan-400/90">0% márgenes bancarios</span>
      </div>

      {/* ── Main Headline ── */}
      <h1 className="font-display mt-5 sm:mt-7 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-7xl text-balance animate-float-up stagger-1">
        El conversor de divisas{' '}
        <br className="hidden sm:block" />
        <span className="text-aurora">
          más preciso del mundo
        </span>
      </h1>

      {/* ── Subtitle ── */}
      <p className="mx-auto mt-4 sm:mt-5 max-w-2xl px-2 text-xs sm:text-base lg:text-lg leading-relaxed text-[var(--au-ink-2)] animate-float-up stagger-2">
        Cotizaciones oficiales respaldadas por bancos centrales y redes financieras globales.
        Convierte al instante con total transparencia.
      </p>

      {/* ── Trust Pills ── */}
      <div className="mt-5 sm:mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-3 animate-float-up stagger-3">
        {[
          { icon: <Zap className="h-3.5 w-3.5 text-amber-400" />, text: 'Cálculo instantáneo' },
          { icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />, text: 'Datos verificados' },
          { icon: <Globe className="h-3.5 w-3.5 text-cyan-400" />, text: '160+ Países' },
        ].map((pill, i) => (
          <div
            key={i}
            className="flex items-center gap-1.5 sm:gap-2 rounded-xl border border-[var(--au-border)] bg-[var(--au-surface)] px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium text-[var(--au-ink-2)] backdrop-blur-lg transition-all hover:border-violet-500/30 hover:text-white"
          >
            {pill.icon}
            <span>{pill.text}</span>
          </div>
        ))}
      </div>

      {/* ── Live Market Ticker ── */}
      <div className="mt-10 relative overflow-hidden rounded-2xl border border-[var(--au-border)] bg-[var(--au-surface)] p-2 backdrop-blur-2xl animate-float-up stagger-4">
        {/* Left and right gradient fade masks for smooth entry/exit */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-10 bg-gradient-to-r from-[#0a1228] to-transparent sm:w-16" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-10 bg-gradient-to-l from-[#0a1228] to-transparent sm:w-16" />

        <div className="flex items-center overflow-hidden">
          {/* Live badge pinned on left */}
          <div className="z-20 shrink-0 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--au-ink-3)] pl-2 pr-3.5 border-r border-[var(--au-border)] bg-[#0a1228]/90 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
            <span>En vivo</span>
          </div>

          {/* Infinite smooth scrolling ticker */}
          <div className="flex items-center gap-2 animate-ticker pl-3 will-change-transform">
            {[...TICKER_PAIRS, ...TICKER_PAIRS].map((item, index) => {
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
                  key={`${item.from}-${item.to}-${index}`}
                  type="button"
                  onClick={() => handlePairClick(item.from, item.to)}
                  title={`Convertir ${item.from} a ${item.to}`}
                  className="group flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-transparent bg-[var(--au-void)]/60 px-3 py-2 text-xs transition-all duration-200 hover:border-violet-500/30 hover:bg-[var(--au-elevated)] hover:shadow-lg hover:shadow-violet-500/5 active:scale-95"
                >
                  <div className="flex items-center -space-x-1.5">
                    <FlagIcon countryCode={fromMeta.flag} alt={fromMeta.name} size="sm" />
                    <FlagIcon countryCode={toMeta.flag} alt={toMeta.name} size="sm" />
                  </div>
                  <span className="font-semibold text-white">
                    {item.from}/{item.to}
                  </span>
                  {currentRate !== null && (
                    <span className="font-display tabular-nums text-[var(--au-ink-2)]">
                      {formatExchangeRate(currentRate)}
                    </span>
                  )}
                  {hasRealDelta ? (
                    <span
                      className={`flex items-center text-[10px] font-bold ${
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
                    <span className="rounded-md bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-medium text-violet-400">
                      Spot
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
