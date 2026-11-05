export const API_BASE_URL = 'https://api.frankfurter.dev/v2'
export const API_TIMEOUT_MS = 10000
export const ENDPOINT_RATES = '/rates'

export const CACHE_REVALIDATE_SECONDS = 3600
export const CACHE_TAG_RATES = 'exchange-rates-v2'

export const DEFAULT_BASE_CURRENCY = 'USD'
export const DEFAULT_TARGET_CURRENCY = 'EUR'
export const DEFAULT_AMOUNT = 1000
export const MIN_AMOUNT_VALUE = 0
export const MAX_AMOUNT_VALUE = 1000000000

export const DECIMAL_PLACES_DISPLAY = 2
export const DECIMAL_PLACES_RATE = 4

export const APP_NAME = 'Ratex'
export const APP_TAGLINE = 'Tasas Oficiales de Divisas'
export const APP_DESCRIPTION = 'Conversor de divisas inteligente y tipos de cambio oficiales en tiempo real para América Latina y el mundo.'
export const APP_COPYRIGHT = '© 2026 Ratex. Todos los derechos reservados.'

export const API_DOCS_URL = 'https://api.frankfurter.dev'
export const GITHUB_REPO_URL = 'https://github.com'

export const ERROR_MESSAGE_API_FAILED = 'No fue posible obtener las tasas de cambio de la API de Frankfurter. Usando datos de respaldo.'
export const ERROR_MESSAGE_INVALID_DATA = 'Los datos de tasas recibidos no cumplen con el formato esperado.'
export const ERROR_MESSAGE_CONVERSION_FAILED = 'Error al calcular la conversión entre las divisas seleccionadas.'

export const FALLBACK_RATES_DATE = '2026-10-09'

export const FLAG_ICONS_BASE_URL = 'https://flagicons.lipis.dev/flags/4x3'
export const FLAG_ICON_FALLBACK_CODE = 'xx'

export const RATES_TABLE_PAGE_SIZE = 10
export const QUICK_AMOUNT_RESET_VALUE = 100
export const QUICK_AMOUNT_STEPS = [50, 100] as const
export const COPY_FEEDBACK_DURATION_MS = 2000
export const CONVERTER_ANCHOR_ID = 'converter'

// Splash de carga inicial: tiempo mínimo visible (evita parpadeo) y duración del fundido
export const SPLASH_MIN_VISIBLE_MS = 700
export const SPLASH_FADE_MS = 400

// ──── Google AdSense ────
// Único lugar con el ID de editor: lo usan el script global (layout) y cada bloque de anuncio.
// Si cambias de cuenta, actualiza también public/ads.txt con el mismo número (sin "ca-").
export const ADSENSE_CLIENT_ID = 'ca-pub-1043527544055863'
export const ADSENSE_SCRIPT_URL = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`

// IDs de los bloques de anuncio (AdSense → Anuncios → Por bloque de anuncios → «data-ad-slot»).
// Los anteriores pertenecían a la cuenta eliminada. Mientras sean null, el bloque no se
// renderiza y solo actúan los anuncios automáticos (Auto ads) de la nueva cuenta.
export const ADSENSE_SLOTS: { home: string | null; footer: string | null } = {
  home: null,
  footer: null,
}
