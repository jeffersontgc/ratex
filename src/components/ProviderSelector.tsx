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
  type LucideIcon,
} from 'lucide-react'
import { useRatesStore } from '../store/useRatesStore'
import { ProviderId, PROVIDERS_LIST, ProviderInfo, ProviderStatus } from '../types/provider.types'

export interface ProviderSelectorProps {
  className?: string
}

const PROVIDER_ICONS: Record<ProviderId, LucideIcon> = {
  frankfurter: ShieldCheck,
  currency_api: Globe2,
  exchangerate_api: Zap,
  local_cache: HardDrive,
}

const DEFAULT_PROVIDER_STATUS: ProviderStatus = {
  isAvailable: true,
  isLimitReached: false,
  statusLabel: 'Disponible',
}

const getQuotaBadge = (isLimitReached: boolean, hasRateLimit: boolean): { label: string; className: string } => {
  if (isLimitReached) return { label: 'Límite', className: 'bg-down-soft text-down' }
  if (hasRateLimit) return { label: '1,500/m', className: 'bg-warn-soft text-warn' }
  return { label: 'Ilimitado', className: 'bg-lime-soft text-forest' }
}

const getTriggerClasses = (isLimitReached: boolean, isOpen: boolean): string => {
  if (isLimitReached) return 'border-down bg-down-soft text-down'
  if (isOpen) return 'border-ink bg-surface text-ink'
  return 'border-line bg-surface text-ink-2 hover:border-ink hover:text-ink'
}

const getProviderCardClasses = (isLimit: boolean, isSelected: boolean): string => {
  if (isLimit) return 'cursor-not-allowed border-down/30 bg-down-soft opacity-80'
  if (isSelected) return 'cursor-pointer border-forest bg-lime-soft'
  return 'cursor-pointer border-line hover:border-ink'
}

