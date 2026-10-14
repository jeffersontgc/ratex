import React from 'react'
import Header from '../src/components/Header'
import Converter from '../src/components/Converter'
import Footer from '../src/components/Footer'
import SmoothAnchorScroll from '../src/components/SmoothAnchorScroll'
import { getRates } from '../src/services/rates.service'

const HomePage = async (): Promise<React.JSX.Element> => {
  const { rates, date, base } = await getRates()

  return (
    <>
      <a
        href="#converter"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-forest focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-lime"
      >
        Saltar al conversor
      </a>
      <Header />
      <Converter rates={rates} date={date} base={base} />
      <Footer />
      <SmoothAnchorScroll />
    </>
  )
}

export default HomePage
