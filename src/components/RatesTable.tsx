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
import { Search, Globe2, ArrowRight } from 'lucide-react'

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
      {/* ── Header ── */}
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/8 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-400 border border-cyan-500/20">
            <Globe2 className="h-3 w-3" />
            <span>Matriz de Cotizaciones Globales</span>
          </div>
          <h3 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {UI_TEXTS.ratesTableTitle}
          </h3>
          <p className="mt-1.5 text-xs text-[var(--au-ink-2)] sm:text-sm">
            Cotizaciones de referencia relativas a la moneda base seleccionada: <strong className="text-violet-400 font-semibold">{sourceCurrency}</strong>
          </p>
        </div>

        {/* Search */}
        <div className="w-full md:w-80">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--au-ink-3)]" />
            <input
              type="search"
              value={filterQuery}
              onChange={handleFilterChange}
              placeholder="Buscar por divisa, país..."
              className="h-12 w-full rounded-2xl border border-[var(--au-border)] bg-[var(--au-surface)] pl-11 pr-4 text-xs text-white placeholder-[var(--au-ink-placeholder)] backdrop-blur-lg transition-all hover:border-[var(--au-border-strong)] focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
          </div>
        </div>
      </div>

      {/* ── Regional Filters ── */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1 sm:pb-0 sm:flex-wrap">
        {[
          { key: 'all' as const, label: `Todas las divisas (${CURRENCY_INFO_LIST.length})` },
          { key: 'latam' as const, label: `Latinoamérica (${CURRENCY_INFO_LIST.filter(c => LATAM_CODES.has(c.code)).length})` },
          { key: 'g10' as const, label: 'G10 / Reservas' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => handleRegionChange(item.key)}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
              regionFilter === item.key
                ? 'bg-aurora-gradient text-white shadow-sm shadow-violet-500/20'
                : 'border border-[var(--au-border)] bg-[var(--au-surface)] text-[var(--au-ink-2)] hover:border-violet-500/30 hover:text-white backdrop-blur-lg'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ── Table ── */}
      <div className="mt-5 overflow-hidden rounded-[20px] sm:rounded-[28px] border border-[var(--au-border)] bg-[var(--au-card)] shadow-xl backdrop-blur-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--au-border)] bg-[var(--au-void)]/60 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--au-ink-3)]">
              <tr>
                <th scope="col" className="px-3 py-3 sm:px-5 sm:py-4">
                  {UI_TEXTS.tableColCurrency}
                </th>
                <th scope="col" className="hidden md:table-cell px-5 py-4">
                  {UI_TEXTS.tableColName}
                </th>
                <th scope="col" className="px-3 py-3 sm:px-5 sm:py-4">
                  Cotización (1 {sourceCurrency})
                </th>
                <th scope="col" className="hidden sm:table-cell px-5 py-4">
                  Inversa (1 Divisa)
                </th>
                <th scope="col" className="px-3 py-3 sm:px-5 sm:py-4 text-right">
                  Acción
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--au-border)]">
              {paginatedCurrencies.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 sm:px-5 sm:py-14 text-center text-sm text-[var(--au-ink-3)]">
                    <p>No se encontraron divisas para &ldquo;{filterQuery}&rdquo;.</p>
                    <button
                      type="button"
                      onClick={() => { setFilterQuery(''); setRegionFilter('all'); }}
                      className="mt-2 text-xs font-semibold text-violet-400 hover:underline"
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
                      className={`group cursor-pointer transition-all duration-200 ${
                        isCurrentBase
                          ? 'bg-violet-500/8'
                          : 'hover:bg-[var(--au-elevated)]/40'
                      }`}
                    >
                      {/* Currency Flag & Code */}
                      <td className="px-3 py-3 sm:px-5 sm:py-4 font-bold">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <FlagIcon countryCode={item.flag} alt={item.name} size="md" />
                          <div className="flex flex-col">
                            <span className="font-display text-sm font-bold text-white group-hover:text-violet-300 transition-colors">
                              {item.code}
                            </span>
                            <span className="text-[10px] sm:text-[11px] text-[var(--au-ink-3)] font-normal">
                              {item.symbol}
                            </span>
                            {/* Show name on mobile since Name column is hidden */}
                            <span className="text-[10px] text-[var(--au-ink-3)] font-normal md:hidden truncate max-w-[100px]">
                              {item.name}
                            </span>
                          </div>
                          {isCurrentBase && (
                            <span className="rounded-lg bg-aurora-gradient px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white shadow-xs shrink-0">
                              BASE
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Name & Country (hidden on mobile) */}
                      <td className="hidden md:table-cell px-5 py-4">
                        <div className="font-medium text-white group-hover:text-violet-200 transition-colors">{item.name}</div>
                        <div className="text-xs text-[var(--au-ink-3)]">{item.country}</div>
                      </td>

                      {/* Direct Rate */}
                      <td className="px-3 py-3 sm:px-5 sm:py-4 font-display font-semibold tabular-nums text-white text-sm">
                        {formatExchangeRate(rate)}{' '}
                        <span className="text-[10px] sm:text-xs font-normal text-cyan-400">{item.code}</span>
                      </td>

                      {/* Inverse Rate (hidden on mobile) */}
                      <td className="hidden sm:table-cell px-5 py-4 font-display font-medium tabular-nums text-[var(--au-ink-2)]">
                        {formatExchangeRate(inverseRate)}{' '}
                        <span className="text-xs font-normal text-[var(--au-ink-3)]">{sourceCurrency}</span>
                      </td>

                      {/* Action */}
                      <td className="px-3 py-3 sm:px-5 sm:py-4 text-right">
                        {isCurrentBase ? (
                          <span className="text-[10px] sm:text-[11px] font-semibold text-violet-400">
                            Base actual
                          </span>
                        ) : (
                          <div className="flex items-center justify-end gap-1.5 sm:gap-2">
                            <button
                              type="button"
                              onClick={(e) => handleSetAsBase(item.code, e)}
                              className="hidden sm:inline-block rounded-lg border border-[var(--au-border)] bg-[var(--au-void)]/50 px-2.5 py-1 text-[11px] font-medium text-[var(--au-ink-3)] opacity-0 group-hover:opacity-100 hover:border-violet-500/40 hover:text-white transition-all"
                              title={`Establecer ${item.code} como moneda base`}
                            >
                              Fijar base
                            </button>
                            <span className="flex items-center gap-1 rounded-xl bg-violet-500/10 px-2 py-1 sm:px-2.5 text-[11px] sm:text-xs font-semibold text-violet-400 group-hover:bg-aurora-gradient group-hover:text-white transition-all whitespace-nowrap">
                              <span className="hidden sm:inline">Convertir</span>
                              <ArrowRight className="h-3 w-3" />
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

        {/* Pagination */}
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
