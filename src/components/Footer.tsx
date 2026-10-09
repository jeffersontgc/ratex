"use client"

import React from 'react'
import {
  API_DOCS_URL,
  APP_COPYRIGHT,
  APP_NAME,
  GITHUB_REPO_URL,
} from '../utils/constants'
import { UI_TEXTS } from '../utils/data'
import { useRatesStore } from '../store/useRatesStore'

export interface FooterProps {
  className?: string
}

const Footer = ({ className = '' }: FooterProps): React.JSX.Element => {
  const activeProvider = useRatesStore((state) => state.getActiveProviderInfo())

  return (
    <footer
      className={`w-full border-t border-[var(--gp-line)] bg-[var(--gp-canvas)] py-10 text-[var(--gp-ink-3)] ${className}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-[8px] border border-[var(--gp-line)] bg-[var(--gp-surface)]">
              <span className="h-2 w-2 rounded-full bg-[var(--gp-pulse)]"></span>
            </div>
            <div>
              <p className="font-display text-sm font-bold tracking-tight text-[var(--gp-ink)]">
                {APP_NAME}
              </p>
              <p className="text-xs text-[var(--gp-ink-3)]">{UI_TEXTS.footerTagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-[var(--gp-ink-2)]">
            <span className="text-[var(--gp-ink-3)]">
              Proveedor actual: <strong className="text-[var(--gp-ink)]">{activeProvider.name}</strong> ({activeProvider.rateLimitLabel})
            </span>
            <a
              href={activeProvider.sourceUrl !== '#' ? activeProvider.sourceUrl : API_DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[var(--gp-ink)]"
            >
              Documentación API
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[var(--gp-ink)]"
            >
              GitHub
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-[var(--gp-line)] pt-5 text-center text-xs text-[var(--gp-ink-3)]">
          <p>
            Datos provistos por {activeProvider.name} ({activeProvider.source}). Soporte para múltiples APIs gratuitas y control de cuota de peticiones.
          </p>
          <p className="mt-1">{APP_COPYRIGHT}</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
