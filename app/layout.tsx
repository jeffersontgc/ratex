import type { Metadata } from 'next'
import { Sora, DM_Sans } from 'next/font/google'
import React from 'react'
import { APP_DESCRIPTION, APP_NAME, APP_TAGLINE } from '../src/utils/constants'
import './globals.css'

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  weight: ['600', '700'],
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  weight: ['400', '500', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: `${APP_NAME} - ${APP_TAGLINE}`,
  description: APP_DESCRIPTION,
}

export interface RootLayoutProps {
  children: React.ReactNode
}

const RootLayout = ({ children }: RootLayoutProps): React.JSX.Element => {
  return (
    <html
      lang="es"
      className={`${sora.variable} ${dmSans.variable} dark h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-body selection:bg-[#4C6FFF]/20 selection:text-[#7B93FF]">
        {children}
      </body>
    </html>
  )
}

export default RootLayout
