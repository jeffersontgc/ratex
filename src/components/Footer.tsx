"use client"

import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { ADSENSE_SLOTS, API_DOCS_URL, APP_COPYRIGHT, APP_NAME, GITHUB_REPO_URL } from '../utils/constants'
import { NAV_ITEMS, UI_TEXTS } from '../utils/data'
import { useRatesStore } from '../store/useRatesStore'
import AdBanner from './AdBanner'

export interface FooterProps {
  className?: string
}

const EXTERNAL_LINK_CLASSES =
  'inline-flex min-h-11 items-center gap-1.5 text-forest-ink/80 transition-colors duration-200 hover:text-lime'

const Footer = ({ className = '' }: FooterProps): React.JSX.Element => {
  const activeProvider = useRatesStore((state) => state.getActiveProviderInfo())
  const providerDocsUrl = activeProvider.sourceUrl !== '#' ? activeProvider.sourceUrl : API_DOCS_URL

  return (
    <footer className={`w-full px-3 pb-3 sm:px-6 sm:pb-6 lg:px-8 ${className}`}>
      <AdBanner dataAdSlot={ADSENSE_SLOTS.footer} className="!mt-0 !mb-4 !max-w-7xl !px-0" />

      <div className="dot-grid mx-auto max-w-7xl overflow-hidden rounded-3xl bg-forest px-6 pb-8 pt-10 text-forest-ink sm:px-10 lg:px-12 lg:pt-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-display text-5xl font-semibold leading-none text-white sm:text-7xl lg:text-8xl">
              {APP_NAME}
              <span className="text-lime">.</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-forest-ink/80">{UI_TEXTS.footerTagline}</p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest-ink/10 px-3 py-1.5 text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" aria-hidden="true" />
              Fuente activa: <strong className="font-semibold text-white">{activeProvider.name}</strong>
            </p>
          </div>

          <nav aria-label="Secciones del pie" className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime">Explorar</p>
            <ul className="mt-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a href={item.href} className={EXTERNAL_LINK_CLASSES}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime">Recursos</p>
            <ul className="mt-3">
              <li>
                <a href={providerDocsUrl} target="_blank" rel="noopener noreferrer" className={EXTERNAL_LINK_CLASSES}>
                  Documentación API <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer" className={EXTERNAL_LINK_CLASSES}>
                  GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-forest-ink/15 pt-6 text-xs text-forest-ink/70 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-2xl leading-relaxed">
            Tasas de carácter referencial procedentes de protocolos abiertos y bancos centrales. No
            constituyen asesoramiento financiero ni una cotización comercial vinculante.
          </p>
          <p className="shrink-0">{APP_COPYRIGHT}</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
