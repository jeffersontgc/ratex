"use client"

import React from 'react'
import Select, { type SingleValue } from 'react-select'
import { CURRENCY_INFO_LIST, type CurrencyInfo } from '../utils/data'
import FlagIcon from './FlagIcon'
import { useIsClient } from '../hooks/useIsClient'
import {
  CURRENCY_OPTIONS,
  currencySelectStyles,
  filterCurrencyOption,
  findCurrencyOption,
  type CurrencyOption,
} from './CurrencySelect.helpers'

export interface CurrencySelectProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  isLabelHidden?: boolean
}

export type { CurrencyOption }

const renderOptionLabel = (
  option: CurrencyOption,
  { context }: { context: 'menu' | 'value' },
): React.ReactNode => {
  if (context === 'value') {
    return (
      <span className="flex min-w-0 items-center gap-2">
        <FlagIcon countryCode={option.currency.flag} alt={option.currency.country} size="md" className="rounded-full !h-6 !w-6" />
        <span className="font-display text-lg font-semibold text-ink">{option.currency.code}</span>
      </span>
    )
  }

  return (
    <span className="flex w-full items-center justify-between gap-3">
      <span className="flex min-w-0 items-center gap-2.5">
        <FlagIcon countryCode={option.currency.flag} alt={option.currency.country} size="sm" className="rounded-full !h-5 !w-5" />
        <span className="font-display font-semibold text-ink">{option.currency.code}</span>
        <span className="truncate text-sm text-ink-3">{option.currency.name}</span>
      </span>
      <span className="shrink-0 text-xs font-medium text-ink-3">{option.currency.symbol}</span>
    </span>
  )
}

const FALLBACK_CURRENCY: CurrencyInfo | undefined = CURRENCY_INFO_LIST[0]

const CurrencySelect = ({
  id,
  label,
  value,
  onChange,
  disabled = false,
  isLabelHidden = false,
}: CurrencySelectProps): React.JSX.Element => {
  // react-select genera ids distintos en servidor y cliente: se monta solo en cliente
  const isMounted = useIsClient()

  const selectedOption = findCurrencyOption(value)

  const handleChange = (newValue: SingleValue<CurrencyOption>): void => {
    if (newValue) onChange(newValue.value)
  }

  const placeholderCurrency = selectedOption?.currency ?? FALLBACK_CURRENCY

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className={isLabelHidden ? 'sr-only' : 'text-xs font-medium text-ink-3'}
      >
        {label}
      </label>

      {isMounted ? (
        <Select<CurrencyOption, false>
          instanceId={id}
          inputId={id}
          isDisabled={disabled}
          value={selectedOption}
          options={CURRENCY_OPTIONS}
          onChange={handleChange}
          styles={currencySelectStyles}
          filterOption={filterCurrencyOption}
          formatOptionLabel={renderOptionLabel}
          isSearchable
          placeholder="Buscar divisa…"
          noOptionsMessage={() => 'Sin resultados'}
        />
      ) : (
        <div className="flex h-12 w-full items-center gap-2 rounded-full border border-line-strong bg-surface px-3">
          {placeholderCurrency && (
            <>
              <FlagIcon
                countryCode={placeholderCurrency.flag}
                alt={placeholderCurrency.country}
                size="md"
                className="rounded-full !h-6 !w-6"
              />
              <span className="font-display text-lg font-semibold text-ink">{placeholderCurrency.code}</span>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default CurrencySelect
