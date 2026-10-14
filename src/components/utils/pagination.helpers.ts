export type PageSlot = number | 'ellipsis-start' | 'ellipsis-end'

const SIBLING_COUNT = 1
// Primera + última + actual + hermanos + dos elipsis
const MAX_SLOTS_WITHOUT_ELLIPSIS = 5 + SIBLING_COUNT * 2

/**
 * Páginas visibles con elipsis: 1 … 4 5 6 … 16. Evita desbordar la barra en móvil.
 */
export const getVisiblePageSlots = (currentPage: number, totalPages: number): PageSlot[] => {
  if (totalPages <= MAX_SLOTS_WITHOUT_ELLIPSIS) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const firstSibling = Math.max(currentPage - SIBLING_COUNT, 2)
  const lastSibling = Math.min(currentPage + SIBLING_COUNT, totalPages - 1)
  const slots: PageSlot[] = [1]

  if (firstSibling > 2) slots.push('ellipsis-start')
  for (let page = firstSibling; page <= lastSibling; page++) slots.push(page)
  if (lastSibling < totalPages - 1) slots.push('ellipsis-end')
  slots.push(totalPages)

  return slots
}
