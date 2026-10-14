"use client"

import React, { useCallback, useEffect, useState } from 'react'
import { ArrowUpRight, ScanLine } from 'lucide-react'
import { useRatesStore } from '../../store/useRatesStore'
import CalculatorScanner from './CalculatorScanner'
import HudScanner from './HudScanner'
import LensScanner from './LensScanner'
import ReceiptScanner from './ReceiptScanner'
import ScannerPortal from './ScannerPortal'
import TagScanner from './TagScanner'
import { SCANNER_PROPOSALS, type ScannerProposalId } from './proposals.data'
import type { ScannerViewProps } from './scanner.types'

export interface ScannerLabProps {
  rates: Record<string, number>
  date: string
  base?: string
}

const PROPOSAL_VIEWS: Record<ScannerProposalId, (props: ScannerViewProps) => React.JSX.Element> = {
  lens: LensScanner,
  receipt: ReceiptScanner,
  tag: TagScanner,
  calculator: CalculatorScanner,
  hud: HudScanner,
}

/**
 * Página interna para comparar las 5 propuestas del escáner con la cámara real.
 */
const ScannerLab = ({ rates, date, base }: ScannerLabProps): React.JSX.Element => {
  const setInitialRates = useRatesStore((state) => state.setInitialRates)
  const [openProposalId, setOpenProposalId] = useState<ScannerProposalId | null>(null)
  const handleClose = useCallback(() => setOpenProposalId(null), [])

  useEffect(() => {
    setInitialRates(rates, date, base)
  }, [rates, date, base, setInitialRates])

  const openProposal = SCANNER_PROPOSALS.find((proposal) => proposal.id === openProposalId)
  const OpenView = openProposalId ? PROPOSAL_VIEWS[openProposalId] : null

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink-3">
        <ScanLine className="h-4 w-4 text-forest" aria-hidden="true" />
        Laboratorio interno · no indexado
      </p>
      <h1 className="font-display mt-3 text-4xl font-semibold leading-[1.05] text-ink sm:text-6xl">
        5 propuestas para el escáner de precios
      </h1>
      <p className="mt-4 max-w-2xl text-base text-ink-3">
        Todas usan la misma lógica de cámara y OCR; solo cambia la experiencia. Ábrelas en el móvil para probar con
        la cámara trasera, o sube una foto de una etiqueta desde el escritorio.
      </p>

      <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SCANNER_PROPOSALS.map((proposal) => (
          <li key={proposal.id}>
            <article className={`flex h-full flex-col rounded-3xl p-6 ${proposal.isDark ? 'dot-grid bg-night text-white' : 'tile'}`}>
              <div className="flex items-center justify-between">
                <span className={`font-display text-sm tabular-nums ${proposal.isDark ? 'text-lime' : 'text-ink-3'}`}>{proposal.index}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${proposal.isDark ? 'bg-white/10' : 'bg-sunken text-ink-2'}`}>
                  {proposal.isDark ? 'Tono oscuro' : 'Tono claro'}
                </span>
              </div>
              <h2 className="font-display mt-6 text-3xl font-semibold">{proposal.name}</h2>
              <p className={`mt-2 text-sm leading-relaxed ${proposal.isDark ? 'text-white/75' : 'text-ink-3'}`}>{proposal.concept}</p>
              <ul className={`mt-4 space-y-1.5 text-sm ${proposal.isDark ? 'text-white/90' : 'text-ink-2'}`}>
                {proposal.highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" aria-hidden="true" />
                    {highlight}
                  </li>
                ))}
              </ul>
              <p className={`mt-4 text-xs ${proposal.isDark ? 'text-white/60' : 'text-ink-3'}`}>Ideal para: {proposal.bestFor}</p>
              <div className="mt-auto pt-6">
                <button
                  type="button"
                  onClick={() => setOpenProposalId(proposal.id)}
                  className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-lime font-semibold text-forest transition-colors hover:bg-lime-strong"
                >
                  Probar «{proposal.name}»
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <ScannerPortal isOpen={OpenView !== null} onClose={handleClose} label={`Escáner de precios · ${openProposal?.name ?? ''}`}>
        {OpenView && <OpenView onClose={handleClose} />}
      </ScannerPortal>
    </main>
  )
}

export default ScannerLab
