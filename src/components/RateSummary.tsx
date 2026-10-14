"use client"

import React, { useState } from 'react'
import { ArrowLeftRight, Check, Copy, ShieldCheck, TriangleAlert } from 'lucide-react'
import { useCopyFeedback } from '../hooks/useCopyFeedback'
import { formatCurrencyAmount, formatExchangeRate } from '../utils/util'

export interface RateSummaryProps {
  amount: number
  convertedValue: number
  sourceCurrency: string
  targetCurrency: string
  singleUnitRate: number
  inverseUnitRate: number
  providerName: string
}

const RateSummary = ({
  amount,
  convertedValue,
  sourceCurrency,
  targetCurrency,
  singleUnitRate,
  inverseUnitRate,
  providerName,
}: RateSummaryProps): React.JSX.Element => {
  const [isInverseShown, setIsInverseShown] = useState<boolean>(false)
  const { isCopied, hasCopyFailed, copyText } = useCopyFeedback()

  const rateLabel = isInverseShown
    ? `1 ${targetCurrency} = ${formatExchangeRate(inverseUnitRate)} ${sourceCurrency}`
    : `1 ${sourceCurrency} = ${formatExchangeRate(singleUnitRate)} ${targetCurrency}`

  const getCopyButtonLabel = (): string => {
    if (isCopied) return 'Cotización copiada'
    if (hasCopyFailed) return 'No se pudo copiar'
    return 'Copiar cotización'
  }
  const copyButtonLabel = getCopyButtonLabel()

  const handleCopyQuote = (): void => {
    copyText(
      `${formatCurrencyAmount(amount)} ${sourceCurrency} = ${formatCurrencyAmount(convertedValue)} ${targetCurrency} (Tasa: 1 ${sourceCurrency} = ${formatExchangeRate(singleUnitRate)} ${targetCurrency} vía ${providerName})`,
    )
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => setIsInverseShown((isShown) => !isShown)}
          aria-label={`Tipo de cambio ${rateLabel}. Pulsar para ver el inverso`}
          className="group flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-full bg-sunken px-4 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-line"
        >
          <span className="font-display tabular-nums">{rateLabel}</span>
          <ArrowLeftRight className="h-3.5 w-3.5 text-ink-3 group-hover:text-ink" aria-hidden="true" />
        </button>
        <p className="flex items-center gap-1.5 pl-1 text-xs text-ink-3">
          <ShieldCheck className="h-3.5 w-3.5 text-up" aria-hidden="true" />
          Tasa media de mercado · vía {providerName}
        </p>
      </div>

      <button
        type="button"
        onClick={handleCopyQuote}
        aria-live="polite"
        className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-sm font-semibold text-ink transition-colors duration-200 hover:border-ink"
      >
        {isCopied && <Check className="h-4 w-4 text-up" aria-hidden="true" />}
        {hasCopyFailed && <TriangleAlert className="h-4 w-4 text-down" aria-hidden="true" />}
        {!isCopied && !hasCopyFailed && <Copy className="h-4 w-4" aria-hidden="true" />}
        {copyButtonLabel}
      </button>
    </div>
  )
}

export default RateSummary
