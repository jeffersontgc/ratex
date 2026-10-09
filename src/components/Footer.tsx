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
import AdBanner from './AdBanner'
import { TrendingUp, ExternalLink, ShieldCheck, Heart } from 'lucide-react'

export interface FooterProps {
  className?: string
}

const Footer: React.FC<FooterProps> = ({ className = '' }) => {
  const activeProvider = useRatesStore((state) => state.getActiveProviderInfo())

  return (
    <footer
      className={`w-full border-t border-[var(--au-line)] bg-[var(--au-void)]/95 py-12 text-[var(--au-ink-muted)] relative overflow-hidden ${className}`}
    >
      {/* Subtle Aurora top ambient line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Footer Ads: ca-pub-1043527544055863 / 7328777287 */}
        <div className="mb-10">
          <AdBanner dataAdSlot="7328777287" className="!my-0 !px-0" />
        </div>

        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-cyan-500 p-px shadow-lg shadow-violet-500/20">
              <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[var(--au-void)]/80 text-violet-300 backdrop-blur-sm">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <div>
              <p className="font-display text-base font-extrabold tracking-tight text-white">
                {APP_NAME}
              </p>
              <p className="text-xs text-[var(--au-ink-muted)]">
                {UI_TEXTS.footerTagline}
              </p>
            </div>
          </div>

          {/* Provider Badge and Links */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 rounded-xl border border-[var(--au-line)] bg-[var(--au-surface)] px-3 py-1.5 text-[11px] text-[var(--au-ink-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
              <span>Fuente activa:</span>
              <strong className="text-white">{activeProvider.name}</strong>
            </div>

            <a
              href={activeProvider.sourceUrl !== '#' ? activeProvider.sourceUrl : API_DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[var(--au-ink-secondary)] transition-all hover:bg-[var(--au-elevated)] hover:text-white"
            >
              Documentación API <ExternalLink className="h-3 w-3" />
            </a>

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[var(--au-ink-secondary)] transition-all hover:bg-[var(--au-elevated)] hover:text-white"
            >
              GitHub <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Legal Disclaimer & Tech Info */}
        <div className="mt-8 border-t border-[var(--au-line)]/60 pt-6 text-center text-xs text-[var(--au-ink-muted)]">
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
