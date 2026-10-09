"use client"

import React, { useEffect, useRef } from 'react'

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>
  }
}

export interface AdBannerProps {
  /**
   * AdSense slot ID (e.g. "1234567890").
   * Si no se proporciona aún, funciona en modo responsive automático.
   */
  dataAdSlot?: string
  dataAdFormat?: 'auto' | 'fluid' | 'rectangle' | 'horizontal'
  dataFullWidthResponsive?: boolean
  className?: string
  label?: string
}

export const AdBanner: React.FC<AdBannerProps> = ({
  dataAdSlot = '7591577720',
  dataAdFormat = 'auto',
  dataFullWidthResponsive = true,
  className = '',
  label = 'PUBLICIDAD',
}) => {
  const adRef = useRef<HTMLModElement | null>(null)
  const isInitialized = useRef<boolean>(false)

  useEffect(() => {
    // Evitar inicializar dos veces en modo estricto de React o re-renders
    if (isInitialized.current) return

    try {
      if (typeof window !== 'undefined') {
        const adsbygoogle = window.adsbygoogle || []
        adsbygoogle.push({})
        isInitialized.current = true
      }
    } catch {
      // Ignorar errores si AdSense ya se ejecutó o está bloqueado por AdBlocker
    }
  }, [])

  return (
    <aside
      aria-label="Espacio publicitario"
      className={`mx-auto my-6 w-full max-w-5xl px-4 ${className}`}
    >
      <div className="relative overflow-hidden rounded-2xl border border-[var(--au-line)] bg-[var(--au-surface)]/60 p-3 text-center backdrop-blur-md">
        {/* Etiqueta requerida por las políticas de Google AdSense */}
        <div className="mb-2 flex items-center justify-center gap-2">
          <span className="h-px w-6 bg-gradient-to-r from-transparent to-violet-500/40" />
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--au-ink-muted)]">
            {label}
          </span>
          <span className="h-px w-6 bg-gradient-to-l from-transparent to-violet-500/40" />
        </div>

        {/* Contenedor del anuncio */}
        <div className="flex min-h-[90px] w-full items-center justify-center overflow-hidden">
          <ins
            ref={adRef}
            className="adsbygoogle"
            style={{ display: 'block', width: '100%' }}
            data-ad-client="ca-pub-1043527544055863"
            data-ad-slot={dataAdSlot || undefined}
            data-ad-format={dataAdFormat}
            data-full-width-responsive={dataFullWidthResponsive ? 'true' : 'false'}
          />
        </div>
      </div>
    </aside>
  )
}

export default AdBanner
