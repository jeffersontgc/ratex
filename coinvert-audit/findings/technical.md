# Hallazgos Técnicos de SEO (Technical SEO)

**Puntuación:** 52 / 100  
**Impacto:** Crítico (22% de la ponderación global)

---

## 1. Estado de Rastreo e Indexación

### Hallazgo 1.1: Ausencia de `robots.txt`
- **Severidad:** Crítica
- **Evidencia:** Una solicitud a `http://localhost:3000/robots.txt` devuelve código 404.
- **Consecuencia:** Los motores de búsqueda rastrean rutas de API internas (`/api/rates`, `/api/history`) desperdiciando presupuesto de rastreo (crawl budget).
- **Solución recomendada:** Crear `app/robots.ts` en Next.js.

### Hallazgo 1.2: Ausencia de `sitemap.xml`
- **Severidad:** Alta
- **Evidencia:** `http://localhost:3000/sitemap.xml` devuelve 404.
- **Consecuencia:** Googlebot no recibe un inventario oficial de URLs con sus fechas de modificación.
- **Solución recomendada:** Crear `app/sitemap.ts`.

### Hallazgo 1.3: Falta de etiqueta `canonical`
- **Severidad:** Alta
- **Evidencia:** El `<head>` carece de `<link rel="canonical" href="...">`.
- **Consecuencia:** Si los usuarios o campañas enlazan con parámetros como `?ref=twitter` o `?utm_source=...`, Google puede indexar múltiples versiones de la misma página.
- **Solución recomendada:** Añadir `alternates: { canonical: 'https://coinvert.app' }` en `metadata`.

---

## 2. Configuración del Servidor y Cabeceras de Seguridad

### Hallazgo 2.1: Cabeceras de seguridad no configuradas en `next.config.ts`
- **Severidad:** Media
- **Evidencia:** No se envían las cabeceras estándar de la industria:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- **Solución recomendada:** Añadir la función `headers()` en `next.config.ts`.
