"use client"

import React from 'react'
import { APP_NAME } from '../utils/constants'
import { NAV_ITEMS } from '../utils/data'
import ProviderSelector from './ProviderSelector'
import PriceScannerModal from './PriceScannerModal'
import { useRatesStore } from '../store/useRatesStore'
import { RefreshCw, Activity, Menu, X, Camera } from 'lucide-react'

export interface HeaderProps {
  className?: string
}

const Header: React.FC<HeaderProps> = ({ className = '' }) => {
  const isLoading = useRatesStore((state) => state.isLoading)
  const refreshRates = useRatesStore((state) => state.refreshRates)
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [scannerOpen, setScannerOpen] = React.useState(false)

  return (
    <header
      data-app-header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${scannerOpen ? 'hidden opacity-0 pointer-events-none' : ''} ${className}`}
    >
      {/* Glassmorphic header bar */}
      <div className="border-b border-[var(--au-border)] bg-[var(--au-void)]/70 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          {/* ── Brand Logo ── */}
          <a
            href="#"
            className="group flex items-center gap-3 transition-transform duration-200 active:scale-95"
          >
            {/* Aurora icon orb */}
            <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-aurora-gradient p-[1.5px] shadow-lg glow-violet">
              <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-[var(--au-void)]">
                <Activity className="h-[18px] w-[18px] text-violet-400 transition-all duration-300 group-hover:text-cyan-300 group-hover:scale-110" />
              </div>
              {/* Live pulse dot */}
              <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60"></span>
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500 border-2 border-[var(--au-void)]"></span>
              </span>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-extrabold tracking-tight text-white group-hover:text-aurora transition-all duration-300">
                  {APP_NAME}
                </span>
                <span className="rounded-lg bg-aurora-gradient px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider shadow-sm">
                  Pro
                </span>
              </div>
              <span className="text-[11px] font-medium text-[var(--au-ink-3)]">
                Cotizaciones Oficiales
              </span>
            </div>
          </a>

          {/* ── Center Nav (desktop) ── */}
          <nav className="hidden items-center gap-1 rounded-2xl border border-[var(--au-border)] bg-[var(--au-surface)] p-1 backdrop-blur-xl md:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="rounded-xl px-4 py-2 text-xs font-medium text-[var(--au-ink-2)] transition-all duration-200 hover:bg-[var(--au-elevated)] hover:text-white hover:shadow-sm"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* ── Right Actions ── */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Refresh (hidden on small phones, in drawer) */}
            <button
              type="button"
              onClick={() => refreshRates()}
              disabled={isLoading}
              title="Recargar cotizaciones"
              className="hidden sm:flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-[var(--au-border)] bg-[var(--au-surface)] text-[var(--au-ink-2)] backdrop-blur-lg transition-all duration-200 hover:border-violet-500/40 hover:text-white hover:bg-[var(--au-elevated)] hover:glow-violet active:scale-95 disabled:opacity-40"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? 'animate-spin text-violet-400' : ''}`}
              />
            </button>

            {/* Camera Price Scanner Button (hidden on tiny screens, in drawer) */}
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              title="Escanear precios con cámara (AR)"
              className="hidden xs:flex sm:flex h-9 sm:h-10 items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-950/40 px-2.5 sm:px-3 text-xs font-semibold text-emerald-300 backdrop-blur-lg transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-900/50 hover:text-white active:scale-95 cursor-pointer shadow-lg shadow-emerald-500/5"
            >
              <Camera className="h-4 w-4 text-emerald-400 shrink-0" />
              <span className="hidden sm:inline">Escanear</span>
            </button>

            {/* Provider Selector */}
            <ProviderSelector />

            {/* Mobile menu toggle */}
            <button
              type="button"
              aria-label="Abrir menú de navegación"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-[var(--au-border)] bg-[var(--au-surface)] text-[var(--au-ink-2)] transition-colors hover:text-white md:hidden shrink-0 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="animate-float-up border-b border-[var(--au-border)] bg-[var(--au-void)]/98 backdrop-blur-2xl p-4 md:hidden shadow-2xl">
          <nav className="flex flex-col gap-2.5">
            {/* Quick Mobile Scanner Access */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false)
                setScannerOpen(true)
              }}
              className="flex items-center justify-between rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-emerald-950/60 to-teal-950/40 px-4 py-3.5 text-sm font-bold text-emerald-300 shadow-lg shadow-emerald-500/10 transition-all hover:bg-emerald-900/50 hover:text-white active:scale-98"
            >
              <div className="flex items-center gap-2.5">
                <Camera className="h-4 w-4 text-emerald-400" />
                <span>Escanear Precios (Cámara AR)</span>
              </div>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300 uppercase">
                Nuevo
              </span>
            </button>

            {/* Quick Refresh in Mobile Menu */}
            <button
              type="button"
              onClick={() => {
                refreshRates()
                setMobileMenuOpen(false)
              }}
              disabled={isLoading}
              className="flex items-center justify-between rounded-xl border border-[var(--au-border)] bg-[var(--au-surface)] px-4 py-3 text-sm font-medium text-[var(--au-ink-2)] transition-all hover:bg-[var(--au-elevated)] hover:text-white"
            >
              <div className="flex items-center gap-2.5">
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin text-violet-400' : 'text-slate-400'}`} />
                <span>Actualizar cotizaciones</span>
              </div>
              <span className="text-xs text-[var(--au-ink-3)]">En tiempo real</span>
            </button>

            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-[var(--au-ink-2)] transition-all hover:bg-[var(--au-elevated)] hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}

      {/* Instant Camera Price Scanner Modal */}
      <PriceScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
      />
    </header>
  )
}

export default Header
