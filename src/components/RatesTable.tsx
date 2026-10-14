"use client"

import React, { useMemo, useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { useConverterStore } from '../store/useConverterStore'
import { DEFAULT_BASE_CURRENCY, RATES_TABLE_PAGE_SIZE } from '../utils/constants'
import {
  CURRENCY_INFO_LIST,
  G10_CURRENCY_CODES,
  LATAM_CURRENCY_CODES,
  REGION_FILTER_OPTIONS,
  UI_TEXTS,
  type CurrencyInfo,
  type RegionFilter,
} from '../utils/data'
import { calculateInverseRate, formatExchangeRate, getSingleRate, scrollToConverter } from '../utils/util'
import FlagIcon from './FlagIcon'
import Pagination from './utils/pagination'
import SectionHeading from './SectionHeading'
import SegmentedControl from './SegmentedControl'

export interface RatesTableProps {
  rates: Record<string, number>
  base?: string
  className?: string
}

const filterCurrencies = (region: RegionFilter, query: string): CurrencyInfo[] => {
  const normalizedQuery = query.trim().toLowerCase()

  return CURRENCY_INFO_LIST.filter((currency) => {
    if (region === 'latam' && !LATAM_CURRENCY_CODES.has(currency.code)) return false
    if (region === 'g10' && !G10_CURRENCY_CODES.has(currency.code)) return false
    if (!normalizedQuery) return true
    return [currency.code, currency.name, currency.country].some((field) =>
      field.toLowerCase().includes(normalizedQuery),
    )
  })
}

const RatesTable = ({
  rates,
  base = DEFAULT_BASE_CURRENCY,
  className = '',
}: RatesTableProps): React.JSX.Element => {
  const sourceCurrency = useConverterStore((state) => state.sourceCurrency)
  const setTargetCurrency = useConverterStore((state) => state.setTargetCurrency)
  const setSourceCurrency = useConverterStore((state) => state.setSourceCurrency)

  const [filterQuery, setFilterQuery] = useState<string>('')
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all')
  const [currentPage, setCurrentPage] = useState<number>(1)

  const filteredCurrencies = useMemo(
    () => filterCurrencies(regionFilter, filterQuery),
    [regionFilter, filterQuery],
  )

  const totalItems = filteredCurrencies.length
  const totalPages = Math.max(1, Math.ceil(totalItems / RATES_TABLE_PAGE_SIZE))
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)
  const startIndex = (safeCurrentPage - 1) * RATES_TABLE_PAGE_SIZE
  const endIndex = Math.min(startIndex + RATES_TABLE_PAGE_SIZE, totalItems)
  const paginatedCurrencies = filteredCurrencies.slice(startIndex, endIndex)

  const handleFilterChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setFilterQuery(event.target.value)
    setCurrentPage(1)
  }

  const handleRegionChange = (region: RegionFilter): void => {
    setRegionFilter(region)
    setCurrentPage(1)
  }

  const handleResetFilters = (): void => {
    setFilterQuery('')
    setRegionFilter('all')
  }

  const handleConvertTo = (currencyCode: string): void => {
    setTargetCurrency(currencyCode)
    scrollToConverter()
  }

  return (
    <section id="rates-table" aria-labelledby="rates-table-title" className={`scroll-mt-24 ${className}`}>
      <SectionHeading
        id="rates-table-title"
        index="03"
        eyebrow="Todas las divisas"
        title={UI_TEXTS.ratesTableTitle}
        description={
          <>
            Valor de 1 <strong className="font-semibold text-ink">{sourceCurrency}</strong> frente a cada moneda.
          </>
        }
      >
        <div className="relative w-full md:w-80">
          <label htmlFor="rates-search" className="sr-only">
            Buscar divisa o país
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
          <input
            id="rates-search"
            type="search"
            value={filterQuery}
            onChange={handleFilterChange}
            placeholder="Buscar divisa o país…"
            className="h-12 w-full rounded-full border border-line-strong bg-surface pl-11 pr-4 text-base text-ink placeholder:text-ink-3 transition-colors hover:border-ink focus:border-forest focus:outline-none focus:ring-4 focus:ring-lime md:text-sm"
          />
        </div>
      </SectionHeading>

      <div className="no-scrollbar -mx-4 mt-5 overflow-x-auto px-4 md:mx-0 md:px-0">
        <SegmentedControl label="Región" options={REGION_FILTER_OPTIONS} value={regionFilter} onChange={handleRegionChange} />
      </div>

      <div className="tile mt-4 overflow-hidden">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Tipos de cambio respecto a {sourceCurrency}</caption>
          <thead className="border-b border-line bg-sunken text-xs font-medium text-ink-3">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium sm:px-6">{UI_TEXTS.tableColCurrency}</th>
              <th scope="col" className="hidden px-6 py-3 font-medium md:table-cell">{UI_TEXTS.tableColName}</th>
              <th scope="col" className="px-4 py-3 text-right font-medium sm:px-6">1 {sourceCurrency} =</th>
              <th scope="col" className="hidden px-6 py-3 text-right font-medium sm:table-cell">Inversa</th>
              <th scope="col" className="w-0 px-4 py-3 sm:px-6"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {paginatedCurrencies.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-14 text-center text-ink-3">
                  <p>No hay divisas que coincidan con &ldquo;{filterQuery}&rdquo;.</p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-3 min-h-11 cursor-pointer rounded-full border border-line-strong px-5 text-sm font-semibold text-ink hover:border-ink"
                  >
                    Limpiar filtros
                  </button>
                </td>
              </tr>
            )}

            {paginatedCurrencies.map((currency) => {
              const rate = getSingleRate(sourceCurrency, currency.code, rates, base)
              const isCurrentBase = currency.code === sourceCurrency

              return (
                <tr key={currency.code} className={isCurrentBase ? 'bg-lime-soft' : 'transition-colors hover:bg-paper'}>
                  <td className="px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-3">
                      <FlagIcon countryCode={currency.flag} alt={currency.name} size="md" className="!h-8 !w-8 rounded-full" />
                      <div className="min-w-0">
                        <p className="font-display font-semibold text-ink">{currency.code}</p>
                        <p className="max-w-[9rem] truncate text-xs text-ink-3 md:hidden">{currency.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-6 py-3 md:table-cell">
                    <p className="text-ink">{currency.name}</p>
                    <p className="text-xs text-ink-3">{currency.country}</p>
                  </td>
                  <td className="font-display px-4 py-3 text-right text-base font-semibold tabular-nums text-ink sm:px-6">
                    {formatExchangeRate(rate)}
                  </td>
                  <td className="hidden px-6 py-3 text-right tabular-nums text-ink-3 sm:table-cell">
                    {formatExchangeRate(calculateInverseRate(rate))}
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    {isCurrentBase ? (
                      <span className="whitespace-nowrap rounded-full bg-forest px-3 py-1 text-xs font-semibold text-lime">Base</span>
                    ) : (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSourceCurrency(currency.code)}
                          className="hidden min-h-9 cursor-pointer whitespace-nowrap rounded-full px-3 text-xs font-medium text-ink-3 transition-colors hover:bg-sunken hover:text-ink lg:block"
                        >
                          Usar como base
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConvertTo(currency.code)}
                          aria-label={`Convertir ${sourceCurrency} a ${currency.code}`}
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-sunken text-ink transition-colors hover:bg-lime"
                        >
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {totalItems > 0 && (
          <Pagination
            currentPage={safeCurrentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            startIndex={startIndex + 1}
            endIndex={endIndex}
            onPageChange={setCurrentPage}
            itemLabel="divisas"
          />
        )}
      </div>
    </section>
  )
}

export default RatesTable
