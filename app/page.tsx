import React from 'react'
import Header from '../src/components/Header'
import Converter from '../src/components/Converter'
import Footer from '../src/components/Footer'
import { getRates } from '../src/services/rates.service'

const HomePage = async (): Promise<React.JSX.Element> => {
  const { rates, date, base } = await getRates()

  return (
    <>
      <Header />
      <Converter rates={rates} date={date} base={base} />
      <Footer />
    </>
  )
}

export default HomePage
