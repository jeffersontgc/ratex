"use client"

import { useEffect } from 'react'
import { findHashTarget, scrollToHashTarget } from '../utils/smoothScroll'

/**
 * Intercepta los enlaces internos (#seccion) de toda la página —header, footer, menú
 * móvil— y los anima con scrollToHashTarget. No renderiza nada.
 */
const SmoothAnchorScroll = (): null => {
  useEffect(() => {
    const handleClick = (event: MouseEvent): void => {
      const isModifiedClick = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      if (event.defaultPrevented || isModifiedClick || !(event.target instanceof Element)) return

      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!link) return

      const hash = link.hash
      const target = findHashTarget(hash)
      if (!target) return

      event.preventDefault()
      // Un frame de espera: si el clic cerró el menú móvil, el header ya tiene su alto final
      requestAnimationFrame(() => scrollToHashTarget(hash, target))
    }

    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  return null
}

export default SmoothAnchorScroll
