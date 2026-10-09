"use client"

import React, { useState, useMemo } from 'react'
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
import { Search, ArrowUpDown, Globe2, Sparkles, ArrowRight } from 'lucide-react'

export interface RatesTableProps {
  rates: Record<string, number>
  base?: string
  className?: string
}

const ITEMS_PER_PAGE = 10

const LATAM_CODES = new Set([
  'MXN', 'BRL', 'COP', 'ARS', 'CLP', 'PEN', 'UYU', 'PYG', 'BOB', 'VES',
  'CRC', 'GTQ', 'HNL', 'NIO', 'PAB', 'DOP', 'CUP', 'HTG', 'JMD', 'TTD', 'SVC', 'BZD', 'GYD', 'SRD', 'BSD', 'BBD'
])

const G10_CODES = new Set(['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'SEK', 'NOK', 'NZD'])

const RatesTable: React.FC<RatesTableProps> = ({
  rates,
  base = DEFAULT_BASE_CURRENCY,
  className = '',
}) => {
  const sourceCurrency = useConverterStore((state) => state.sourceCurrency)
  const setTargetCurrency = useConverterStore((state) => state.setTargetCurrency)
  const setSourceCurrency = useConverterStore((state) => state.setSourceCurrency)

  const [filterQuery, setFilterQuery] = useState<string>('')
  const [regionFilter, setRegionFilter] = useState<'all' | 'latam' | 'g10'>('all')
  const [currentPage, setCurrentPage] = useState<number>(1)

  const handleFilterChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setFilterQuery(event.target.value)
    setCurrentPage(1)
  }

  const handleRegionChange = (region: 'all' | 'latam' | 'g10') => {
    setRegionFilter(region)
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

  const handleSetAsBase = (currencyCode: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setSourceCurrency(currencyCode)
  }

  const filteredCurrencies = useMemo((): CurrencyInfo[] => {
    let list = CURRENCY_INFO_LIST

    if (regionFilter === 'latam') {
      list = list.filter((c) => LATAM_CODES.has(c.code))
    } else if (regionFilter === 'g10') {
      list = list.filter((c) => G10_CODES.has(c.code))
    }

    const q = filterQuery.trim().toLowerCase()
    if (!q) {
      return [...list]
    }

    return list.filter(
      (c: CurrencyInfo): boolean =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    )
  }, [filterQuery, regionFilter])

  const totalItems = filteredCurrencies.length
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)

  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, totalItems)
  const paginatedCurrencies = filteredCurrencies.slice(startIndex, endIndex)

  return (
    <section id="rates-table" className={`w-full ${className}`}>
      {/* Header section with search & regional tabs */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-indigo-400 border border-indigo-500/20">
            <Globe2 className="h-3 w-3" />
            <span>Matriz de Cotizaciones Globales</span>
          </div>
          <h3 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {UI_TEXTS.ratesTableTitle}
          </h3>
          <p className="mt-1 text-xs text-[var(--gp-ink-2)] sm:text-sm">
            Cotizaciones de referencia relativas a la moneda base seleccionada: <strong className="text-indigo-400 font-semibold">{sourceCurrency}</strong>
          </p>
        </div>

        {/* Search input with sleek design */}
        <div className="w-full md:w-80">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--gp-ink-3)]" />
            <input
              type="search"
              value={filterQuery}
              onChange={handleFilterChange}
              placeholder="Buscar por divisa, país..."
              className="h-[46px] w-full rounded-2xl border border-[var(--gp-line)] bg-[var(--gp-surface)] pl-10 pr-4 text-xs text-white placeholder-[var(--gp-ink-placeholder)] transition-all hover:border-[var(--gp-line-strong)] focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>
      </div>

      {/* Regional filter pills */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleRegionChange('all')}
          className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
            regionFilter === 'all'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-[var(--gp-line)] bg-[var(--gp-surface)] text-[var(--gp-ink-2)] hover:border-indigo-500/40 hover:text-white'
          }`}
        >
          Todas las divisas ({CURRENCY_INFO_LIST.length})
        </button>
        <button
          type="button"
          onClick={() => handleRegionChange('latam')}
          className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
            regionFilter === 'latam'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-[var(--gp-line)] bg-[var(--gp-surface)] text-[var(--gp-ink-2)] hover:border-indigo-500/40 hover:text-white'
          }`}
        >
          Latinoamérica ({CURRENCY_INFO_LIST.filter(c => LATAM_CODES.has(c.code)).length})
        </button>
        <button
          type="button"
          onClick={() => handleRegionChange('g10')}
          className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
            regionFilter === 'g10'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-[var(--gp-line)] bg-[var(--gp-surface)] text-[var(--gp-ink-2)] hover:border-indigo-500/40 hover:text-white'
          }`}
        >
          G10 / Reservas
        </button>
      </div>

      {/* Table Container */}
      <div className="mt-4 overflow-hidden rounded-[24px] border border-[var(--gp-line)] bg-gradient-to-b from-[#0e1422] to-[#07090e] shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--gp-line)] bg-[#07090e]/80 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--gp-ink-3)]">
              <tr>
                <th scope="col" className="px-5 py-4">
                  {UI_TEXTS.tableColCurrency}
                </th>
                <th scope="col" className="px-5 py-4">
                  {UI_TEXTS.tableColName}
                </th>
                <th scope="col" className="px-5 py-4">
                  Cotización (1 {sourceCurrency})
                </th>
                <th scope="col" className="px-5 py-4">
                  Inversa (1 Divisa)
                </th>
                <th scope="col" className="px-5 py-4 text-right">
                  Acción
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--gp-line)]/50">
              {paginatedCurrencies.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm text-[var(--gp-ink-3)]">
                    <p>No se encontraron divisas para &ldquo;{filterQuery}&rdquo;.</p>
                    <button
                      type="button"
                      onClick={() => { setFilterQuery(''); setRegionFilter('all'); }}
                      className="mt-2 text-xs font-semibold text-indigo-400 hover:underline"
                    >
                      Limpiar búsqueda
                    </button>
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
                      className={`group cursor-pointer transition-colors ${
                        isCurrentBase
                          ? 'bg-indigo-500/10'
                          : 'hover:bg-[var(--gp-elevated)]/60'
                      }`}
                    >
                      {/* Currency Flag & Code */}
                      <td className="px-5 py-4 font-bold">
                        <div className="flex items-center gap-3">
                          <FlagIcon countryCode={item.flag} alt={item.name} size="md" />
                          <div className="flex flex-col">
                            <span className="font-display text-sm font-bold text-white group-hover:text-indigo-200">
                              {item.code}
                            </span>
                            <span className="text-[11px] text-[var(--gp-ink-3)] font-normal">
                              {item.symbol}
                            </span>
                          </div>
                          {isCurrentBase && (
                            <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                              BASE
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Name & Country */}
                      <td className="px-5 py-4">
                        <div className="font-medium text-white group-hover:text-indigo-100">{item.name}</div>
                        <div className="text-xs text-[var(--gp-ink-3)]">{item.country}</div>
                      </td>

                      {/* Direct Rate */}
                      <td className="px-5 py-4 font-display font-semibold tabular-nums text-white">
                        {formatExchangeRate(rate)}{' '}
                        <span className="text-xs font-normal text-indigo-400">{item.code}</span>
                      </td>

                      {/* Inverse Rate */}
                      <td className="px-5 py-4 font-display font-medium tabular-nums text-[var(--gp-ink-2)]">
                        {formatExchangeRate(inverseRate)}{' '}
                        <span className="text-xs font-normal text-[var(--gp-ink-3)]">{sourceCurrency}</span>
                      </td>

                      {/* Action Button */}
                      <td className="px-5 py-4 text-right">
                        {isCurrentBase ? (
                          <span className="text-[11px] font-semibold text-indigo-400">
                            Base actual
                          </span>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={(e) => handleSetAsBase(item.code, e)}
                              className="rounded-lg border border-[var(--gp-line)] bg-[var(--gp-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--gp-ink-3)] opacity-0 group-hover:opacity-100 hover:border-indigo-500 hover:text-white transition-all"
                              title={`Establecer ${item.code} como moneda base`}
                            >
                              Fijar base
                            </button>
                            <span className="flex items-center gap-1 rounded-lg bg-indigo-600/10 px-2.5 py-1 text-xs font-semibold text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                              Convertir <ArrowRight className="h-3 w-3" />
                            </span>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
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
