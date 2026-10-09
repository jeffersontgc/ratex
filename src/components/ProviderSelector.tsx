"use client"

import React, { useState, useRef, useEffect } from 'react'
import {
  Server,
  ChevronDown,
  Check,
  AlertTriangle,
  Zap,
  RefreshCw,
  HardDrive,
  Globe2,
  ExternalLink,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react'
import { useRatesStore } from '../store/useRatesStore'
import {
  ProviderId,
  PROVIDERS_LIST,
  ProviderInfo,
} from '../types/provider.types'

export interface ProviderSelectorProps {
  className?: string
}

export const ProviderSelector: React.FC<ProviderSelectorProps> = ({
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [showSimulateDrawer, setShowSimulateDrawer] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const activeProviderId = useRatesStore((state) => state.activeProviderId)
  const providerStatuses = useRatesStore((state) => state.providerStatuses)
  const isLoading = useRatesStore((state) => state.isLoading)
  const switchProvider = useRatesStore((state) => state.switchProvider)
  const toggleSimulatedLimit = useRatesStore((state) => state.toggleSimulatedLimit)
  const activeProvider = useRatesStore((state) => state.getActiveProviderInfo())

  const activeStatus = providerStatuses[activeProviderId] || {
    isAvailable: true,
    isLimitReached: false,
    statusLabel: 'Disponible',
  }

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleSelect = async (provider: ProviderInfo) => {
    const status = providerStatuses[provider.id]
    if (status?.isLimitReached) {
      return
    }

    if (provider.id === activeProviderId) {
      setIsOpen(false)
      return
    }

    await switchProvider(provider.id)
    setIsOpen(false)
  }

  // Icon mapping
  const getProviderIcon = (id: ProviderId) => {
    switch (id) {
      case 'frankfurter':
        return <ShieldCheck className="h-4 w-4 text-indigo-400" />
      case 'currency_api':
        return <Globe2 className="h-4 w-4 text-cyan-400" />
      case 'exchangerate_api':
        return <Zap className="h-4 w-4 text-amber-400" />
      case 'local_cache':
        return <HardDrive className="h-4 w-4 text-slate-400" />
    }
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        id="api-provider-switch"
        aria-label="Cambiar proveedor de API"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => setIsOpen(!isOpen)}
        className={`group flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-1.5 text-xs transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40 ${
          activeStatus.isLimitReached
            ? 'border-rose-500/40 bg-rose-950/40 text-rose-300'
            : isOpen
              ? 'border-violet-500 bg-[var(--au-elevated)] text-white shadow-lg shadow-violet-500/15'
              : 'border-[var(--au-line)] bg-[var(--au-surface)] text-[var(--au-ink-secondary)] hover:border-violet-500/40 hover:text-white hover:bg-[var(--au-elevated)]'
        }`}
      >
        {/* Status Indicator Dot */}
        <span className="relative flex h-2 w-2">
          {isLoading ? (
            <RefreshCw className="h-2 w-2 animate-spin text-violet-400" />
          ) : activeStatus.isLimitReached ? (
            <>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500"></span>
            </>
          ) : (
            <>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </>
          )}
        </span>

        {/* Active Provider Tag */}
        <span className="flex items-center gap-1.5 font-medium">
          <span className="hidden text-[11px] text-[var(--au-ink-muted)] md:inline">
            API:
          </span>
          <span className="font-semibold text-white">
            {activeProvider.shortName}
          </span>
        </span>

        {/* Small Limit Badge */}
        <span
          className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
            activeStatus.isLimitReached
              ? 'bg-rose-500/20 text-rose-300'
              : activeProvider.hasRateLimit
                ? 'bg-amber-500/20 text-amber-300'
                : 'bg-violet-500/20 text-violet-300'
          }`}
        >
          {activeStatus.isLimitReached
            ? 'Límite'
            : activeProvider.hasRateLimit
              ? '1,500/m'
              : 'Ilimitado'}
        </span>

        {/* Dropdown Chevron */}
        <ChevronDown
          className={`h-3.5 w-3.5 text-[var(--au-ink-muted)] transition-transform duration-200 group-hover:text-white ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu Modal */}
      {isOpen && (
        <div
          role="listbox"
          aria-label="Proveedores de datos de tasas"
          className="absolute right-0 top-full z-50 mt-2 w-[340px] origin-top-right rounded-2xl border border-[var(--au-line-glow)] bg-[var(--au-void)]/95 p-3.5 shadow-2xl shadow-black/90 backdrop-blur-2xl sm:w-[380px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--au-line)] px-1 pb-2.5">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-violet-400" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                  Proveedor de Tasas (APIs)
                </h4>
                <p className="text-[11px] text-[var(--au-ink-muted)]">
                  Múltiples fuentes en vivo y control de cuotas
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSimulateDrawer(!showSimulateDrawer)}
              title="Ajustes de prueba y simulación de límites"
              className={`cursor-pointer rounded-lg p-1.5 text-xs transition-colors ${
                showSimulateDrawer
                  ? 'bg-violet-600/20 text-violet-300'
                  : 'text-[var(--au-ink-muted)] hover:bg-[var(--au-elevated)] hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Test / Simulación Drawer */}
          {showSimulateDrawer && (
            <div className="my-2.5 rounded-xl border border-[var(--au-line)] bg-[var(--au-surface)] p-2.5 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white">
                    Simular límite en ExchangeRate-API
                  </span>
                  <p className="text-[10px] text-[var(--au-ink-muted)]">
                    Prueba el failover automático ante cuota superada
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSimulatedLimit('exchangerate_api')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    providerStatuses.exchangerate_api.isLimitReached
                      ? 'bg-rose-500 text-white hover:bg-rose-600'
                      : 'border border-[var(--au-line)] bg-[var(--au-canvas)] text-[var(--au-ink-secondary)] hover:border-rose-500 hover:text-rose-400'
                  }`}
                >
                  {providerStatuses.exchangerate_api.isLimitReached
                    ? 'Quitar límite'
                    : 'Probar límite'}
                </button>
              </div>
            </div>
          )}

          {/* Provider List */}
          <div className="mt-2 space-y-1.5">
            {PROVIDERS_LIST.map((provider) => {
              const isSelected = provider.id === activeProviderId
              const status = providerStatuses[provider.id] || {
                isAvailable: true,
                isLimitReached: false,
                statusLabel: 'Disponible',
              }
              const isLimit = status.isLimitReached

              return (
                <div
                  key={provider.id}
                  onClick={() => handleSelect(provider)}
                  className={`group relative flex flex-col rounded-xl border p-2.5 text-left transition-all ${
                    isLimit
                      ? 'cursor-not-allowed border-rose-500/30 bg-rose-950/20 opacity-80'
                      : isSelected
                        ? 'cursor-pointer border-violet-500/60 bg-violet-500/10 shadow-sm'
                        : 'cursor-pointer border-transparent bg-transparent hover:border-[var(--au-line)] hover:bg-[var(--au-elevated)]'
                  }`}
                >
                  {/* Top Row: Icon, Name, and Status Badge */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--au-line)] bg-[var(--au-surface)]">
                        {getProviderIcon(provider.id)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-xs font-semibold ${
                              isSelected
                                ? 'text-white'
                                : 'text-[var(--au-ink-secondary)] group-hover:text-white'
                            }`}
                          >
                            {provider.name}
                          </span>
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 text-violet-400" />
                          )}
                        </div>
                        <span className="text-[10px] text-[var(--au-ink-muted)]">
                          {provider.source}
                        </span>
                      </div>
                    </div>

                    {/* Availability / Limit Indicator */}
                    <div className="flex flex-col items-end gap-1">
                      {isLimit ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-400">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          Límite alcanzado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                          Disponible
                        </span>
                      )}

                      <span
                        className={`text-[9px] font-medium ${
                          provider.hasRateLimit
                            ? isLimit
                              ? 'text-rose-400'
                              : 'text-amber-400'
                            : 'text-violet-400'
                        }`}
                      >
                        {provider.rateLimitLabel}
                      </span>
                    </div>
                  </div>

                  {/* Provider Description */}
                  <p className="mt-1.5 text-[10.5px] leading-relaxed text-[var(--au-ink-muted)]">
                    {provider.description}
                  </p>

                  {/* Quota Details for Providers with Rate Limit */}
                  {provider.hasRateLimit && (
                    <div className="mt-2 rounded-lg border border-[var(--au-line)] bg-[var(--au-canvas)]/80 p-2">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-[var(--au-ink-muted)]">
                          {isLimit ? 'Cuota mensual agotada' : 'Peticiones usadas:'}
                        </span>
                        <span
                          className={`font-semibold ${
                            isLimit ? 'text-rose-400' : 'text-white'
                          }`}
                        >
                          {status.usedRequests ?? 342} / {provider.monthlyLimit} req
                        </span>
                      </div>
                      {/* Progress Bar */}
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--au-line)]">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isLimit
                              ? 'w-full bg-rose-500'
                              : 'w-[23%] bg-amber-400'
                          }`}
                        />
                      </div>
                      {isLimit && (
                        <span className="mt-1 block text-[9.5px] text-rose-400">
                          No disponible por cuota. Usa un proveedor ilimitado como Frankfurter.
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Footer note inside dropdown */}
          <div className="mt-3 flex items-center justify-between border-t border-[var(--au-line)] pt-2 text-[10px] text-[var(--au-ink-muted)]">
            <span>Cambio instantáneo en conversor y tablas</span>
            {activeProvider.sourceUrl !== '#' && (
              <a
                href={activeProvider.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-violet-400 hover:underline"
              >
                Docs <ExternalLink className="h-2.5 w-2.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default ProviderSelector
