"use client"

import React from 'react'

export interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  totalItems?: number
  itemsPerPage?: number
  startIndex?: number
  endIndex?: number
  itemLabel?: string
  className?: string
}

export const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage,
  startIndex,
  endIndex,
  itemLabel = 'divisas',
  className = '',
}: PaginationProps): React.JSX.Element | null => {
  if (totalPages <= 0) {
    return null
  }

  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)

  const computedStartIndex =
    startIndex !== undefined
      ? startIndex
      : totalItems !== undefined && itemsPerPage !== undefined
      ? totalItems === 0
        ? 0
        : (safeCurrentPage - 1) * itemsPerPage + 1
      : undefined

  const computedEndIndex =
    endIndex !== undefined
      ? endIndex
      : totalItems !== undefined && itemsPerPage !== undefined
      ? Math.min(safeCurrentPage * itemsPerPage, totalItems)
      : undefined

  const handlePrev = (): void => {
    if (safeCurrentPage > 1) {
      onPageChange(safeCurrentPage - 1)
    }
  }

  const handleNext = (): void => {
    if (safeCurrentPage < totalPages) {
      onPageChange(safeCurrentPage + 1)
    }
  }

  return (
    <nav
      aria-label="Paginación"
      className={`flex flex-col items-center justify-between gap-3 border-t border-[var(--gp-line)] bg-[var(--gp-canvas)] px-5 py-3.5 sm:flex-row ${className}`}
    >
      {/* Texto descriptivo de registros */}
      {totalItems !== undefined && computedStartIndex !== undefined && computedEndIndex !== undefined ? (
        <div className="text-xs text-[var(--gp-ink-3)]">
          Mostrando <span className="font-semibold text-[var(--gp-ink)] tabular-nums">{computedStartIndex}</span>
          –
          <span className="font-semibold text-[var(--gp-ink)] tabular-nums">{computedEndIndex}</span> de{' '}
          <span className="font-semibold text-[var(--gp-ink)] tabular-nums">{totalItems}</span> {itemLabel}
        </div>
      ) : (
        <div className="text-xs text-[var(--gp-ink-3)]">
          Página <span className="font-semibold text-[var(--gp-ink)]">{safeCurrentPage}</span> de{' '}
          <span className="font-semibold text-[var(--gp-ink)]">{totalPages}</span>
        </div>
      )}

      {/* Navegación con flechas e indicador de página actual premium en los números */}
      <div className="flex items-center gap-2">
        {/* Botón Anterior */}
        <button
          type="button"
          onClick={handlePrev}
          disabled={safeCurrentPage === 1}
          aria-label="Página anterior"
          className="flex h-9 cursor-pointer items-center gap-1.5 rounded-[12px] border border-[var(--gp-line)] bg-[var(--gp-surface)] px-3 text-xs font-medium text-[var(--gp-ink-2)] transition-all hover:border-[var(--gp-line-strong)] hover:bg-[var(--gp-elevated)] hover:text-[var(--gp-ink)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[var(--gp-line)] disabled:hover:bg-[var(--gp-surface)] disabled:hover:text-[var(--gp-ink-2)]"
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="hidden sm:inline">Anterior</span>
        </button>

        {/* Contenedor de números */}
        <div className="flex items-center gap-1 rounded-[12px] border border-[var(--gp-line)] bg-[var(--gp-surface)] p-1">
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => {
            const isActive = pageNum === safeCurrentPage

            return (
              <button
                key={pageNum}
                type="button"
                onClick={(): void => onPageChange(pageNum)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex h-8 min-w-[32px] cursor-pointer items-center justify-center rounded-[8px] px-2 text-xs tabular-nums transition-colors ${
                  isActive
                    ? 'bg-[var(--gp-primary)] font-semibold text-white shadow-xs'
                    : 'text-[var(--gp-ink-3)] hover:bg-[var(--gp-elevated)] hover:text-[var(--gp-ink)]'
                }`}
              >
                {pageNum}
              </button>
            )
          })}
        </div>

        {/* Botón Siguiente */}
        <button
          type="button"
          onClick={handleNext}
          disabled={safeCurrentPage === totalPages}
          aria-label="Página siguiente"
          className="flex h-9 cursor-pointer items-center gap-1.5 rounded-[12px] border border-[var(--gp-line)] bg-[var(--gp-surface)] px-3 text-xs font-medium text-[var(--gp-ink-2)] transition-all hover:border-[var(--gp-line-strong)] hover:bg-[var(--gp-elevated)] hover:text-[var(--gp-ink)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[var(--gp-line)] disabled:hover:bg-[var(--gp-surface)] disabled:hover:text-[var(--gp-ink-2)]"
        >
          <span className="hidden sm:inline">Siguiente</span>
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </nav>
  )
}

export default Pagination
