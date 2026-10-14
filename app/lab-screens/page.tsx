import React from 'react'
import type { Metadata } from 'next'
import ScannerLab from '../../src/components/scanner/ScannerLab'
import { getRates } from '../../src/services/rates.service'

export const metadata: Metadata = {
  title: 'Laboratorio · Escáner de precios',
  robots: { index: false, follow: false },
}

const ScannerLabPage = async (): Promise<React.JSX.Element> => {
  const { rates, date, base } = await getRates()
  return <ScannerLab rates={rates} date={date} base={base} />
}

export default ScannerLabPage
