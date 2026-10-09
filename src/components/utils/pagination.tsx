"use client";

import React from "react";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  itemsPerPage?: number;
  startIndex?: number;
  endIndex?: number;
  itemLabel?: string;
  className?: string;
}

export const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage,
  startIndex,
  endIndex,
  itemLabel = "divisas",
  className = "",
}: PaginationProps): React.JSX.Element | null => {
  if (totalPages <= 0) {
    return null;
  }

  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const computedStartIndex =
    startIndex !== undefined
      ? startIndex
      : totalItems !== undefined && itemsPerPage !== undefined
        ? totalItems === 0
          ? 0
          : (safeCurrentPage - 1) * itemsPerPage + 1
        : undefined;

  const computedEndIndex =
    endIndex !== undefined
      ? endIndex
      : totalItems !== undefined && itemsPerPage !== undefined
        ? Math.min(safeCurrentPage * itemsPerPage, totalItems)
        : undefined;

  const handlePrev = (): void => {
    if (safeCurrentPage > 1) {
      onPageChange(safeCurrentPage - 1);
    }
  };

  const handleNext = (): void => {
    if (safeCurrentPage < totalPages) {
      onPageChange(safeCurrentPage + 1);
    }
  };

  return (
    <nav
      aria-label="Paginación"
      className={`flex flex-col items-center justify-between gap-3 border-t border-[var(--au-line)] bg-[var(--au-void)]/90 px-5 py-4 backdrop-blur-md sm:flex-row ${className}`}
    >
      {/* Texto descriptivo de registros */}
      {totalItems !== undefined &&
      computedStartIndex !== undefined &&
      computedEndIndex !== undefined ? (
        <div className="text-xs text-[var(--au-ink-muted)]">
          Mostrando{" "}
          <span className="font-semibold text-white tabular-nums">
            {computedStartIndex}
          </span>
          -
          <span className="font-semibold text-white tabular-nums">
            {computedEndIndex}
          </span>{" "}
          de{" "}
          <span className="font-semibold text-white tabular-nums">
            {totalItems}
          </span>{" "}
          {itemLabel}
        </div>
      ) : (
        <div className="text-xs text-[var(--au-ink-muted)]">
          Página{" "}
          <span className="font-semibold text-white">{safeCurrentPage}</span> de{" "}
          <span className="font-semibold text-white">{totalPages}</span>
        </div>
      )}

      {/* Navegación con flechas e indicador de página actual */}
      <div className="flex items-center gap-2">
        {/* Botón Anterior */}
        <button
          type="button"
          onClick={handlePrev}
          disabled={safeCurrentPage === 1}
          aria-label="Página anterior"
          className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--au-line)] bg-[var(--au-surface)] px-3 text-xs font-semibold text-[var(--au-ink-secondary)] transition-all hover:border-violet-500/40 hover:bg-[var(--au-elevated)] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[var(--au-line)] disabled:hover:bg-[var(--au-surface)]"
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
          <span className="hidden sm:inline">Anterior</span>
        </button>

        {/* Contenedor de números */}
        <div className="flex items-center gap-1 rounded-xl border border-[var(--au-line)] bg-[var(--au-surface)] p-1">
          {Array.from({ length: totalPages }, (_, index) => index + 1).map(
            (pageNum) => {
              const isActive = pageNum === safeCurrentPage;

              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={(): void => onPageChange(pageNum)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex h-8 min-w-[32px] cursor-pointer items-center justify-center rounded-lg px-2 text-xs tabular-nums transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-violet-600 to-indigo-600 font-bold text-white shadow-md shadow-violet-500/25 ring-1 ring-violet-400/40"
                      : "text-[var(--au-ink-muted)] hover:bg-[var(--au-elevated)] hover:text-white"
                  }`}
                >
                  {pageNum}
                </button>
              );
            },
          )}
        </div>

        {/* Botón Siguiente */}
        <button
          type="button"
          onClick={handleNext}
          disabled={safeCurrentPage === totalPages}
          aria-label="Página siguiente"
          className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--au-line)] bg-[var(--au-surface)] px-3 text-xs font-semibold text-[var(--au-ink-secondary)] transition-all hover:border-violet-500/40 hover:bg-[var(--au-elevated)] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[var(--au-line)] disabled:hover:bg-[var(--au-surface)]"
        >
          <span className="hidden sm:inline">Siguiente</span>
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
