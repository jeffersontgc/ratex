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
  const error = useRatesStore((state) => state.error)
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
      // Don't switch if limit is reached, notify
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
        return <ShieldCheck className="h-4 w-4 text-[#7B93FF]" />
      case 'currency_api':
        return <Globe2 className="h-4 w-4 text-[#4C6FFF]" />
      case 'exchangerate_api':
        return <Zap className="h-4 w-4 text-[#FFB547]" />
      case 'local_cache':
        return <HardDrive className="h-4 w-4 text-[#8A96A8]" />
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
        className={`group flex items-center gap-2.5 rounded-full border px-3 py-1.5 text-xs transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#7B93FF]/40 ${
          activeStatus.isLimitReached
            ? 'border-[#FF6B6F]/40 bg-[#3D1719]/50 text-[#FF6B6F]'
            : isOpen
              ? 'border-[#7B93FF] bg-[var(--gp-surface)] text-[var(--gp-ink)] shadow-lg shadow-[#4C6FFF]/10'
              : 'border-[var(--gp-line)] bg-[var(--gp-surface)] text-[var(--gp-ink-2)] hover:border-[var(--gp-line-strong)] hover:text-[var(--gp-ink)]'
        }`}
      >
        {/* Status Indicator Dot */}
        <span className="relative flex h-2 w-2">
          {isLoading ? (
            <RefreshCw className="h-2 w-2 animate-spin text-[#7B93FF]" />
          ) : activeStatus.isLimitReached ? (
            <>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF6B6F] opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF6B6F]"></span>
            </>
          ) : (
            <>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--gp-pulse)] opacity-60"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--gp-pulse)]"></span>
            </>
          )}
        </span>

        {/* Active Provider Tag */}
        <span className="flex items-center gap-1.5 font-medium">
          <span className="hidden text-[11px] text-[var(--gp-ink-3)] md:inline">
            API:
          </span>
          <span className="font-semibold text-[var(--gp-ink)]">
            {activeProvider.shortName}
          </span>
        </span>

        {/* Small Limit Badge */}
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
            activeStatus.isLimitReached
              ? 'bg-[#FF6B6F]/20 text-[#FF6B6F]'
              : activeProvider.hasRateLimit
                ? 'bg-[#FFB547]/20 text-[#FFB547]'
                : 'bg-[#1E2A5A] text-[#7B93FF]'
          }`}
        >
          {activeStatus.isLimitReached
            ? 'Límite alcanzado'
            : activeProvider.hasRateLimit
              ? '1,500 req/m'
              : 'Ilimitado'}
        </span>

        {/* Dropdown Chevron */}
        <ChevronDown
          className={`h-3.5 w-3.5 text-[var(--gp-ink-3)] transition-transform duration-200 group-hover:text-[var(--gp-ink)] ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu Modal */}
      {isOpen && (
        <div
          role="listbox"
          aria-label="Proveedores de datos de tasas"
          className="absolute right-0 top-full z-50 mt-2 w-[340px] origin-top-right rounded-2xl border border-[var(--gp-line)] bg-[var(--gp-surface)] p-3 shadow-2xl shadow-black/60 backdrop-blur-md sm:w-[380px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--gp-line)] px-2 pb-2.5">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-[var(--gp-link)]" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--gp-ink)]">
                  Proveedor de Datos (Tasas)
                </h4>
                <p className="text-[11px] text-[var(--gp-ink-3)]">
                  Opciones 100% gratuitas y control de cuota
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSimulateDrawer(!showSimulateDrawer)}
              title="Ajustes de prueba y simulación de límites"
              className={`rounded-lg p-1 text-xs transition-colors ${
                showSimulateDrawer
                  ? 'bg-[var(--gp-tag-blue)] text-[var(--gp-link)]'
                  : 'text-[var(--gp-ink-3)] hover:bg-[var(--gp-elevated)] hover:text-[var(--gp-ink)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Test / Simulación Drawer */}
          {showSimulateDrawer && (
            <div className="my-2.5 rounded-xl border border-[var(--gp-line)] bg-[var(--gp-elevated)] p-2.5 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-[var(--gp-ink)]">
                    Simular límite en ExchangeRate-API
                  </span>
                  <p className="text-[10px] text-[var(--gp-ink-3)]">
                    Prueba la detección de cuota mensual superada
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSimulatedLimit('exchangerate_api')}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    providerStatuses.exchangerate_api.isLimitReached
                      ? 'bg-[#FF6B6F] text-white hover:bg-[#FF6B6F]/80'
                      : 'border border-[var(--gp-line)] bg-[var(--gp-surface)] text-[var(--gp-ink-2)] hover:border-[#FF6B6F] hover:text-[#FF6B6F]'
                  }`}
                >
                  {providerStatuses.exchangerate_api.isLimitReached
                    ? 'Quitar límite (Restablecer)'
                    : 'Activar límite (Probar)'}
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
                      ? 'cursor-not-allowed border-[#FF6B6F]/30 bg-[#3D1719]/20 opacity-80'
                      : isSelected
                        ? 'cursor-pointer border-[#7B93FF]/60 bg-[#1E2A5A]/30 shadow-sm'
                        : 'cursor-pointer border-transparent bg-transparent hover:border-[var(--gp-line)] hover:bg-[var(--gp-elevated)]'
                  }`}
                >
                  {/* Top Row: Icon, Name, and Status Badge */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-lg border border-[var(--gp-line)] bg-[var(--gp-surface)]">
                        {getProviderIcon(provider.id)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-xs font-semibold ${
                              isSelected
                                ? 'text-[var(--gp-ink)]'
                                : 'text-[var(--gp-ink-2)] group-hover:text-[var(--gp-ink)]'
                            }`}
                          >
                            {provider.name}
                          </span>
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 text-[#7B93FF]" />
                          )}
                        </div>
                        <span className="text-[10px] text-[var(--gp-ink-3)]">
                          {provider.source}
                        </span>
                      </div>
                    </div>

                    {/* Availability / Limit Indicator */}
                    <div className="flex flex-col items-end gap-1">
                      {isLimit ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FF6B6F]/20 px-2 py-0.5 text-[10px] font-bold text-[#FF6B6F]">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          Límite alcanzado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#22C55E]/15 px-2 py-0.5 text-[10px] font-bold text-[#4ADE80]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]"></span>
                          Disponible
                        </span>
                      )}

                      <span
                        className={`text-[9px] font-medium ${
                          provider.hasRateLimit
                            ? isLimit
                              ? 'text-[#FF6B6F]'
                              : 'text-[#FFB547]'
                            : 'text-[#7B93FF]'
                        }`}
                      >
                        {provider.rateLimitLabel}
                      </span>
                    </div>
                  </div>

                  {/* Provider Description */}
                  <p className="mt-1.5 text-[10.5px] leading-relaxed text-[var(--gp-ink-3)]">
                    {provider.description}
                  </p>

                  {/* Quota Details for Providers with Rate Limit */}
                  {provider.hasRateLimit && (
                    <div className="mt-2 rounded-lg border border-[var(--gp-line)]/50 bg-[var(--gp-surface)]/80 p-1.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-[var(--gp-ink-3)]">
                          {isLimit ? 'Cuota mensual agotada' : 'Peticiones usadas:'}
                        </span>
                        <span
                          className={`font-semibold ${
                            isLimit ? 'text-[#FF6B6F]' : 'text-[var(--gp-ink-2)]'
                          }`}
                        >
                          {status.usedRequests ?? 342} / {provider.monthlyLimit} req
                        </span>
                      </div>
                      {/* Progress Bar */}
                      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[var(--gp-line)]">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isLimit
                              ? 'w-full bg-[#FF6B6F]'
                              : 'w-[23%] bg-[#FFB547]'
                          }`}
                        />
                      </div>
                      {isLimit && (
                        <span className="mt-1 block text-[9.5px] text-[#FF6B6F]">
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
          <div className="mt-2.5 flex items-center justify-between border-t border-[var(--gp-line)] pt-2 text-[10px] text-[var(--gp-ink-3)]">
            <span>Cambio instantáneo en conversor y tablas</span>
            {activeProvider.sourceUrl !== '#' && (
              <a
                href={activeProvider.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[var(--gp-link)] hover:underline"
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
