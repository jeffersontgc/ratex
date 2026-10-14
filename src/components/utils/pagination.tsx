"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getVisiblePageSlots } from "./pagination.helpers";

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

const ARROW_BUTTON_CLASSES =
  "flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-line-strong";

const getRange = (
  safeCurrentPage: number,
  { startIndex, endIndex, totalItems, itemsPerPage }: Pick<PaginationProps, "startIndex" | "endIndex" | "totalItems" | "itemsPerPage">,
): { start: number; end: number } | null => {
  if (startIndex !== undefined && endIndex !== undefined) return { start: startIndex, end: endIndex };
  if (totalItems === undefined || itemsPerPage === undefined) return null;
  if (totalItems === 0) return { start: 0, end: 0 };
  return {
    start: (safeCurrentPage - 1) * itemsPerPage + 1,
    end: Math.min(safeCurrentPage * itemsPerPage, totalItems),
  };
};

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
  const range = getRange(safeCurrentPage, { startIndex, endIndex, totalItems, itemsPerPage });
  const pageSlots = getVisiblePageSlots(safeCurrentPage, totalPages);

  return (
    <nav
      aria-label="Paginación"
      className={`flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-4 sm:flex-row sm:px-6 ${className}`}
    >
      <p className="text-sm text-ink-3 tabular-nums">
        {range && totalItems !== undefined ? (
          <>
            <span className="font-semibold text-ink">{range.start}–{range.end}</span> de {totalItems} {itemLabel}
          </>
        ) : (
          <>
            Página <span className="font-semibold text-ink">{safeCurrentPage}</span> de {totalPages}
          </>
        )}
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(safeCurrentPage - 1)}
          disabled={safeCurrentPage === 1}
          aria-label="Página anterior"
          className={ARROW_BUTTON_CLASSES}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        {pageSlots.map((slot) =>
          typeof slot === "number" ? (
            <button
              key={slot}
              type="button"
              onClick={() => onPageChange(slot)}
              aria-current={slot === safeCurrentPage ? "page" : undefined}
              aria-label={`Página ${slot}`}
              className={`h-10 min-w-10 cursor-pointer items-center justify-center rounded-full px-2 text-sm font-medium tabular-nums transition-colors ${
                slot === safeCurrentPage ? "flex bg-forest text-lime" : "hidden text-ink-2 hover:bg-sunken hover:text-ink sm:flex"
              }`}
            >
              {slot}
            </button>
          ) : (
            <span key={slot} className="hidden w-6 text-center text-ink-3 sm:inline" aria-hidden="true">
              …
            </span>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(safeCurrentPage + 1)}
          disabled={safeCurrentPage === totalPages}
          aria-label="Página siguiente"
          className={ARROW_BUTTON_CLASSES}
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
