"use client"

import React, { useEffect, useState } from 'react'
import { APP_NAME, SPLASH_FADE_MS, SPLASH_MIN_VISIBLE_MS } from '../utils/constants'

type SplashPhase = 'visible' | 'leaving' | 'gone'

/**
 * Pantalla de carga inicial. Se renderiza en el HTML del servidor (aparece antes que el JS)
 * y se retira con un fundido cuando la página termina de cargar (`window.load`).
 * Si el JS falla o un script externo nunca termina, la clase `splash-failsafe`
 * la oculta por CSS a los pocos segundos: nunca bloquea la página.
 */
const SplashScreen = (): React.JSX.Element | null => {
  const [phase, setPhase] = useState<SplashPhase>('visible')

  useEffect(() => {
    let leaveTimer: ReturnType<typeof setTimeout> | undefined
    let removeTimer: ReturnType<typeof setTimeout> | undefined

    const scheduleHide = (): void => {
      // performance.now() cuenta desde el inicio de la navegación
      const remainingMs = Math.max(0, SPLASH_MIN_VISIBLE_MS - performance.now())
      leaveTimer = setTimeout(() => {
        setPhase('leaving')
        removeTimer = setTimeout(() => setPhase('gone'), SPLASH_FADE_MS)
      }, remainingMs)
    }

    if (document.readyState === 'complete') {
      scheduleHide()
    } else {
      window.addEventListener('load', scheduleHide, { once: true })
    }

    return () => {
      window.removeEventListener('load', scheduleHide)
      clearTimeout(leaveTimer)
      clearTimeout(removeTimer)
    }
  }, [])

  if (phase === 'gone') return null

  return (
    <div
      role="status"
      aria-live="polite"
      style={{ transitionDuration: `${SPLASH_FADE_MS}ms` }}
      className={`splash-failsafe dot-grid fixed inset-0 z-[2000] flex flex-col items-center justify-center bg-forest text-forest-ink transition-opacity ${
        phase === 'leaving' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <span
        aria-hidden="true"
        className="font-display flex h-20 w-20 animate-pulse items-center justify-center rounded-3xl bg-lime text-5xl font-bold text-forest shadow-lift"
      >
        R
      </span>
      <p className="font-display mt-6 text-4xl font-semibold text-white">
        {APP_NAME}
        <span className="text-lime">.</span>
      </p>

      <div aria-hidden="true" className="mt-8 h-1 w-40 overflow-hidden rounded-full bg-forest-ink/15">
        <span className="splash-progress block h-full w-1/3 rounded-full bg-lime" />
      </div>
      <p className="mt-4 text-sm text-forest-ink/80">Cargando tasas oficiales…</p>
    </div>
  )
}

export default SplashScreen
