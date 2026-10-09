# Plan de Acción Priorizado: SEO para Coinvert

Este plan de acción clasifica las tareas según su impacto directo en indexación y posicionamiento orgánico.

---

## Matriz de Prioridades

```
Impacto Alto │ [Fase 1] Schema JSON-LD      │ [Fase 1] Robots.txt & Sitemap
             │ [Fase 1] OpenGraph & Meta    │ [Fase 2] Páginas por Divisa
             ├──────────────────────────────┼─────────────────────────────
Impacto Medio│ [Fase 2] Seguridad Headers   │ [Fase 2] llms.txt para IA
             │ [Fase 3] FAQ con Schema      │ [Fase 3] Preconnect Banderas
             └──────────────────────────────┴─────────────────────────────
                           Esfuerzo Bajo                  Esfuerzo Medio
```

---

## Fase 1: Correcciones Críticas (Semana 1 - Inmediato)
*Objetivo: Habilitar indexación limpia, evitar contenido duplicado y activar fragmentos enriquecidos.*

### 1.1. Crear archivo `app/robots.ts`
- **Prioridad:** Crítica
- **Impacto:** Permite a los bots rastrear las páginas de usuario y bloquea endpoints internos `/api/*`.
- **Implementación:**
  ```typescript
  import { MetadataRoute } from 'next'

  export default function robots(): MetadataRoute.Robots {
    return {
      rules: {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
      sitemap: 'https://coinvert.app/sitemap.xml',
    }
  }
  ```

### 1.2. Crear archivo `app/sitemap.ts`
- **Prioridad:** Alta
- **Impacto:** Indexa la URL principal y futuros pares dinámicos con fecha de última modificación y frecuencia horaria.
- **Implementación:**
  ```typescript
  import { MetadataRoute } from 'next'

  export default function sitemap(): MetadataRoute.Sitemap {
    return [
      {
        url: 'https://coinvert.app',
        lastModified: new Date(),
        changeFrequency: 'hourly',
        priority: 1.0,
      },
    ]
  }
  ```

### 1.3. Incorporar Schema.org JSON-LD en `app/layout.tsx`
- **Prioridad:** Crítica
- **Impacto:** Permite a Google categorizar Coinvert como `WebApplication` financiera.
- **Tipos de Schema recomendados:** `WebApplication`, `FinancialService`, `ExchangeRateSpecification`.

### 1.4. Ampliar metadatos OpenGraph y Twitter en `app/layout.tsx`
- **Prioridad:** Alta
- **Impacto:** Genera tarjetas visuales completas al compartir en WhatsApp, Telegram, X y LinkedIn.

---

## Fase 2: Mejoras de Alto Impacto (Semanas 2-3)
*Objetivo: Optimizar para motores de búsqueda con IA y reforzar seguridad de cabeceras.*

### 2.1. Crear archivo `/llms.txt`
- **Prioridad:** Media / Alta
- **Impacto:** Estructura en Markdown optimizada para que ChatGPT, Claude y Perplexity reconozcan a Coinvert como fuente primaria de cotizaciones fiduciarias.

### 2.2. Cabeceras HTTP de Seguridad en `next.config.ts`
- **Prioridad:** Media
- **Impacto:** Previene clickjacking (`X-Frame-Options`), inyección de scripts (`X-Content-Type-Options: nosniff`) y mejora la puntuación técnica de Google.

---

## Fase 3: Estrategia de Contenido y Long-Tail (Mes 2)
*Objetivo: Captar tráfico orgánico de búsquedas específicas de divisas.*

### 3.1. Páginas dinámicas por par de divisas (`/conversor/[from]-[to]`)
- Rutas automáticas para pares de alto volumen de búsqueda en Latinoamérica:
  - `/conversor/usd-a-mxn`
  - `/conversor/usd-a-cop`
  - `/conversor/usd-a-eur`
  - `/conversor/eur-a-usd`
- Cada página incluye su propio `title`, `description` y gráfico histórico de los últimos 30 días.

### 3.2. Sección interactiva de Preguntas Frecuentes (FAQ)
- Marcar con `FAQPage` de Schema.org para aparecer en los resultados desplegables de búsqueda de Google.
