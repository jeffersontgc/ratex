"use client"

import React from 'react'
import { useConverterStore } from '../store/useConverterStore'
import { DEFAULT_BASE_CURRENCY } from '../utils/constants'
import { CURRENCY_INFO_LIST, CurrencyInfo, UI_TEXTS } from '../utils/data'
import {
  calculateInverseRate,
  formatExchangeRate,
  getSingleRate,
} from '../utils/util'
import FlagIcon from './FlagIcon'
import Pagination from './utils/pagination'

export interface RatesTableProps {
  rates: Record<string, number>
  base?: string
  className?: string
}

const ITEMS_PER_PAGE = 9

const RatesTable = ({
  rates,
  base = DEFAULT_BASE_CURRENCY,
  className = '',
}: RatesTableProps): React.JSX.Element => {
  const sourceCurrency = useConverterStore((state) => state.sourceCurrency)
  const setTargetCurrency = useConverterStore((state) => state.setTargetCurrency)
  const [filterQuery, setFilterQuery] = React.useState<string>('')
  const [currentPage, setCurrentPage] = React.useState<number>(1)

  const handleFilterChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setFilterQuery(event.target.value)
    setCurrentPage(1)
  }

  const handleRowClick = (currencyCode: string): void => {
    if (currencyCode !== sourceCurrency) {
      setTargetCurrency(currencyCode)
      if (typeof window !== 'undefined') {
        const converterElement = document.getElementById('converter')
        if (converterElement) {
          converterElement.scrollIntoView({ behavior: 'smooth' })
        }
      }
    }
  }

  const filteredCurrencies = React.useMemo((): CurrencyInfo[] => {
    const q = filterQuery.trim().toLowerCase()
    if (!q) {
      return [...CURRENCY_INFO_LIST]
    }
    return CURRENCY_INFO_LIST.filter(
      (c: CurrencyInfo): boolean =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    )
  }, [filterQuery])

  const totalItems = filteredCurrencies.length
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)

  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, totalItems)
  const paginatedCurrencies = filteredCurrencies.slice(startIndex, endIndex)

  return (
    <section id="rates-table" className={`w-full ${className}`}>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--gp-link)]">
            03 · Cotizaciones de Referencia
          </div>
          <h3 className="font-display mt-1 text-xl font-bold tracking-tight text-[var(--gp-ink)] sm:text-2xl">
            {UI_TEXTS.ratesTableTitle}
          </h3>
          <p className="mt-1 text-xs text-[var(--gp-ink-2)] sm:text-sm">
            {UI_TEXTS.ratesTableSubtitle} ({sourceCurrency})
          </p>
        </div>

        <div className="w-full md:w-80">
          <input
            type="search"
            value={filterQuery}
            onChange={handleFilterChange}
            placeholder="Buscar por divisa, país o nombre..."
            className="h-[44px] w-full rounded-[14px] border border-[var(--gp-line)] bg-[var(--gp-surface)] px-4 text-xs text-[var(--gp-ink)] placeholder-[var(--gp-ink-placeholder)] transition-colors hover:border-[var(--gp-line-strong)] focus:border-[var(--gp-link)] focus:outline-none focus:ring-2 focus:ring-[#7B93FF]/20"
          />
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-[20px] border border-[var(--gp-line)] bg-[var(--gp-surface)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--gp-line)] bg-[var(--gp-canvas)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--gp-ink-3)]">
              <tr>
                <th scope="col" className="px-5 py-3.5">
                  {UI_TEXTS.tableColCurrency}
                </th>
                <th scope="col" className="px-5 py-3.5">
                  {UI_TEXTS.tableColName}
                </th>
                <th scope="col" className="px-5 py-3.5">
                  {UI_TEXTS.tableColRate} (1 {sourceCurrency})
                </th>
                <th scope="col" className="px-5 py-3.5">
                  {UI_TEXTS.tableColInverse}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--gp-line)]">
              {paginatedCurrencies.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-sm text-[var(--gp-ink-3)]">
                    No se encontraron divisas que coincidan con &ldquo;{filterQuery}&rdquo;.
                  </td>
                </tr>
              ) : (
                paginatedCurrencies.map((item: CurrencyInfo): React.JSX.Element => {
                  const rate = getSingleRate(sourceCurrency, item.code, rates, base)
                  const inverseRate = calculateInverseRate(rate)
                  const isCurrentBase = item.code === sourceCurrency

                  return (
                    <tr
                      key={item.code}
                      onClick={(): void => handleRowClick(item.code)}
                      className={`cursor-pointer transition-colors ${
                        isCurrentBase
                          ? 'bg-[var(--gp-tag-blue)]/50'
                          : 'hover:bg-[var(--gp-elevated)]'
                      }`}
                    >
                      <td className="px-5 py-3.5 font-bold">
                        <div className="flex items-center gap-2.5">
                          <FlagIcon countryCode={item.flag} alt={item.name} size="md" />
                          <span className="font-display text-[var(--gp-ink)]">{item.code}</span>
                          {isCurrentBase && (
                            <span className="rounded-[6px] bg-[var(--gp-primary)] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              BASE
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[var(--gp-ink-2)]">
                        <div className="font-medium text-[var(--gp-ink)]">{item.name}</div>
                        <div className="text-xs text-[var(--gp-ink-3)]">{item.country}</div>
                      </td>
                      <td className="px-5 py-3.5 font-display font-semibold tabular-nums text-[var(--gp-ink)]">
                        {formatExchangeRate(rate)}{' '}
                        <span className="text-xs font-normal text-[var(--gp-ink-3)]">{item.symbol}</span>
                      </td>
                      <td className="px-5 py-3.5 font-display font-medium tabular-nums text-[var(--gp-ink-2)]">
                        {formatExchangeRate(inverseRate)}{' '}
                        <span className="text-xs font-normal text-[var(--gp-ink-3)]">{sourceCurrency}</span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Barra de Paginación */}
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
