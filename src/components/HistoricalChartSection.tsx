"use client"

import React, { useState, useMemo } from 'react'
import { useConverterStore } from '../store/useConverterStore'
import { CURRENCY_INFO_LIST } from '../utils/data'
import { getCurrencyMeta, formatExchangeRate } from '../utils/util'
import FlagIcon from './FlagIcon'
import { useHistoricalRates } from '../hooks/useHistoricalRates'
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Sparkles,
  ArrowRight,
  Maximize2,
  ChevronDown,
  Info,
  Clock,
  Layers,
} from 'lucide-react'

export interface HistoricalChartSectionProps {
  className?: string
  defaultBase?: string
  defaultTarget?: string
}

const PRESET_TIMEFRAMES = [
  { label: '7 Días', days: 7 },
  { label: '14 Días', days: 14 },
  { label: '30 Días', days: 30 },
]

export const HistoricalChartSection: React.FC<HistoricalChartSectionProps> = ({
  className = '',
  defaultBase = 'USD',
  defaultTarget = 'EUR',
}) => {
  // Store currencies sync
  const storeSource = useConverterStore((state) => state.sourceCurrency)
  const storeTarget = useConverterStore((state) => state.targetCurrency)
  const setSourceCurrency = useConverterStore((state) => state.setSourceCurrency)
  const setTargetCurrency = useConverterStore((state) => state.setTargetCurrency)

  // Local state for interactive chart
  const [baseCurrency, setBaseCurrency] = useState<string>(storeSource || defaultBase)
  const [targetCurrency, setTargetCurrencyState] = useState<string>(storeTarget || defaultTarget)
  const [days, setDays] = useState<number>(30)
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null)
  const [showBaseSelect, setShowBaseSelect] = useState(false)
  const [showTargetSelect, setShowTargetSelect] = useState(false)

  // Fetch real data from ECB via our historical route
  const { historyData, isLoading, error } = useHistoricalRates(
    baseCurrency,
    [targetCurrency],
    days
  )

  const pairData = historyData[targetCurrency]
  const points = pairData?.points || []

  // Computed metrics
  const minRate = useMemo(() => {
    if (!points.length) return 0
    return Math.min(...points.map((p) => p.rate))
  }, [points])

  const maxRate = useMemo(() => {
    if (!points.length) return 0
    return Math.max(...points.map((p) => p.rate))
  }, [points])

  const currentRate = points.length ? points[points.length - 1]?.rate ?? 0 : 0
  const initialRate = points.length ? points[0]?.rate ?? 0 : 0
  const priceChange = currentRate - initialRate
  const percentChange = initialRate > 0 ? (priceChange / initialRate) * 100 : 0
  const isPositive = percentChange >= 0

  const activePoint = hoveredPointIndex !== null && points[hoveredPointIndex]
    ? points[hoveredPointIndex]
    : points[points.length - 1]

  const baseMeta = getCurrencyMeta(baseCurrency)
  const targetMeta = getCurrencyMeta(targetCurrency)

  // Generate SVG path coordinate strings
  const svgDimensions = { width: 800, height: 260, padding: 30 }
  const svgPathData = useMemo(() => {
    if (points.length < 2) return { line: '', area: '' }

    const range = maxRate - minRate || 1
    const w = svgDimensions.width - svgDimensions.padding * 2
    const h = svgDimensions.height - svgDimensions.padding * 2

    const coords = points.map((p, idx) => {
      const x = svgDimensions.padding + (idx / (points.length - 1)) * w
      const normY = (p.rate - minRate) / range
      const y = svgDimensions.padding + (1 - normY) * h
      return { x, y }
    })

    const line = coords.reduce((acc, curr, idx) => {
      return idx === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`
    }, '')

    const firstX = coords[0]?.x ?? svgDimensions.padding
    const lastX = coords[coords.length - 1]?.x ?? (svgDimensions.width - svgDimensions.padding)
    const bottomY = svgDimensions.height - svgDimensions.padding

    const area = `${line} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`

    return { line, area, coords }
  }, [points, minRate, maxRate])

  const handleApplyToMain = () => {
    setSourceCurrency(baseCurrency)
    setTargetCurrency(targetCurrency)
    if (typeof window !== 'undefined') {
      const converterElem = document.getElementById('converter')
      converterElem?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section id="historical-rates" className={`scroll-mt-24 ${className}`}>
      {/* ── Section Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-950/40 px-3 py-1 text-xs font-semibold text-violet-300 shadow-sm backdrop-blur-md mb-2">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span>Datos Oficiales del Banco Central Europeo</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Tipo de Cambio Histórico
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[var(--au-ink-2)]">
            Evolución y cotizaciones reales verificadas en los últimos 30 días.
          </p>
        </div>

        {/* Timeframe Selector Pills */}
        <div className="flex items-center gap-1 sm:gap-1.5 rounded-2xl border border-[var(--au-border)] bg-[var(--au-surface)] p-1 backdrop-blur-xl shadow-lg w-fit">
          {PRESET_TIMEFRAMES.map((tf) => (
            <button
              key={tf.days}
              type="button"
              onClick={() => setDays(tf.days)}
              className={`rounded-xl px-2.5 sm:px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                days === tf.days
                  ? 'bg-aurora-gradient text-white shadow-md'
                  : 'text-[var(--au-ink-2)] hover:text-white hover:bg-[var(--au-elevated)]'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Main Chart Card ── */}
      <div className="relative overflow-hidden rounded-[20px] sm:rounded-3xl border border-[var(--au-border)] bg-[var(--au-card)] p-4 sm:p-7 shadow-2xl backdrop-blur-2xl">
        {/* Top Control Bar: Pair Pickers & Price Overview */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-white/5">
          {/* Pair Selectors */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Base Currency Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowBaseSelect(!showBaseSelect)
                  setShowTargetSelect(false)
                }}
                className="flex items-center gap-2 rounded-2xl border border-[var(--au-border)] bg-[var(--au-elevated)] px-3.5 py-2 text-xs font-bold text-white transition-all hover:border-violet-500/50 hover:bg-[var(--au-surface-solid)] active:scale-95 cursor-pointer shadow-md"
              >
                <FlagIcon countryCode={baseMeta.flag} className="h-4 w-5 rounded-xs object-cover" />
                <span>{baseCurrency}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {showBaseSelect && (
                <div className="absolute left-0 top-full mt-2 max-h-60 w-48 overflow-y-auto rounded-2xl border border-white/15 bg-[#0a1228] p-1.5 shadow-2xl z-50 backdrop-blur-2xl">
                  {CURRENCY_INFO_LIST.slice(0, 24).map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setBaseCurrency(c.code)
                        setShowBaseSelect(false)
                      }}
                      className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-left transition-colors cursor-pointer ${
                        c.code === baseCurrency ? 'bg-violet-600/30 text-white font-bold' : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <FlagIcon countryCode={c.flag} className="h-3 w-4 rounded-xs object-cover" />
                      <span>{c.code} - {c.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="text-slate-500 font-bold">/</span>

            {/* Target Currency Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowTargetSelect(!showTargetSelect)
                  setShowBaseSelect(false)
                }}
                className="flex items-center gap-2 rounded-2xl border border-[var(--au-border)] bg-[var(--au-elevated)] px-3.5 py-2 text-xs font-bold text-white transition-all hover:border-violet-500/50 hover:bg-[var(--au-surface-solid)] active:scale-95 cursor-pointer shadow-md"
              >
                <FlagIcon countryCode={targetMeta.flag} className="h-4 w-5 rounded-xs object-cover" />
                <span>{targetCurrency}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {showTargetSelect && (
                <div className="absolute left-0 top-full mt-2 max-h-60 w-48 overflow-y-auto rounded-2xl border border-white/15 bg-[#0a1228] p-1.5 shadow-2xl z-50 backdrop-blur-2xl">
                  {CURRENCY_INFO_LIST.slice(0, 24).map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setTargetCurrencyState(c.code)
                        setShowTargetSelect(false)
                      }}
                      className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-left transition-colors cursor-pointer ${
                        c.code === targetCurrency ? 'bg-violet-600/30 text-white font-bold' : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <FlagIcon countryCode={c.flag} className="h-3 w-4 rounded-xs object-cover" />
                      <span>{c.code} - {c.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Apply button to converter */}
            <button
              type="button"
              onClick={handleApplyToMain}
              title="Abrir este par en el conversor principal"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-2xl border border-emerald-500/30 bg-emerald-950/40 px-3 py-2 text-xs font-semibold text-emerald-300 transition-all hover:bg-emerald-900/50 hover:text-white cursor-pointer"
            >
              <span>Convertir par</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Current Rate & Performance Summary */}
          <div className="flex items-center justify-between sm:justify-start gap-3 sm:gap-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                {activePoint?.date ? `Cotización al ${activePoint.date}` : 'Cotización actual'}
              </span>
              <div className="flex items-baseline gap-1.5 sm:gap-2">
                <span className="font-display text-xl sm:text-2xl md:text-3xl font-black text-white">
                  {formatExchangeRate(activePoint?.rate || currentRate)}
                </span>
                <span className="text-[11px] sm:text-xs font-bold text-slate-400">
                  {targetCurrency}
                </span>
              </div>
            </div>

            {/* Percent Change Badge */}
            <div
              className={`flex items-center gap-1 rounded-2xl px-2.5 sm:px-3 py-1.5 text-xs font-extrabold shadow-sm shrink-0 ${
                isPositive
                  ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border border-rose-500/30 bg-rose-500/10 text-rose-400'
              }`}
            >
              {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              <span>{isPositive ? '+' : ''}{percentChange.toFixed(2)}%</span>
            </div>
          </div>
        </div>

        {/* ── Interactive SVG Chart ── */}
        <div className="relative mt-5 sm:mt-6 h-56 sm:h-72 w-full">
          {isLoading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-3 border-violet-500 border-t-transparent" />
              <span className="text-xs font-medium text-slate-400">
                Consultando cotizaciones históricas del BCE...
              </span>
            </div>
          ) : points.length >= 2 ? (
            <div className="relative h-full w-full">
              {/* SVG Curve */}
              <svg
                viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
                className="h-full w-full overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={isPositive ? '#10b981' : '#f43f5e'}
                      stopOpacity="0.45"
                    />
                    <stop
                      offset="100%"
                      stopColor={isPositive ? '#10b981' : '#f43f5e'}
                      stopOpacity="0.0"
                    />
                  </linearGradient>
                </defs>

                {/* Horizontal reference grid lines */}
                <line
                  x1={svgDimensions.padding}
                  y1={svgDimensions.padding}
                  x2={svgDimensions.width - svgDimensions.padding}
                  y2={svgDimensions.padding}
                  stroke="rgba(255,255,255,0.08)"
                  strokeDasharray="4 4"
                />
                <line
                  x1={svgDimensions.padding}
                  y1={svgDimensions.height / 2}
                  x2={svgDimensions.width - svgDimensions.padding}
                  y2={svgDimensions.height / 2}
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
                <line
                  x1={svgDimensions.padding}
                  y1={svgDimensions.height - svgDimensions.padding}
                  x2={svgDimensions.width - svgDimensions.padding}
                  y2={svgDimensions.height - svgDimensions.padding}
                  stroke="rgba(255,255,255,0.08)"
                  strokeDasharray="4 4"
                />

                {/* Gradient area fill */}
                <path d={svgPathData.area} fill="url(#chartGradient)" />

                {/* Glowing stroke line */}
                <path
                  d={svgPathData.line}
                  fill="none"
                  stroke={isPositive ? '#34d399' : '#fb7185'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Data interactive circles */}
                {svgPathData.coords?.map((coord, idx) => {
                  const isHovered = hoveredPointIndex === idx
                  return (
                    <circle
                      key={idx}
                      cx={coord.x}
                      cy={coord.y}
                      r={isHovered ? 6 : 3}
                      fill={isPositive ? '#34d399' : '#fb7185'}
                      stroke="#060b18"
                      strokeWidth={isHovered ? 3 : 1.5}
                      className="transition-all duration-150 cursor-pointer"
                      onMouseEnter={() => setHoveredPointIndex(idx)}
                    />
                  )
                })}
              </svg>

              {/* Min & Max labels */}
              <div className="absolute top-2 right-2 text-[10px] font-bold text-slate-400 bg-black/40 px-2 py-0.5 rounded-md border border-white/5">
                Máx: {formatExchangeRate(maxRate)}
              </div>
              <div className="absolute bottom-2 right-2 text-[10px] font-bold text-slate-400 bg-black/40 px-2 py-0.5 rounded-md border border-white/5">
                Mín: {formatExchangeRate(minRate)}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <Info className="h-8 w-8 text-slate-400 mb-2" />
              <p className="text-xs text-slate-300">
                No hay serie histórica suficiente para el par seleccionado en este periodo.
              </p>
            </div>
          )}
        </div>

        {/* ── Key Statistics Footer Cards ── */}
        <div className="mt-5 sm:mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 pt-4 sm:pt-5 border-t border-white/5">
          <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-2.5 sm:p-3 text-center sm:text-left">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">
              Tasa Inicial
            </span>
            <span className="font-bold text-sm sm:text-base text-white mt-0.5 block">
              {formatExchangeRate(initialRate)}
            </span>
          </div>

          <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-2.5 sm:p-3 text-center sm:text-left">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">
              Tasa Actual
            </span>
            <span className="font-bold text-sm sm:text-base text-white mt-0.5 block">
              {formatExchangeRate(currentRate)}
            </span>
          </div>

          <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-center sm:text-left">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">
              Variación Neta
            </span>
            <span className={`font-bold text-sm sm:text-base mt-0.5 block ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isPositive ? '+' : ''}{priceChange.toFixed(4)}
            </span>
          </div>

          <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-center sm:text-left">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">
              Periodo
            </span>
            <span className="font-bold text-sm sm:text-base text-white mt-0.5 block">
              Últimos {days} días
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HistoricalChartSection
