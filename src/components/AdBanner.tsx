"use client"

import React, { useEffect, useRef } from 'react'
import { ADSENSE_CLIENT_ID } from '../utils/constants'

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>
  }
}

export interface AdBannerProps {
  /** ID del bloque de anuncio de AdSense («data-ad-slot»). Sin él no se renderiza nada. */
  dataAdSlot: string | null
  dataAdFormat?: 'auto' | 'fluid' | 'rectangle' | 'horizontal'
  dataFullWidthResponsive?: boolean
  className?: string
  label?: string
}

// Fuera de producción los anuncios se piden en modo prueba: las visitas y clics propios
// durante el desarrollo no cuentan como tráfico inválido para la cuenta.
const IS_AD_TEST_MODE = process.env.NODE_ENV !== 'production'

export const AdBanner = ({
  dataAdSlot,
  dataAdFormat = 'auto',
  dataFullWidthResponsive = true,
  className = '',
  label = 'PUBLICIDAD',
}: AdBannerProps): React.JSX.Element | null => {
  const isRequestedRef = useRef<boolean>(false)

  useEffect(() => {
    // Una sola petición por bloque (el modo estricto de React monta dos veces en desarrollo)
    if (!dataAdSlot || isRequestedRef.current) return
    isRequestedRef.current = true

    try {
      // Si el script aún no cargó, la cola se procesa en cuanto llegue
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      // Bloqueador de anuncios o bloque ya procesado: el espacio se oculta vía data-ad-status
    }
  }, [dataAdSlot])

  if (!dataAdSlot) return null

  return (
    <aside
      aria-label="Espacio publicitario"
      // AdSense marca data-ad-status="unfilled" cuando no tiene anuncio: no dejamos un hueco vacío
      className={`mx-auto my-6 w-full max-w-5xl px-4 has-[ins[data-ad-status=unfilled]]:hidden ${className}`}
    >
      <div className="rounded-3xl border border-dashed border-line-strong bg-surface/60 p-3 text-center">
        {/* Etiqueta requerida por las políticas de Google AdSense */}
        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-ink-3">{label}</p>

        {/* Alto mínimo reservado para que la carga del anuncio no desplace el contenido */}
        <div className="flex min-h-[90px] w-full items-center justify-center overflow-hidden">
          <ins
            className="adsbygoogle"
            style={{ display: 'block', width: '100%' }}
            data-ad-client={ADSENSE_CLIENT_ID}
            data-ad-slot={dataAdSlot}
            data-ad-format={dataAdFormat}
            data-full-width-responsive={dataFullWidthResponsive ? 'true' : 'false'}
            data-adtest={IS_AD_TEST_MODE ? 'on' : undefined}
          />
        </div>
      </div>
    </aside>
  )
}

export default AdBanner
