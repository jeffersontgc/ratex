import type { StylesConfig } from 'react-select'
import { CURRENCY_INFO_LIST, type CurrencyInfo } from '../utils/data'

export interface CurrencyOption {
  value: string
  label: string
  currency: CurrencyInfo
}

export const CURRENCY_OPTIONS: CurrencyOption[] = CURRENCY_INFO_LIST.map((currency) => ({
  value: currency.code,
  label: `${currency.code} - ${currency.name} (${currency.symbol})`,
  currency,
}))

export const findCurrencyOption = (code: string): CurrencyOption | undefined =>
  CURRENCY_OPTIONS.find((option) => option.value === code)

// Búsqueda por código, nombre, país o símbolo
export const filterCurrencyOption = (
  candidate: { data: CurrencyOption },
  input: string,
): boolean => {
  const query = input.toLowerCase().trim()
  if (!query) return true

  const { currency } = candidate.data
  return [currency.code, currency.name, currency.country, currency.symbol].some((field) =>
    field.toLowerCase().includes(query),
  )
}

// react-select no lee clases de Tailwind: los estilos referencian los tokens CSS del tema
export const currencySelectStyles: StylesConfig<CurrencyOption, false> = {
  control: (base, state) => ({
    ...base,
    backgroundColor: 'var(--rx-surface)',
    borderColor: state.isFocused ? 'var(--rx-forest)' : 'var(--rx-line-strong)',
    borderRadius: '999px',
    minHeight: '48px',
    paddingLeft: '4px',
    boxShadow: state.isFocused ? '0 0 0 3px var(--rx-lime)' : 'none',
    cursor: state.isDisabled ? 'not-allowed' : 'pointer',
    opacity: state.isDisabled ? 0.5 : 1,
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
    '&:hover': { borderColor: 'var(--rx-ink)' },
  }),
  valueContainer: (base) => ({ ...base, padding: '2px 6px' }),
  singleValue: (base) => ({ ...base, color: 'var(--rx-ink)', margin: 0 }),
  input: (base) => ({ ...base, color: 'var(--rx-ink)', margin: 0, padding: 0 }),
  placeholder: (base) => ({ ...base, color: 'var(--rx-ink-3)', fontSize: '0.875rem' }),
  menu: (base) => ({
    ...base,
    right: 0,
    left: 'auto',
    width: 'max(100%, 18rem)',
    backgroundColor: 'var(--rx-surface)',
    border: '1px solid var(--rx-line)',
    borderRadius: '20px',
    boxShadow: '0 24px 48px -16px rgba(14, 26, 23, 0.28)',
    padding: '6px',
    zIndex: 70,
    overflow: 'hidden',
  }),
  menuList: (base) => ({ ...base, maxHeight: '300px', padding: 0 }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? 'var(--rx-lime-soft)'
      : state.isFocused
        ? 'var(--rx-sunken)'
        : 'transparent',
    color: 'var(--rx-ink)',
    borderRadius: '12px',
    cursor: 'pointer',
    padding: '10px 12px',
    '&:active': { backgroundColor: 'var(--rx-lime-soft)' },
  }),
  indicatorSeparator: () => ({ display: 'none' }),
  dropdownIndicator: (base, state) => ({
    ...base,
    color: state.isFocused ? 'var(--rx-ink)' : 'var(--rx-ink-3)',
    padding: '8px 12px 8px 4px',
    '&:hover': { color: 'var(--rx-ink)' },
  }),
  noOptionsMessage: (base) => ({ ...base, color: 'var(--rx-ink-3)', fontSize: '0.875rem' }),
}
