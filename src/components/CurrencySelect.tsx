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

// Aurora-themed React-Select styles
const customStyles: StylesConfig<CurrencyOption, false> = {
  control: (base, state) => ({
    ...base,
    backgroundColor: 'rgba(3, 7, 17, 0.8)', // --au-void with opacity
    borderColor: state.isFocused ? '#8b5cf6' : 'rgba(255, 255, 255, 0.08)',
    borderRadius: '16px',
    minHeight: '56px',
    paddingLeft: '4px',
    boxShadow: state.isFocused
      ? '0 0 0 3px rgba(139, 92, 246, 0.2), 0 0 30px -10px rgba(139, 92, 246, 0.15)'
      : 'none',
    '&:hover': {
      borderColor: state.isFocused ? '#8b5cf6' : 'rgba(255, 255, 255, 0.14)',
    },
    cursor: state.isDisabled ? 'not-allowed' : 'pointer',
    opacity: state.isDisabled ? 0.5 : 1,
    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
    backdropFilter: 'blur(12px)',
  }),
  valueContainer: (base) => ({
    ...base,
    padding: '2px 10px',
  }),
  singleValue: (base) => ({
    ...base,
    color: '#f1f5f9',
    margin: 0,
  }),
  input: (base) => ({
    ...base,
    color: '#f1f5f9',
    margin: 0,
    padding: 0,
    fontFamily: 'var(--font-dm-sans), sans-serif',
  }),
  placeholder: (base) => ({
    ...base,
    color: '#475569',
    fontSize: '0.875rem',
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: 'rgba(10, 18, 40, 0.95)',
    border: '1px solid rgba(139, 92, 246, 0.15)',
    borderRadius: '20px',
    boxShadow: '0 24px 60px -15px rgba(0, 0, 0, 0.8), 0 0 40px -15px rgba(139, 92, 246, 0.1)',
    padding: '6px',
    zIndex: 70,
    overflow: 'hidden',
    backdropFilter: 'blur(20px)',
  }),
  menuList: (base) => ({
    ...base,
    maxHeight: '280px',
    padding: '2px 0',
    '&::-webkit-scrollbar': {
      width: '5px',
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: 'rgba(139, 92, 246, 0.25)',
      borderRadius: '999px',
    },
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? 'rgba(139, 92, 246, 0.2)'
      : state.isFocused
      ? 'rgba(139, 92, 246, 0.08)'
      : 'transparent',
    color: state.isSelected ? '#c4b5fd' : '#f1f5f9',
    borderRadius: '12px',
    margin: '2px 2px',
    width: 'calc(100% - 4px)',
    cursor: 'pointer',
    padding: '10px 12px',
    fontFamily: 'var(--font-dm-sans), sans-serif',
    transition: 'all 0.15s ease',
  }),
  indicatorSeparator: () => ({
    display: 'none',
  }),
  dropdownIndicator: (base, state) => ({
    ...base,
    color: state.isFocused ? '#a78bfa' : '#64748b',
    padding: '8px 12px',
    '&:hover': {
      color: '#f1f5f9',
    },
    transition: 'color 0.2s ease',
  }),
  noOptionsMessage: (base) => ({
    ...base,
    color: '#64748b',
    fontSize: '0.875rem',
    padding: '12px',
  }),
}

const CurrencySelect: React.FC<CurrencySelectProps> = ({
  id,
  label,
  value,
  onChange,
  disabled = false,
}) => {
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
        className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--au-ink-3)]"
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
                  <span className="font-display font-bold text-base text-white">
                    {option.currency.code}
                  </span>
                  <span className="hidden sm:inline text-xs text-[var(--au-ink-2)] truncate max-w-[130px]">
                    · {option.currency.name}
                  </span>
                  <span className="text-xs font-semibold text-[var(--au-ink-3)] shrink-0">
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
                  <span className="font-display font-semibold text-sm text-white">
                    {option.currency.code}
                  </span>
                  <span className="text-xs text-[var(--au-ink-2)] truncate max-w-[140px] sm:max-w-[180px]">
                    · {option.currency.name}
                  </span>
                </div>
                <span className="text-xs font-semibold text-[var(--au-ink-3)] shrink-0 ml-2">
                  {option.currency.symbol}
                </span>
              </div>
            )
          }}
          placeholder="Seleccionar divisa..."
          noOptionsMessage={() => 'No se encontraron resultados'}
        />
      ) : (
        <div className="flex h-[56px] w-full items-center justify-between rounded-[16px] border border-[var(--au-border)] bg-[rgba(3,7,17,0.8)] px-3.5 py-2 text-sm text-[var(--au-ink)]">
          <div className="flex items-center gap-2.5">
            <FlagIcon
              countryCode={selectedOption.currency.flag}
              alt={selectedOption.currency.country}
              size="md"
            />
            <span className="font-display font-bold">{selectedOption.currency.code}</span>
            <span className="hidden sm:inline text-xs text-[var(--au-ink-2)]">
              · {selectedOption.currency.name}
            </span>
          </div>
          <svg className="h-4 w-4 text-[var(--au-ink-3)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      )}
    </div>
  )
}

export default CurrencySelect
