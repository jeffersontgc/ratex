import type { Metadata, Viewport } from 'next'
import { Outfit, Work_Sans } from 'next/font/google'
import Script from 'next/script'
import React from 'react'
import { ADSENSE_SCRIPT_URL, APP_DESCRIPTION, APP_NAME, APP_TAGLINE } from '../src/utils/constants'
import SplashScreen from '../src/components/SplashScreen'
import './globals.css'

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
})

const workSans = Work_Sans({
  subsets: ['latin'],
  variable: '--font-work-sans',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

export const viewport: Viewport = {
  themeColor: '#f4f3ee',
  width: 'device-width',
  initialScale: 1,
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ratex-exchange.vercel.app'
const GA_MEASUREMENT_ID = 'G-HJ0TY847SG'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${APP_NAME} - ${APP_TAGLINE} | Tipos de Cambio en Tiempo Real`,
    template: `%s | ${APP_NAME}`,
  },
  description:
    'Conversor de divisas inteligente con tasas de cambio oficiales del Banco Central Europeo. Cotizaciones precisas para más de 160 monedas y Latinoamérica sin comisiones ocultas.',
  keywords: [
    'ratex',
    'ratex app',
    'conversor de divisas',
    'tipo de cambio',
    'tasas de cambio oficiales',
    'usd a mxn',
    'eur a usd',
    'dolar a peso',
    'cambio de moneda',
    'banco central europeo',
    'fintech',
    'forex',
  ],
  authors: [{ name: 'Ratex' }],
  creator: 'Ratex',
  publisher: 'Ratex',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: `${APP_NAME} - ${APP_TAGLINE}`,
    description:
      'Conversor de divisas oficial con datos en tiempo real del Banco Central Europeo y redes financieras globales.',
    url: siteUrl,
    siteName: APP_NAME,
    locale: 'es_LA',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${APP_NAME} - ${APP_TAGLINE}`,
    description:
      'Cotizaciones oficiales y conversión de divisas en tiempo real sin márgenes bancarios inflados.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  other: {
    'google-adsense-account': 'ca-pub-1043527544055863',
  },
}

// Structured Data: Schema.org JSON-LD
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      '@id': `${siteUrl}/#app`,
      name: APP_NAME,
      url: siteUrl,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript. Requires HTML5.',
      description: APP_DESCRIPTION,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      featureList: [
        'Conversión en tiempo real de más de 160 monedas mundiales',
        'Tasas oficiales del Banco Central Europeo (BCE)',
        'Series de tiempo históricas reales sin datos simulados',
        'Cálculo inverso inmediato',
      ],
    },
    {
      '@type': 'FinancialService',
      '@id': `${siteUrl}/#service`,
      name: APP_NAME,
      url: siteUrl,
      description: 'Plataforma de consulta y conversión de tipos de cambio de divisas de referencia.',
      currenciesAccepted: 'USD, EUR, GBP, MXN, BRL, COP, CLP, PEN, ARS',
      priceRange: 'Gratuito',
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: APP_NAME,
      description: APP_TAGLINE,
      inLanguage: 'es',
    },
  ],
}

export interface RootLayoutProps {
  children: React.ReactNode
}

const RootLayout = ({ children }: RootLayoutProps): React.JSX.Element => {
  return (
    <html
      lang="es"
      className={`${outfit.variable} ${workSans.variable} h-full antialiased`}
    >
      <head>
        {/* Preconnect to external critical CDNs */}
        <link rel="preconnect" href="https://api.frankfurter.dev" />
        <link rel="preconnect" href="https://flagicons.lipis.dev" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://cdn.jsdelivr.net" />
      </head>
      <body className="flex min-h-full flex-col font-body selection:bg-lime selection:text-forest">
        <SplashScreen />

        {/* Structured Data JSON-LD (en el body, como indica la guía de JSON-LD de Next.js) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />

        {/* Google AdSense (verificación y Auto Ads). Con next/script se inyecta tras la
            hidratación: como <script async> en <head> insertaba sus propios scripts antes
            de que React hidratara y provocaba un hydration mismatch. */}
        <Script
          id="google-adsense"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1043527544055863"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />

        {/* Google tag (gtag.js) */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>

        {children}
      </body>
    </html>
  )
}

export default RootLayout
