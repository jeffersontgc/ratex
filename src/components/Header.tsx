"use client"

import React from 'react'
import { APP_NAME } from '../utils/constants'
import { NAV_ITEMS } from '../utils/data'
import ProviderSelector from './ProviderSelector'
import PriceScannerModal from './PriceScannerModal'
import { useRatesStore } from '../store/useRatesStore'
import { RefreshCw, Menu, X, ScanLine } from 'lucide-react'

export interface HeaderProps {
  className?: string
}

const ICON_BUTTON_CLASSES =
  'h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink-2 transition-colors duration-200 hover:border-ink hover:text-ink disabled:cursor-not-allowed disabled:opacity-40'

const Header = ({ className = '' }: HeaderProps): React.JSX.Element => {
  const isLoading = useRatesStore((state) => state.isLoading)
  const refreshRates = useRatesStore((state) => state.refreshRates)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)
  const [isScannerOpen, setIsScannerOpen] = React.useState(false)

  const handleToggleMenu = (): void => setIsMobileMenuOpen((isOpen) => !isOpen)
  const handleCloseMenu = (): void => setIsMobileMenuOpen(false)

  const handleOpenScanner = (): void => {
    setIsMobileMenuOpen(false)
    setIsScannerOpen(true)
  }

  const handleRefresh = (): void => {
    refreshRates()
    setIsMobileMenuOpen(false)
  }

  return (
    <header
      data-app-header
      className={`sticky top-0 z-50 w-full border-b border-line bg-paper/90 backdrop-blur-md ${isScannerOpen ? 'pointer-events-none hidden' : ''} ${className}`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        {/* ── Marca ── */}
        <a href="#main" className="flex min-h-11 items-center gap-2.5" aria-label={`${APP_NAME}, ir al inicio`}>
          <span
            className="font-display flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-lg font-bold text-lime"
            aria-hidden="true"
          >
            R
          </span>
          <span className="font-display text-xl font-semibold text-ink">{APP_NAME}</span>
        </a>

        {/* ── Navegación (escritorio) ── */}
        <nav aria-label="Secciones" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-ink-2 transition-colors duration-200 hover:bg-sunken hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* ── Acciones ── */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refreshRates()}
            disabled={isLoading}
            aria-label="Actualizar cotizaciones"
            title="Actualizar cotizaciones"
            className={`hidden sm:flex ${ICON_BUTTON_CLASSES}`}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>

          <ProviderSelector />

          <button
            type="button"
            onClick={handleOpenScanner}
            className="hidden h-11 cursor-pointer items-center gap-2 rounded-full bg-forest px-5 text-sm font-semibold text-forest-ink transition-colors duration-200 hover:bg-forest-2 md:flex"
          >
            <ScanLine className="h-4 w-4 text-lime" aria-hidden="true" />
            Escanear precio
          </button>

          <button
            type="button"
            aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            onClick={handleToggleMenu}
            className={`flex lg:hidden ${ICON_BUTTON_CLASSES}`}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* ── Menú móvil ── */}
      {isMobileMenuOpen && (
        <nav id="mobile-menu" aria-label="Menú principal" className="animate-float-up border-t border-line bg-paper px-4 pb-4 pt-2 lg:hidden">
          <ul className="divide-y divide-line">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  onClick={handleCloseMenu}
                  className="font-display flex min-h-14 items-center text-2xl font-medium text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleOpenScanner}
              className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-forest text-sm font-semibold text-forest-ink"
            >
              <ScanLine className="h-4 w-4 text-lime" aria-hidden="true" />
              Escanear
            </button>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-line-strong bg-surface text-sm font-medium text-ink disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Actualizar
            </button>
          </div>
        </nav>
      )}

      <PriceScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} />
    </header>
  )
}

export default Header
