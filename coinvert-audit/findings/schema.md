# Hallazgos de Datos Estructurados (Schema.org / JSON-LD)

**Puntuación:** 0 / 100  
**Impacto:** Crítico (10% de la ponderación global)

---

## 1. Diagnóstico Actual

Al inspeccionar el HTML generado por Next.js, **no se encontró ninguna etiqueta `<script type="application/ld+json">`**.

Google y Bing utilizan datos estructurados para comprender el propósito de la página y mostrar fragmentos enriquecidos (Rich Results) en los resultados de búsqueda.

---

## 2. Esquemas Recomendados para Coinvert

### 2.1. `WebApplication` y `FinancialService`
Permite a los motores identificar la herramienta como una calculadora financiera y conversor de moneda:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": "https://coinvert.app/#app",
      "name": "Coinvert",
      "url": "https://coinvert.app",
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "All",
      "browserRequirements": "Requires JavaScript. Requires HTML5.",
      "description": "Conversor de divisas inteligente con tasas de cambio oficiales del Banco Central Europeo y redes globales en tiempo real.",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      }
    },
    {
      "@type": "Organization",
      "@id": "https://coinvert.app/#organization",
      "name": "Coinvert",
      "url": "https://coinvert.app",
      "logo": "https://coinvert.app/icon.png"
    }
  ]
}
```

### 2.2. Implementación en Next.js
Se puede inyectar directamente en el `<head>` de [`app/layout.tsx`](file:///c:/Users/jeffersondev/Documents/coinvert/app/layout.tsx) de forma segura.
