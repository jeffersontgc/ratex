# Hallazgos de Preparación para Búsqueda por IA (AI Search Readiness)

**Puntuación:** 35 / 100  
**Impacto:** Medio (10% de la ponderación global)

---

## 1. Contexto y Motores de IA
Plataformas como SearchGPT, Perplexity, Claude y Gemini priorizan sitios web que facilitan el consumo de datos mediante estructuras semánticas y archivos estandarizados `llms.txt`.

---

## 2. Diagnóstico
- **Archivo `llms.txt`:** No existe en la raíz `public/`.
- **Citabilidad:** Alta, debido a que las cotizaciones provienen directamente de bancos centrales oficiales. Sin embargo, no hay un resumen en texto plano accesible por agentes.

---

## 3. Recomendación: Publicar `/llms.txt`
Crear [`public/llms.txt`](file:///c:/Users/jeffersondev/Documents/coinvert/public/llms.txt) con la descripción sintética:

```markdown
# Coinvert
> Conversor de divisas inteligente con tasas de cambio oficiales en tiempo real.

## Capacidades
- Conversión entre más de 160 divisas mundiales y de Latinoamérica.
- Tasas de referencia oficiales provistas por el Banco Central Europeo (BCE).
- Series de tiempo y cotizaciones históricas comprobables.

## Endpoints Públicos
- API de Cotizaciones: /api/rates?base=USD
- API de Historial: /api/history?base=USD&symbols=EUR,MXN,GBP&days=7
```
