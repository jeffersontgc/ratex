"use client"

import React, { useMemo, useState } from 'react'
import { ArrowDownUp, Check, Clock, Copy } from 'lucide-react'
import { useConverterStore } from '../store/useConverterStore'
import { useRatesStore } from '../store/useRatesStore'
import { useCopyFeedback } from '../hooks/useCopyFeedback'
import { DEFAULT_BASE_CURRENCY } from '../utils/constants'
import { UI_TEXTS } from '../utils/data'
import {
  calculateInverseRate,
  convertCurrency,
  formatCurrencyAmount,
  formatDisplayDate,
  getCurrencyMeta,
  getSingleRate,
} from '../utils/util'
import AmountField from './AmountField'
import CurrencySelect from './CurrencySelect'
import QuickAmounts from './QuickAmounts'
import RateSummary from './RateSummary'

export interface ConverterCardProps {
  rates: Record<string, number>
  date: string
  base?: string
}

const SWAP_ROTATION_STEP_DEG = 180

// Móvil: [etiqueta | divisa] arriba y el monto ocupa toda la fila inferior.
// Desde sm la divisa pasa a la derecha del monto, ocupando ambas filas.
const PANEL_GRID_CLASSES =
  'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 rounded-2xl p-4 sm:gap-y-2 sm:p-5 lg:p-7'
const SELECT_SLOT_CLASSES = 'col-start-2 row-start-1 w-[8.5rem] sm:row-span-2 sm:w-40 sm:self-end'
const AMOUNT_SLOT_CLASSES = 'col-span-2 row-start-2 min-w-0 sm:col-span-1'

const ConverterCard = ({
  rates,
  date,
  base = DEFAULT_BASE_CURRENCY,
}: ConverterCardProps): React.JSX.Element => {
  const activeProvider = useRatesStore((state) => state.getActiveProviderInfo())
  const amount = useConverterStore((state) => state.amount)
  const sourceCurrency = useConverterStore((state) => state.sourceCurrency)
  const targetCurrency = useConverterStore((state) => state.targetCurrency)
  const setSourceCurrency = useConverterStore((state) => state.setSourceCurrency)
  const setTargetCurrency = useConverterStore((state) => state.setTargetCurrency)
  const swapCurrencies = useConverterStore((state) => state.swapCurrencies)

  const [swapRotationDeg, setSwapRotationDeg] = useState<number>(0)
  const { isCopied, copyText } = useCopyFeedback()

  const convertedValue = useMemo(
    () => convertCurrency(amount, sourceCurrency, targetCurrency, rates, base),
    [amount, sourceCurrency, targetCurrency, rates, base],
  )
  const singleUnitRate = useMemo(
    () => getSingleRate(sourceCurrency, targetCurrency, rates, base),
    [sourceCurrency, targetCurrency, rates, base],
  )
  const inverseUnitRate = calculateInverseRate(singleUnitRate)
  const sourceMeta = getCurrencyMeta(sourceCurrency)
  const formattedResult = formatCurrencyAmount(convertedValue)

  const handleSwap = (): void => {
    swapCurrencies()
    setSwapRotationDeg((rotation) => rotation + SWAP_ROTATION_STEP_DEG)
  }

  const handleCopyResult = (): void => {
    copyText(`${formattedResult} ${targetCurrency}`)
  }

  return (
    <section aria-labelledby="converter-title" className="tile flex h-full flex-col p-4 sm:p-7 lg:p-8">
      {/* ── Cabecera ── */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 id="converter-title" className="font-display text-xl font-semibold text-ink sm:text-2xl">
          {UI_TEXTS.converterTitle}
        </h2>
        <p className="flex items-center gap-1.5 text-xs text-ink-3">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {formatDisplayDate(date)} · {activeProvider.shortName}
        </p>
      </div>

      {/* ── Envías ── móvil: etiqueta + divisa arriba, monto a todo el ancho debajo */}
      <div className={`mt-4 bg-sunken sm:mt-6 ${PANEL_GRID_CLASSES}`}>
        <label htmlFor="amount-input" className="col-start-1 row-start-1 text-xs font-medium text-ink-3">
          Envías
        </label>
        <div className={SELECT_SLOT_CLASSES}>
          <CurrencySelect
            id="source-currency"
            label={UI_TEXTS.fromCurrencyLabel}
            value={sourceCurrency}
            onChange={setSourceCurrency}
            isLabelHidden
          />
        </div>
        <div className={AMOUNT_SLOT_CLASSES}>
          <AmountField id="amount-input" currencySymbol={sourceMeta.symbol} />
        </div>
      </div>

      {/* ── Intercambiar ── */}
      <div className="relative z-10 -my-3 flex justify-center">
        <button
          type="button"
          onClick={handleSwap}
          aria-label={UI_TEXTS.swapCurrenciesAria}
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-4 border-surface bg-lime text-forest shadow-tile transition-colors duration-200 hover:bg-lime-strong"
        >
          <ArrowDownUp
            className="h-5 w-5 transition-transform duration-500 ease-out"
            style={{ transform: `rotate(${swapRotationDeg}deg)` }}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* ── Recibes ── */}
      <div className={`bg-forest text-forest-ink ${PANEL_GRID_CLASSES}`}>
        <span className="col-start-1 row-start-1 text-xs font-medium text-forest-ink/80">Recibes</span>
        <div className={SELECT_SLOT_CLASSES}>
          <CurrencySelect
            id="target-currency"
            label={UI_TEXTS.toCurrencyLabel}
            value={targetCurrency}
            onChange={setTargetCurrency}
            isLabelHidden
          />
        </div>
        <div className={`${AMOUNT_SLOT_CLASSES} flex items-center gap-2`}>
          <output
            htmlFor="amount-input source-currency target-currency"
            aria-live="polite"
            className="font-display min-w-0 flex-1 truncate text-[2.25rem] font-semibold leading-tight text-lime tabular-nums sm:text-5xl lg:text-6xl"
          >
            {formattedResult}
          </output>
          <button
            type="button"
            onClick={handleCopyResult}
            aria-label={isCopied ? 'Resultado copiado' : 'Copiar resultado'}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-lime transition-colors duration-200 hover:bg-forest-ink/10"
          >
            {isCopied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <QuickAmounts className="mt-5 lg:mt-7" />

      <div className="mt-5 border-t border-line pt-5 lg:mt-auto">
        <RateSummary
          amount={amount}
          convertedValue={convertedValue}
          sourceCurrency={sourceCurrency}
          targetCurrency={targetCurrency}
          singleUnitRate={singleUnitRate}
          inverseUnitRate={inverseUnitRate}
          providerName={activeProvider.name}
        />
      </div>
    </section>
  )
}

export default ConverterCard
