"use client"

import React from 'react'
import { useConverterStore } from '../store/useConverterStore'
import { useRatesStore } from '../store/useRatesStore'
import {
  DEFAULT_BASE_CURRENCY,
} from '../utils/constants'
import { UI_TEXTS } from '../utils/data'
import {
  calculateInverseRate,
  convertCurrency,
  formatCurrencyAmount,
  formatDisplayDate,
  formatExchangeRate,
  getCurrencyMeta,
  getSingleRate,
  sanitizeAmountInput,
} from '../utils/util'
import CurrencySelect from './CurrencySelect'
import QuickAmounts from './QuickAmounts'

export interface ConverterCardProps {
  rates: Record<string, number>
  date: string
  base?: string
}

const ConverterCard = ({
  rates,
  date,
  base = DEFAULT_BASE_CURRENCY,
}: ConverterCardProps): React.JSX.Element => {
  const activeProvider = useRatesStore((state) => state.getActiveProviderInfo())
  const amount = useConverterStore((state) => state.amount)
  const sourceCurrency = useConverterStore((state) => state.sourceCurrency)
  const targetCurrency = useConverterStore((state) => state.targetCurrency)
  const setAmount = useConverterStore((state) => state.setAmount)
  const setSourceCurrency = useConverterStore((state) => state.setSourceCurrency)
  const setTargetCurrencyAction = useConverterStore((state) => state.setTargetCurrency)
  const swapCurrencies = useConverterStore((state) => state.swapCurrencies)

  const [rawInputValue, setRawInputValue] = React.useState<string>(amount.toString())

  React.useEffect((): void => {
    setRawInputValue(amount.toString())
  }, [amount])

  const handleAmountInputChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const raw = event.target.value
    setRawInputValue(raw)
    const sanitized = sanitizeAmountInput(raw)
    setAmount(sanitized)
  }

  const convertedValue = React.useMemo((): number => {
    return convertCurrency(amount, sourceCurrency, targetCurrency, rates, base)
  }, [amount, sourceCurrency, targetCurrency, rates, base])

  const singleUnitRate = React.useMemo((): number => {
    return getSingleRate(sourceCurrency, targetCurrency, rates, base)
  }, [sourceCurrency, targetCurrency, rates, base])

  const inverseUnitRate = React.useMemo((): number => {
    return calculateInverseRate(singleUnitRate)
  }, [singleUnitRate])

  const sourceMeta = getCurrencyMeta(sourceCurrency)
  const targetMeta = getCurrencyMeta(targetCurrency)

  return (
    <div className="relative rounded-[24px] border border-[var(--gp-line)] bg-[var(--gp-surface)] p-6 sm:p-8 transition-colors">
      <div className="flex flex-col gap-6">
        {/* Card Header */}
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--gp-line)] pb-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[var(--gp-ink)] sm:text-2xl">
              {UI_TEXTS.converterTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--gp-ink-2)] sm:text-sm">
              {UI_TEXTS.converterSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-[var(--gp-ink-3)]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gp-line)] bg-[var(--gp-canvas)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--gp-ink-2)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--gp-pulse)]"></span>
              API: {activeProvider.shortName}
            </span>
            <div className="flex items-center gap-1.5">
              <span>{UI_TEXTS.lastUpdateLabel}</span>
              <span className="font-semibold text-[var(--gp-ink-2)]">{formatDisplayDate(date)}</span>
            </div>
          </div>
        </div>

        {/* Input & Currencies Grid */}
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-11">
          {/* Amount input */}
          <div className="flex flex-col gap-1.5 md:col-span-4">
            <label
              htmlFor="amount-input"
              className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--gp-ink-2)]"
            >
              {UI_TEXTS.amountInputLabel}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-sm font-semibold text-[var(--gp-ink-3)]">
                {sourceMeta.symbol}
              </span>
              <input
                id="amount-input"
                type="text"
                inputMode="decimal"
                value={rawInputValue}
                placeholder={UI_TEXTS.amountPlaceholder}
                onChange={handleAmountInputChange}
                className="h-[52px] w-full rounded-[14px] border border-[var(--gp-line)] bg-[var(--gp-canvas)] pr-4 pl-10 font-display text-lg font-bold text-[var(--gp-ink)] tabular-nums transition-colors hover:border-[var(--gp-line-strong)] focus:border-[var(--gp-link)] focus:outline-none focus:ring-2 focus:ring-[#7B93FF]/20"
              />
            </div>
          </div>

          {/* Source Currency */}
          <div className="md:col-span-3">
            <CurrencySelect
              id="source-currency"
              label={UI_TEXTS.fromCurrencyLabel}
              value={sourceCurrency}
              onChange={setSourceCurrency}
            />
          </div>

          {/* Swap Button */}
          <div className="flex justify-center md:col-span-1">
            <button
              type="button"
              onClick={swapCurrencies}
              aria-label={UI_TEXTS.swapCurrenciesAria}
              className="flex h-[52px] w-[52px] items-center justify-center rounded-[14px] border border-[var(--gp-line)] bg-[var(--gp-canvas)] text-[var(--gp-link)] transition-all hover:bg-[var(--gp-elevated)] hover:border-[var(--gp-line-strong)] active:scale-95"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </button>
          </div>

          {/* Target Currency */}
          <div className="md:col-span-3">
            <CurrencySelect
              id="target-currency"
              label={UI_TEXTS.toCurrencyLabel}
              value={targetCurrency}
              onChange={setTargetCurrencyAction}
            />
          </div>
        </div>

        {/* Quick Amount Chips */}
        <QuickAmounts />

        {/* Result Block */}
        <div className="rounded-[18px] border border-[var(--gp-line)] bg-[var(--gp-canvas)] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--gp-ink-3)]">
                {UI_TEXTS.convertedAmountLabel}
              </span>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="font-display text-3xl font-bold tracking-tight text-[var(--gp-ink)] sm:text-4xl tabular-nums">
                  {formatCurrencyAmount(convertedValue)}
                </span>
                <span className="font-display text-lg font-bold text-[var(--gp-link)]">
                  {targetCurrency}
                </span>
                <span className="text-sm font-medium text-[var(--gp-ink-3)]">
                  ({targetMeta.name})
                </span>
              </div>
            </div>

            {/* Micro Rates Display */}
            <div className="flex flex-col gap-1 rounded-[12px] border border-[var(--gp-line)] bg-[var(--gp-surface)] px-3.5 py-2.5 text-xs sm:items-end">
              <div className="text-[var(--gp-ink-2)]">
                <span className="text-[var(--gp-ink-3)]">{UI_TEXTS.exchangeRateBadgeLabel} </span>
                <span className="font-display font-semibold text-[var(--gp-ink)] tabular-nums">
                  1 {sourceCurrency} = {formatExchangeRate(singleUnitRate)} {targetCurrency}
                </span>
              </div>
              <div className="text-[11px] text-[var(--gp-ink-3)]">
                <span>{UI_TEXTS.inverseRateLabel} </span>
                <span className="font-display font-medium text-[var(--gp-ink-2)] tabular-nums">
                  1 {targetCurrency} = {formatExchangeRate(inverseUnitRate)} {sourceCurrency}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConverterCard
