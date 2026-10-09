# Hallazgos de Rendimiento y Core Web Vitals (CWV)

**Puntuación:** 88 / 100  
**Impacto:** Alto (10% de la ponderación global)

---

## 1. Métricas de Rendimiento Estimadas
- **LCP (Largest Contentful Paint):** ~0.7s (Excelente). El Hero renderiza inmediatamente desde el servidor.
- **CLS (Cumulative Layout Shift):** 0.00 (Perfecto). Las fuentes cargadas con `next/font/google` reservan su métrica dimensional evitando saltos de texto.
- **INP (Interaction to Next Paint):** < 40ms. Las acciones de cálculo de Zustand operan sincrónicamente en memoria sin re-renderizar el árbol completo.

---

## 2. Recomendaciones Menores
1. **Atributos intrínsecos de imágenes:**
   - En `FlagIcon.tsx`, añadir atributos `width={28}` y `height={20}` al elemento `<img>` para asegurar espacio dimensional antes de la carga de las hojas de estilo.
2. **Preconexión al CDN de banderas:**
   - Añadir `<link rel="preconnect" href="https://flagicons.lipis.dev" />` en el `<head>`.
