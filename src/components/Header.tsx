"use client"

import React from 'react'
import { APP_NAME } from '../utils/constants'
import { NAV_ITEMS } from '../utils/data'
import ProviderSelector from './ProviderSelector'
import { useRatesStore } from '../store/useRatesStore'
import { RefreshCw, Sparkles, TrendingUp, ShieldCheck } from 'lucide-react'

export interface HeaderProps {
  className?: string
}

const Header: React.FC<HeaderProps> = ({ className = '' }) => {
  const isLoading = useRatesStore((state) => state.isLoading)
  const refreshRates = useRatesStore((state) => state.refreshRates)

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b border-[var(--gp-line)]/70 bg-[var(--gp-canvas)]/80 backdrop-blur-xl transition-all ${className}`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand Logo */}
        <a
          href="#"
          className="group flex items-center gap-3 transition-transform duration-200 active:scale-95"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-[1px] shadow-lg shadow-indigo-500/20">
            <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#07090e]">
              <TrendingUp className="h-4 w-4 text-indigo-400 transition-transform duration-300 group-hover:scale-110" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 border border-[#07090e]"></span>
            </span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-base font-extrabold tracking-tight text-white group-hover:text-indigo-200 transition-colors">
                {APP_NAME}
              </span>
              <span className="rounded-md bg-indigo-500/10 px-1.5 py-0.2 text-[10px] font-semibold text-indigo-400 border border-indigo-500/20">
                PRO
              </span>
            </div>
            <span className="text-[11px] font-medium text-[var(--gp-ink-3)]">
              Cotizaciones Oficiales
            </span>
          </div>
        </a>

        {/* Center Navigation Links */}
        <nav className="hidden items-center gap-1 rounded-full border border-[var(--gp-line)]/60 bg-[var(--gp-surface)]/60 p-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="rounded-full px-4 py-1.5 text-xs font-medium text-[var(--gp-ink-2)] transition-all hover:bg-[var(--gp-elevated)] hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Action Cockpit */}
        <div className="flex items-center gap-2.5">
          {/* Refresh Action */}
          <button
            type="button"
            onClick={() => refreshRates()}
            disabled={isLoading}
            title="Recargar cotizaciones"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--gp-line)] bg-[var(--gp-surface)] text-[var(--gp-ink-2)] transition-all hover:border-[var(--gp-line-strong)] hover:text-white hover:bg-[var(--gp-elevated)] active:scale-95 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-indigo-400' : ''}`}
            />
          </button>

          {/* Provider Selector Component */}
          <ProviderSelector />
        </div>
      </div>
    </header>
  )
}

export default Header
