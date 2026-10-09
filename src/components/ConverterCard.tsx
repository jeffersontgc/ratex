"use client"

import React, { useState } from 'react'
import { useConverterStore } from '../store/useConverterStore'
import { useRatesStore } from '../store/useRatesStore'
import { DEFAULT_BASE_CURRENCY } from '../utils/constants'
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
import {
  ArrowLeftRight,
  Copy,
  Check,
  TrendingUp,
  Sparkles,
  Info,
  Clock,
  ShieldCheck,
  Percent,
} from 'lucide-react'

export interface ConverterCardProps {
  rates: Record<string, number>
  date: string
  base?: string
}

const ConverterCard: React.FC<ConverterCardProps> = ({
  rates,
  date,
  base = DEFAULT_BASE_CURRENCY,
}) => {
  const activeProvider = useRatesStore((state) => state.getActiveProviderInfo())
  const amount = useConverterStore((state) => state.amount)
  const sourceCurrency = useConverterStore((state) => state.sourceCurrency)
  const targetCurrency = useConverterStore((state) => state.targetCurrency)
  const setAmount = useConverterStore((state) => state.setAmount)
  const setSourceCurrency = useConverterStore((state) => state.setSourceCurrency)
  const setTargetCurrencyAction = useConverterStore((state) => state.setTargetCurrency)
  const swapCurrencies = useConverterStore((state) => state.swapCurrencies)

  const [rawInputValue, setRawInputValue] = useState<string>(amount.toString())
  const [copied, setCopied] = useState<boolean>(false)
  const [copiedBreakdown, setCopiedBreakdown] = useState<boolean>(false)
  const [showInverseInBadge, setShowInverseInBadge] = useState<boolean>(false)
  const [isSwapping, setIsSwapping] = useState<boolean>(false)

  React.useEffect(() => {
    setRawInputValue(amount.toString())
  }, [amount])

  const handleAmountInputChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const raw = event.target.value
    setRawInputValue(raw)
    const sanitized = sanitizeAmountInput(raw)
    setAmount(sanitized)
  }

  const handleClearInput = () => {
    setRawInputValue('0')
    setAmount(0)
  }

  const handleSwapWithAnimation = () => {
    setIsSwapping(true)
    swapCurrencies()
    setTimeout(() => setIsSwapping(false), 300)
  }

  const convertedValue = React.useMemo(() => {
    return convertCurrency(amount, sourceCurrency, targetCurrency, rates, base)
  }, [amount, sourceCurrency, targetCurrency, rates, base])

  const singleUnitRate = React.useMemo(() => {
    return getSingleRate(sourceCurrency, targetCurrency, rates, base)
  }, [sourceCurrency, targetCurrency, rates, base])

  const inverseUnitRate = React.useMemo(() => {
    return calculateInverseRate(singleUnitRate)
  }, [singleUnitRate])

  const sourceMeta = getCurrencyMeta(sourceCurrency)
  const targetMeta = getCurrencyMeta(targetCurrency)

  // Copy converted amount
  const handleCopyAmount = async () => {
    try {
      const formatted = formatCurrencyAmount(convertedValue)
      await navigator.clipboard.writeText(`${formatted} ${targetCurrency}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard error
    }
  }

  // Copy full breakdown
  const handleCopyBreakdown = async () => {
    try {
      const text = `${formatCurrencyAmount(amount)} ${sourceCurrency} = ${formatCurrencyAmount(convertedValue)} ${targetCurrency} (Tasa: 1 ${sourceCurrency} = ${formatExchangeRate(singleUnitRate)} ${targetCurrency} vía ${activeProvider.name})`
      await navigator.clipboard.writeText(text)
      setCopiedBreakdown(true)
      setTimeout(() => setCopiedBreakdown(false), 2000)
    } catch {
      // Ignore clipboard error
    }
  }

  return (
    <div className="relative rounded-[28px] border border-[var(--gp-line)] bg-gradient-to-b from-[#111726] to-[#0a0e17] p-5 shadow-2xl sm:p-8 backdrop-blur-xl">
      {/* Decorative top lighting line */}
      <div className="pointer-events-none absolute inset-x-8 top-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />

      {/* Card Header Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--gp-line)]/80 pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {UI_TEXTS.converterTitle}
            </h2>
            <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              En directo
            </span>
          </div>
          <p className="mt-1 text-xs text-[var(--gp-ink-2)] sm:text-sm">
            {UI_TEXTS.converterSubtitle}
          </p>
        </div>

        {/* Status badges */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--gp-ink-3)]">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--gp-line)] bg-[var(--gp-canvas)]/80 px-3 py-1.5 text-[11px] font-medium text-[var(--gp-ink-2)]">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400"></span>
            <span>Fuente:</span>
            <strong className="text-white font-semibold">{activeProvider.shortName}</strong>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-[var(--gp-line)] bg-[var(--gp-canvas)]/80 px-3 py-1.5 text-[11px] text-[var(--gp-ink-3)]">
            <Clock className="h-3 w-3 text-indigo-400" />
            <span>{formatDisplayDate(date)}</span>
          </div>
        </div>
      </div>

      {/* Main Conversion Cockpit - Dual Panel layout */}
      <div className="mt-6 flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:items-center">
        {/* PANEL 1: TÚ ENVÍAS (48% or col-span-5) */}
        <div className="rounded-[22px] border border-[var(--gp-line)] bg-[#07090e]/80 p-5 transition-all hover:border-[var(--gp-line-strong)] lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--gp-ink-3)]">
              Tú envías
            </span>
            <span className="text-xs font-semibold text-indigo-400">
              Moneda base
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            {/* Amount input */}
            <div className="relative flex-1">
              <div className="flex items-baseline">
                <span className="mr-1 font-display text-2xl font-bold text-[var(--gp-ink-3)]">
                  {sourceMeta.symbol}
                </span>
                <input
                  id="amount-input"
                  type="text"
                  inputMode="decimal"
                  value={rawInputValue}
                  placeholder="0.00"
                  onChange={handleAmountInputChange}
                  className="w-full bg-transparent font-display text-2xl font-extrabold text-white tabular-nums outline-none sm:text-3xl"
                />
              </div>
            </div>

            {/* Clear button if not zero */}
            {rawInputValue && rawInputValue !== '0' && (
              <button
                type="button"
                onClick={handleClearInput}
                className="rounded-lg p-1 text-[var(--gp-ink-3)] hover:bg-[var(--gp-elevated)] hover:text-white"
                title="Limpiar monto"
              >
                ✕
              </button>
            )}
          </div>

          {/* Currency Selector for Source */}
          <div className="mt-4 pt-3 border-t border-[var(--gp-line)]/60">
            <CurrencySelect
              id="source-currency"
              label={UI_TEXTS.fromCurrencyLabel}
              value={sourceCurrency}
              onChange={setSourceCurrency}
            />
          </div>
        </div>

        {/* CENTRAL SWAP ORB (col-span-2) */}
        <div className="flex justify-center lg:col-span-2">
          <button
            type="button"
            onClick={handleSwapWithAnimation}
            aria-label={UI_TEXTS.swapCurrenciesAria}
            className={`group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl border border-indigo-500/30 bg-gradient-to-tr from-indigo-950 via-[#131b2e] to-[#1c2742] text-indigo-300 shadow-xl shadow-indigo-950/50 transition-all duration-300 hover:scale-105 hover:border-indigo-400 hover:text-white active:scale-95 ${
              isSwapping ? 'rotate-180' : ''
            }`}
          >
            <ArrowLeftRight className="h-5 w-5 transition-transform duration-300 group-hover:rotate-180" />
            <span className="pointer-events-none absolute -bottom-6 hidden text-[10px] font-semibold text-indigo-300 opacity-0 transition-opacity group-hover:opacity-100 sm:block">
              Invertir
            </span>
          </button>
        </div>

        {/* PANEL 2: TÚ RECIBES (col-span-5) */}
        <div className="rounded-[22px] border border-indigo-500/30 bg-gradient-to-b from-[#0f172a]/90 to-[#07090e]/90 p-5 shadow-lg shadow-indigo-500/5 transition-all hover:border-indigo-500/50 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
              Tú recibes
            </span>
            <button
              type="button"
              onClick={handleCopyAmount}
              className="flex items-center gap-1 rounded-lg border border-[var(--gp-line)] bg-[var(--gp-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--gp-ink-2)] transition-colors hover:border-indigo-500 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-400">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-3 flex items-baseline justify-between gap-2 overflow-hidden">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl tabular-nums truncate">
                {formatCurrencyAmount(convertedValue)}
              </span>
              <span className="font-display text-base font-bold text-indigo-400 shrink-0">
                {targetCurrency}
              </span>
            </div>
          </div>

          {/* Currency Selector for Target */}
          <div className="mt-4 pt-3 border-t border-[var(--gp-line)]/60">
            <CurrencySelect
              id="target-currency"
              label={UI_TEXTS.toCurrencyLabel}
              value={targetCurrency}
              onChange={setTargetCurrencyAction}
            />
          </div>
        </div>
      </div>

      {/* Quick Amount Pills */}
      <div className="mt-5 rounded-xl border border-[var(--gp-line)]/60 bg-[#07090e]/40 p-3">
        <QuickAmounts />
      </div>

      {/* Transparency & Rate Breakdown Bar */}
      <div className="mt-5 rounded-2xl border border-[var(--gp-line)] bg-[var(--gp-surface)]/60 p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          {/* Rate conversion info with interactive toggle */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[var(--gp-ink-3)]">
                Tipo de cambio oficial:
              </span>
              <button
                type="button"
                onClick={() => setShowInverseInBadge(!showInverseInBadge)}
                title="Alternar cálculo directo / inverso"
                className="group flex cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-300 transition-colors hover:border-indigo-400 hover:bg-indigo-500/20 hover:text-white"
              >
                <span className="font-display tabular-nums">
                  {showInverseInBadge
                    ? `1 ${targetCurrency} = ${formatExchangeRate(inverseUnitRate)} ${sourceCurrency}`
                    : `1 ${sourceCurrency} = ${formatExchangeRate(singleUnitRate)} ${targetCurrency}`}
                </span>
                <ArrowLeftRight className="h-3 w-3 opacity-70 group-hover:opacity-100" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>0% sobreprecio oculto · Tasa real de mercado</span>
            </div>
          </div>

          {/* Actions: Copy full text */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyBreakdown}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--gp-line)] bg-[var(--gp-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--gp-ink-2)] transition-all hover:border-indigo-500/50 hover:bg-[var(--gp-elevated)] hover:text-white active:scale-95"
            >
              {copiedBreakdown ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-semibold">¡Desglose copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar cotización</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConverterCard
