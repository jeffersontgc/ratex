import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://coinvert-five.vercel.app'
  const siteUrl = rawSiteUrl.replace(/\/$/, '')

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/lab-screens'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
