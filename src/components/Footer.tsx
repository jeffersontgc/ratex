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
import { TrendingUp, ExternalLink, ShieldCheck, Heart } from 'lucide-react'

export interface FooterProps {
  className?: string
}

const Footer: React.FC<FooterProps> = ({ className = '' }) => {
  const activeProvider = useRatesStore((state) => state.getActiveProviderInfo())

  return (
    <footer
      className={`w-full border-t border-[var(--gp-line)]/70 bg-[#07090e] py-12 text-[var(--gp-ink-3)] ${className}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-base font-extrabold tracking-tight text-white">
                {APP_NAME}
              </p>
              <p className="text-xs text-[var(--gp-ink-3)]">
                {UI_TEXTS.footerTagline}
              </p>
            </div>
          </div>

          {/* Provider Badge and Links */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 rounded-lg border border-[var(--gp-line)] bg-[var(--gp-surface)] px-3 py-1.5 text-[11px] text-[var(--gp-ink-2)]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
              <span>Fuente activa:</span>
              <strong className="text-white">{activeProvider.name}</strong>
            </div>

            <a
              href={activeProvider.sourceUrl !== '#' ? activeProvider.sourceUrl : API_DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-[var(--gp-ink-2)] transition-colors hover:text-white hover:bg-[var(--gp-elevated)]"
            >
              Documentación API <ExternalLink className="h-3 w-3" />
            </a>

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-[var(--gp-ink-2)] transition-colors hover:text-white hover:bg-[var(--gp-elevated)]"
            >
              GitHub <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Legal Disclaimer & Tech Info */}
        <div className="mt-8 border-t border-[var(--gp-line)]/50 pt-6 text-center text-xs text-[var(--gp-ink-3)]">
          <p className="max-w-2xl mx-auto leading-relaxed">
            Las tasas de cambio mostradas son exclusivamente de carácter referencial y provienen de protocolos abiertos y bancos centrales. No constituyen asesoramiento financiero ni cotización comercial vinculante.
          </p>
          <div className="mt-3 flex items-center justify-center gap-2 text-[11px]">
            <span>{APP_COPYRIGHT}</span>
            <span>·</span>
            <span>Hecho con precisión para la comunidad</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
