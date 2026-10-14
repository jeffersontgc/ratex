export type ScannerProposalId = 'lens' | 'receipt' | 'tag' | 'calculator' | 'hud'

export interface ScannerProposal {
  id: ScannerProposalId
  index: string
  name: string
  concept: string
  bestFor: string
  highlights: readonly string[]
  isDark: boolean
}

export const SCANNER_PROPOSALS: readonly ScannerProposal[] = [
  {
    id: 'lens',
    index: '01',
    name: 'Lente',
    concept: 'Cámara a pantalla completa con una tarjeta blanca inferior en el estilo Bento Light del sitio.',
    bestFor: 'Coherencia total con la nueva marca',
    highlights: ['Marco verde lima tocable', 'Resultado grande en verde bosque', 'Linterna, cambio de cámara y galería'],
    isDark: false,
  },
  {
    id: 'receipt',
    index: '02',
    name: 'Ticket',
    concept: 'Cámara arriba y un ticket de compra abajo que acumula cada precio con su conversión y un total.',
    bestFor: 'Ir de compras o revisar una carta completa',
    highlights: ['Historial de la sesión', 'Total estimado convertido', 'Lectura manual (sin ruido)'],
    isDark: false,
  },
  {
    id: 'tag',
    index: '03',
    name: 'Etiqueta',
    concept: 'Realidad aumentada: el resultado cuelga del visor como una etiqueta de precio física.',
    bestFor: 'La experiencia más visual y memorable',
    highlights: ['Etiqueta lima con animación', '«¿Era otro número?» con lecturas alternativas', 'Disparador tipo cámara'],
    isDark: true,
  },
  {
    id: 'calculator',
    index: '04',
    name: 'Calculadora',
    concept: 'La cámara en una ventana pequeña; el foco está en revisar y corregir el número antes de convertir.',
    bestFor: 'Precisión cuando el OCR duda',
    highlights: ['Importe editable con −/+', 'Pausa automática al corregir', 'Selector de lecturas detectadas'],
    isDark: false,
  },
  {
    id: 'hud',
    index: '05',
    name: 'HUD',
    concept: 'Visor de cámara profesional con la lectura como datos de pantalla y destinos rápidos.',
    bestFor: 'Usuarios frecuentes y viajeros',
    highlights: ['Cifra gigante arriba', 'Divisas destino con un toque', 'Modos Auto / Manual'],
    isDark: true,
  },
]
