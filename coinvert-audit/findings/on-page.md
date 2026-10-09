# Hallazgos de On-Page SEO

**Puntuación:** 60 / 100  
**Impacto:** Alto (20% de la ponderación global)

---

## 1. Metaetiquetas Básicas
- **`<title>`:** `Coinvert - Tasas Oficiales de Divisas` (39 caracteres).
  - *Evaluación:* Bueno, conciso y dentro del límite recomendado de 50-60 caracteres.
- **`<meta name="description">`:** `Conversor de divisas para América Latina y el mundo con tasas de referencia oficiales.` (89 caracteres).
  - *Evaluación:* Podría expandirse a 140-155 caracteres para aprovechar mejor el espacio visible en las SERPs e incluir llamadas a la acción como *«Calcula cotizaciones en tiempo real sin comisiones ocultas»*.

---

## 2. Metadatos Sociales y OpenGraph
- **`og:title` / `og:description`:** Ausentes.
- **`og:image`:** Ausente. Al compartir en redes o mensajería, la previsualización no tiene imagen de cabecera.
- **`twitter:card`:** Ausente (`summary_large_image`).

---

## 3. Jerarquía de Encabezados (Heading Structure)
- **`<h1>`:** Presente en `HeroSection.tsx`:
  *«El conversor de divisas más rápido y confiable»*
  - Correcto: sólo existe un único `<h1>` en la página.
- **`<h2>`:** En `ConverterCard.tsx`:
  *«Conversor de Divisas»*
- **`<h3>`:** En `PopularPairs.tsx` (*«Pares más consultados»*) y en `RatesTable.tsx` (*«Tabla de cotizaciones»*).
  - Jerarquía lógica y consistente.