const StatusDot = ({ isLoading, isLimitReached }: { isLoading: boolean; isLimitReached: boolean }): React.JSX.Element => {
  if (isLoading) return <RefreshCw className="h-3 w-3 animate-spin text-ink-3" aria-hidden="true" />

  const colorClass = isLimitReached ? 'bg-down' : 'bg-up'
  return (
    <span className="relative flex h-2 w-2" aria-hidden="true">
      <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${colorClass}`} />
      <span className={`relative inline-flex h-2 w-2 rounded-full ${colorClass}`} />
    </span>
  )
}

export const ProviderSelector = ({ className = '' }: ProviderSelectorProps): React.JSX.Element => {
  const [isOpen, setIsOpen] = useState(false)
  const [isSimulatorShown, setIsSimulatorShown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const activeProviderId = useRatesStore((state) => state.activeProviderId)
  const providerStatuses = useRatesStore((state) => state.providerStatuses)
  const isLoading = useRatesStore((state) => state.isLoading)
  const switchProvider = useRatesStore((state) => state.switchProvider)
  const toggleSimulatedLimit = useRatesStore((state) => state.toggleSimulatedLimit)
  const activeProvider = useRatesStore((state) => state.getActiveProviderInfo())

  const activeStatus = providerStatuses[activeProviderId] ?? DEFAULT_PROVIDER_STATUS
  const quotaBadge = getQuotaBadge(activeStatus.isLimitReached, activeProvider.hasRateLimit)
  const isExchangeRateLimited = providerStatuses.exchangerate_api.isLimitReached

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent): void => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setIsOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleSelect = async (provider: ProviderInfo): Promise<void> => {
    if (providerStatuses[provider.id]?.isLimitReached) return
    if (provider.id !== activeProviderId) await switchProvider(provider.id)
    setIsOpen(false)
  }

  return (
    <div className={`relative z-50 ${className}`} ref={dropdownRef}>
      <button
        type="button"
        id="api-provider-switch"
        aria-label={`Proveedor de tasas: ${activeProvider.name}. Cambiar proveedor`}
        aria-expanded={isOpen}
        aria-controls="provider-panel"
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        className={`group flex h-11 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm transition-colors duration-200 ${getTriggerClasses(activeStatus.isLimitReached, isOpen)}`}
      >
        <StatusDot isLoading={isLoading} isLimitReached={activeStatus.isLimitReached} />
        <span className="hidden text-xs text-ink-3 xl:inline">Fuente:</span>
        <span className="max-w-[6.5rem] truncate font-semibold text-ink">{activeProvider.shortName}</span>
        <span className={`hidden rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none xl:inline-block ${quotaBadge.className}`}>
          {quotaBadge.label}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-ink-3 transition-transform duration-200 group-hover:text-ink ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id="provider-panel"
          aria-label="Proveedores de datos de tasas"
          className="fixed inset-x-3 top-[4.5rem] z-[100] max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-3xl border border-line bg-surface p-4 shadow-lift sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[380px]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
            <div className="flex items-center gap-2.5">
              <Server className="h-4 w-4 text-forest" aria-hidden="true" />
              <div>
                <p className="font-display text-base font-semibold text-ink">Proveedor de tasas</p>
                <p className="text-xs text-ink-3">Fuentes en vivo y control de cuotas</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsSimulatorShown((isShown) => !isShown)}
              aria-label="Ajustes de simulación de límites"
              aria-pressed={isSimulatorShown}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
                isSimulatorShown ? 'bg-forest text-lime' : 'text-ink-3 hover:bg-sunken hover:text-ink'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {isSimulatorShown && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-sunken p-3 text-xs">
              <div>
                <p className="font-semibold text-ink">Simular límite en ExchangeRate-API</p>
                <p className="text-ink-3">Prueba el failover ante cuota superada</p>
              </div>
              <button
                type="button"
                onClick={() => toggleSimulatedLimit('exchangerate_api')}
                className={`min-h-9 shrink-0 cursor-pointer rounded-full px-3 font-semibold transition-colors ${
                  isExchangeRateLimited
                    ? 'bg-down text-white'
                    : 'border border-line-strong bg-surface text-ink hover:border-down hover:text-down'
                }`}
              >
                {isExchangeRateLimited ? 'Quitar límite' : 'Probar límite'}
              </button>
            </div>
          )}

          <ul className="mt-3 space-y-2">
            {PROVIDERS_LIST.map((provider) => {
              const isSelected = provider.id === activeProviderId
              const status = providerStatuses[provider.id] ?? DEFAULT_PROVIDER_STATUS
              const isLimit = status.isLimitReached
              const ProviderIcon = PROVIDER_ICONS[provider.id]

              return (
                <li key={provider.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(provider)}
                    disabled={isLimit}
                    aria-pressed={isSelected}
                    className={`flex w-full flex-col rounded-2xl border p-3 text-left transition-colors ${getProviderCardClasses(isLimit, isSelected)}`}
                  >
                    <span className="flex w-full items-center justify-between gap-2">
                      <span className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-forest ring-1 ring-line">
                          <ProviderIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                            {provider.name}
                            {isSelected && <Check className="h-3.5 w-3.5 text-forest" aria-hidden="true" />}
                          </span>
                          <span className="block text-[11px] text-ink-3">{provider.source}</span>
                        </span>
                      </span>

                      <span className="flex flex-col items-end gap-1">
                        {isLimit ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-down-soft px-2 py-0.5 text-[11px] font-semibold text-down">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            Límite alcanzado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-up-soft px-2 py-0.5 text-[11px] font-semibold text-up">
                            <span className="h-1.5 w-1.5 rounded-full bg-up" aria-hidden="true" />
                            Disponible
                          </span>
                        )}
                        <span className="text-[11px] text-ink-3">{provider.rateLimitLabel}</span>
                      </span>
                    </span>

                    <span className="mt-2 block text-xs leading-relaxed text-ink-3">{provider.description}</span>

                    {provider.hasRateLimit && (
                      <span className="mt-2 block rounded-xl bg-surface p-2 ring-1 ring-line">
                        <span className="flex items-center justify-between text-[11px]">
                          <span className="text-ink-3">{isLimit ? 'Cuota mensual agotada' : 'Peticiones usadas'}</span>
                          <span className={`font-semibold ${isLimit ? 'text-down' : 'text-ink'}`}>
                            {status.usedRequests ?? 342} / {provider.monthlyLimit} req
                          </span>
                        </span>
                        <span className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-sunken">
                          <span className={`block h-full ${isLimit ? 'w-full bg-down' : 'w-[23%] bg-warn'}`} />
                        </span>
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs text-ink-3">
            <span>Cambia conversor y tablas al instante</span>
            {activeProvider.sourceUrl !== '#' && (
              <a
                href={activeProvider.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-9 items-center gap-1 font-semibold text-forest hover:underline"
              >
                Docs <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default ProviderSelector
