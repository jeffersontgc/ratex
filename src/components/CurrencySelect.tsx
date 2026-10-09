"use client"

import React from 'react'
import Select, { type SingleValue, type StylesConfig } from 'react-select'
import { CURRENCY_INFO_LIST, type CurrencyInfo } from '../utils/data'
import FlagIcon from './FlagIcon'

export interface CurrencySelectProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export interface CurrencyOption {
  value: string
  label: string
  currency: CurrencyInfo
}

const OPTIONS: CurrencyOption[] = CURRENCY_INFO_LIST.map((currency) => ({
  value: currency.code,
  label: `${currency.code} - ${currency.name} (${currency.symbol})`,
  currency,
}))

// GoalsPay Tokens for React-Select
const customStyles: StylesConfig<CurrencyOption, false> = {
  control: (base, state) => ({
    ...base,
    backgroundColor: '#111827', // --gp-surface
    borderColor: state.isFocused ? '#7b93ff' : '#273142', // --gp-link : --gp-line
    borderRadius: '14px', // radius-control
    minHeight: '52px',
    paddingLeft: '4px',
    boxShadow: state.isFocused ? '0 0 0 2px rgba(123, 147, 255, 0.25)' : 'none',
    '&:hover': {
      borderColor: state.isFocused ? '#7b93ff' : '#3a4658',
    },
    cursor: state.isDisabled ? 'not-allowed' : 'pointer',
    opacity: state.isDisabled ? 0.5 : 1,
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
  }),
  valueContainer: (base) => ({
    ...base,
    padding: '2px 10px',
  }),
  singleValue: (base) => ({
    ...base,
    color: '#f6f8fb', // --gp-ink
    margin: 0,
  }),
  input: (base) => ({
    ...base,
    color: '#f6f8fb',
    margin: 0,
    padding: 0,
    fontFamily: 'var(--font-dm-sans), sans-serif',
  }),
  placeholder: (base) => ({
    ...base,
    color: '#8a96a8', // --gp-ink-placeholder
    fontSize: '0.875rem',
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: '#111827', // --gp-surface
    border: '1px solid #273142', // --gp-line
    borderRadius: '14px',
    boxShadow: '0 12px 32px -8px rgba(0, 0, 0, 0.5)',
    padding: '6px',
    zIndex: 60,
    overflow: 'hidden',
  }),
  menuList: (base) => ({
    ...base,
    maxHeight: '260px',
    padding: '2px 0',
    '&::-webkit-scrollbar': {
      width: '6px',
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: '#273142',
      borderRadius: '999px',
    },
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? '#1e2a5a' // --gp-tag-blue
      : state.isFocused
      ? '#1f2937' // --gp-elevated
      : 'transparent',
    color: state.isSelected ? '#7b93ff' : '#f6f8fb',
    borderRadius: '10px',
    margin: '2px 2px',
    width: 'calc(100% - 4px)',
    cursor: 'pointer',
    padding: '8px 12px',
    fontFamily: 'var(--font-dm-sans), sans-serif',
    transition: 'background-color 0.12s ease',
  }),
  indicatorSeparator: () => ({
    display: 'none',
  }),
  dropdownIndicator: (base, state) => ({
    ...base,
    color: state.isFocused ? '#7b93ff' : '#8a96a8',
    padding: '8px 12px',
    '&:hover': {
      color: '#f6f8fb',
    },
    transition: 'color 0.15s ease',
  }),
  noOptionsMessage: (base) => ({
    ...base,
    color: '#8a96a8',
    fontSize: '0.875rem',
    padding: '12px',
  }),
}

const CurrencySelect = ({
  id,
  label,
  value,
  onChange,
  disabled = false,
}: CurrencySelectProps): React.JSX.Element => {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const defaultCurrency = CURRENCY_INFO_LIST[0]
  const selectedOption: CurrencyOption =
    OPTIONS.find((opt) => opt.value === value) ?? {
      value: defaultCurrency?.code ?? 'USD',
      label: `${defaultCurrency?.code ?? 'USD'} - ${defaultCurrency?.name ?? 'US Dollar'}`,
      currency: defaultCurrency ?? {
        code: 'USD',
        name: 'Dólar Estadounidense',
        symbol: '$',
        flag: 'us',
        country: 'Estados Unidos',
      },
    }

  const handleChange = (newValue: SingleValue<CurrencyOption>): void => {
    if (newValue) {
      onChange(newValue.value)
    }
  }

  // Búsqueda inteligente: filtra por código, país o nombre
  const filterOption = (
    candidate: { label: string; value: string; data: CurrencyOption },
    input: string
  ): boolean => {
    if (!input) return true
    const query = input.toLowerCase().trim()
    const { currency } = candidate.data
    return (
      currency.code.toLowerCase().includes(query) ||
      currency.name.toLowerCase().includes(query) ||
      currency.country.toLowerCase().includes(query) ||
      currency.symbol.toLowerCase().includes(query)
    )
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--gp-ink-2)]"
      >
        {label}
      </label>

      {mounted ? (
        <Select<CurrencyOption, false>
          instanceId={id}
          inputId={id}
          isDisabled={disabled}
          value={selectedOption}
          options={OPTIONS}
          onChange={handleChange}
          styles={customStyles}
          filterOption={filterOption}
          isSearchable
          formatOptionLabel={(option, { context }) => {
            if (context === 'value') {
              return (
                <div className="flex items-center gap-2.5 min-w-0">
                  <FlagIcon
                    countryCode={option.currency.flag}
                    alt={option.currency.country}
                    size="md"
                  />
                  <span className="font-display font-bold text-sm text-[var(--gp-ink)]">
                    {option.currency.code}
                  </span>
                  <span className="hidden sm:inline text-xs text-[var(--gp-ink-2)] truncate max-w-[130px]">
                    · {option.currency.name}
                  </span>
                  <span className="text-xs font-semibold text-[var(--gp-ink-3)] shrink-0">
                    ({option.currency.symbol})
                  </span>
                </div>
              )
            }

            return (
              <div className="flex items-center justify-between w-full py-0.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FlagIcon
                    countryCode={option.currency.flag}
                    alt={option.currency.country}
                    size="sm"
                  />
                  <span className="font-display font-semibold text-sm text-[var(--gp-ink)]">
                    {option.currency.code}
                  </span>
                  <span className="text-xs text-[var(--gp-ink-2)] truncate max-w-[140px] sm:max-w-[180px]">
                    · {option.currency.name}
                  </span>
                </div>
                <span className="text-xs font-semibold text-[var(--gp-ink-3)] shrink-0 ml-2">
                  {option.currency.symbol}
                </span>
              </div>
            )
          }}
          placeholder="Seleccionar divisa..."
          noOptionsMessage={() => 'No se encontraron resultados'}
        />
      ) : (
        <div className="flex h-[52px] w-full items-center justify-between rounded-[14px] border border-[var(--gp-line)] bg-[var(--gp-surface)] px-3.5 py-2 text-sm text-[var(--gp-ink)]">
          <div className="flex items-center gap-2.5">
            <FlagIcon
              countryCode={selectedOption.currency.flag}
              alt={selectedOption.currency.country}
              size="md"
            />
            <span className="font-display font-bold">{selectedOption.currency.code}</span>
            <span className="hidden sm:inline text-xs text-[var(--gp-ink-2)]">
              · {selectedOption.currency.name}
            </span>
          </div>
          <svg className="h-4 w-4 text-[var(--gp-ink-3)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      )}
    </div>
  )
}

export default CurrencySelect
