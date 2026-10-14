"use client"

import React, { useMemo, useState } from 'react'
import { ArrowRight, ArrowLeftRight, Info } from 'lucide-react'
import { useConverterStore } from '../store/useConverterStore'
import { useHistoricalRates } from '../hooks/useHistoricalRates'
import { HISTORY_RANGE_OPTIONS } from '../utils/data'
import { formatExchangeRate, scrollToConverter } from '../utils/util'
import ChartCurrencyPicker from './ChartCurrencyPicker'
import HistoryChart from './HistoryChart'
import SectionHeading from './SectionHeading'
import SegmentedControl from './SegmentedControl'
import TrendBadge from './TrendBadge'

export interface HistoricalChartSectionProps {
  className?: string
  defaultBase?: string
  defaultTarget?: string
}

const DEFAULT_CHART_DAYS = 30

export const HistoricalChartSection = ({
  className = '',
  defaultBase = 'USD',
  defaultTarget = 'EUR',
}: HistoricalChartSectionProps): React.JSX.Element => {
  const storeSource = useConverterStore((state) => state.sourceCurrency)
  const storeTarget = useConverterStore((state) => state.targetCurrency)
  const setSourceCurrency = useConverterStore((state) => state.setSourceCurrency)
  const setTargetCurrency = useConverterStore((state) => state.setTargetCurrency)

  const [baseCurrency, setBaseCurrency] = useState<string>(storeSource || defaultBase)
  const [targetCurrency, setTargetCurrencyState] = useState<string>(storeTarget || defaultTarget)
  const [days, setDays] = useState<number>(DEFAULT_CHART_DAYS)
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null)

  const targetSymbols = useMemo(() => [targetCurrency], [targetCurrency])
  const { historyData, isLoading, error } = useHistoricalRates(baseCurrency, targetSymbols, days)

  const points = useMemo(() => historyData[targetCurrency]?.points ?? [], [historyData, targetCurrency])
  const rates = points.map((point) => point.rate)
  const minRate = rates.length ? Math.min(...rates) : 0
  const maxRate = rates.length ? Math.max(...rates) : 0
  const initialRate = points[0]?.rate ?? 0
  const currentRate = points[points.length - 1]?.rate ?? 0
  const priceChange = currentRate - initialRate
  const percentChange = initialRate > 0 ? (priceChange / initialRate) * 100 : 0
  const isPositive = percentChange >= 0
  const activePoint = (hoveredPointIndex !== null ? points[hoveredPointIndex] : undefined) ?? points[points.length - 1]
  const hasSeries = points.length >= 2

  const statTiles = [
    { id: 'high', label: 'Máximo', value: formatExchangeRate(maxRate) },
    { id: 'low', label: 'Mínimo', value: formatExchangeRate(minRate) },
    { id: 'open', label: 'Apertura', value: formatExchangeRate(initialRate) },
    { id: 'change', label: 'Variación neta', value: `${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(4)}` },
  ]

  const handleSwapPair = (): void => {
    setBaseCurrency(targetCurrency)
    setTargetCurrencyState(baseCurrency)
  }

  const handleApplyToConverter = (): void => {
    setSourceCurrency(baseCurrency)
    setTargetCurrency(targetCurrency)
    scrollToConverter()
  }

  const renderChartBody = (): React.ReactNode => {
    if (isLoading) {
      return <div className="animate-shimmer h-full w-full rounded-2xl" role="status" aria-label="Cargando histórico del BCE" />
    }
    if (hasSeries) {
      return (
        <HistoryChart
          points={points}
          minRate={minRate}
          maxRate={maxRate}
          isPositive={isPositive}
          activeIndex={hoveredPointIndex}
          onActiveIndexChange={setHoveredPointIndex}
          label={`Evolución ${baseCurrency}/${targetCurrency} en ${days} días: de ${formatExchangeRate(initialRate)} a ${formatExchangeRate(currentRate)}`}
        />
      )
    }
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
        <Info className="h-6 w-6 text-ink-3" aria-hidden="true" />
        <p className="max-w-xs text-sm text-ink-3">
          {error ? 'No pudimos consultar el histórico. Inténtalo de nuevo en unos minutos.' : 'No hay serie histórica suficiente para este par en el periodo elegido.'}
        </p>
      </div>
    )
  }

  return (
    <section id="historical-rates" aria-labelledby="historical-title" className={`scroll-mt-24 ${className}`}>
      <SectionHeading
        id="historical-title"
        index="02"
        eyebrow="Histórico BCE"
        title="Así se movió el par"
        description="Serie oficial del Banco Central Europeo. Desliza sobre el gráfico para ver cada cierre."
      >
        <SegmentedControl label="Periodo del gráfico" options={HISTORY_RANGE_OPTIONS} value={days} onChange={setDays} />
      </SectionHeading>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-12">
        {/* ── Gráfico ── */}
        <div className="tile p-4 sm:p-6 lg:col-span-8 lg:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <ChartCurrencyPicker label="Divisa base del gráfico" value={baseCurrency} onChange={setBaseCurrency} />
            <button
              type="button"
              onClick={handleSwapPair}
              aria-label="Invertir par del gráfico"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ink-3 transition-colors duration-200 hover:bg-sunken hover:text-ink"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <ChartCurrencyPicker label="Divisa destino del gráfico" value={targetCurrency} onChange={setTargetCurrencyState} />
          </div>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs text-ink-3" aria-live="polite">
                {activePoint?.date ? `Cierre del ${activePoint.date}` : 'Cotización actual'}
              </p>
              <p className="font-display mt-1 text-4xl font-semibold tabular-nums text-ink sm:text-5xl">
                {formatExchangeRate(activePoint?.rate ?? currentRate)}
                <span className="ml-2 text-base font-medium text-ink-3">{targetCurrency}</span>
              </p>
            </div>
            {hasSeries && <TrendBadge changePercent={percentChange} isPositive={isPositive} size="md" />}
          </div>

          <div className="mt-6 h-56 sm:h-72">{renderChartBody()}</div>
        </div>

        {/* ── Métricas ── */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-4">
          {statTiles.map((stat) => (
            <div key={stat.id} className="tile flex flex-col justify-between p-4 sm:p-5">
              <p className="text-xs text-ink-3">{stat.label}</p>
              <p className="font-display mt-4 text-xl font-semibold tabular-nums text-ink sm:text-2xl">
                {hasSeries ? stat.value : '—'}
              </p>
            </div>
          ))}

          <button
            type="button"
            onClick={handleApplyToConverter}
            className="group col-span-2 flex min-h-16 cursor-pointer items-center justify-between rounded-3xl bg-lime px-5 text-left font-semibold text-forest transition-colors duration-200 hover:bg-lime-strong"
          >
            <span>
              <span className="block text-xs font-medium text-forest/80">Últimos {days} días</span>
              Convertir {baseCurrency} → {targetCurrency}
            </span>
            <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}

export default HistoricalChartSection
