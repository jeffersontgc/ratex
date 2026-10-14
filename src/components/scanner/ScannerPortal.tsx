"use client"

import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useIsClient } from '../../hooks/useIsClient'

export interface ScannerPortalProps {
  isOpen: boolean
  onClose: () => void
  label: string
  children: React.ReactNode
}

const SCANNER_BODY_CLASS = 'scanner-active'

/**
 * Capa a pantalla completa para cualquier variante del escáner: bloquea el scroll,
 * oculta el header de la app y cierra con Escape. Los hijos solo se montan abiertos,
 * así cada apertura empieza con estado limpio y la cámara se libera al cerrar.
 */
const ScannerPortal = ({ isOpen, onClose, label, children }: ScannerPortalProps): React.JSX.Element | null => {
  const isClient = useIsClient()

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose()
    }

    document.body.classList.add(SCANNER_BODY_CLASS)
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.classList.remove(SCANNER_BODY_CLASS)
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen || !isClient) return null

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[1000] h-[100dvh] w-screen overflow-hidden">
      {children}
    </div>,
    document.body,
  )
}

export default ScannerPortal
