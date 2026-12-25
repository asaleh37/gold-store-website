// Public Google Sheet ID (from the sheet URL: /spreadsheets/d/<SHEET_ID>/edit)
export const SHEET_ID = '1G_RjCPfe-nPKkMNbDXwwWST8EU_2OA0XeP8RObmJUV8'

// Tab name inside the sheet that holds the items
export const SHEET_NAME = 'Items'

// Tab name inside the sheet that holds the karat price per gram for each purity
export const KARAT_SHEET_NAME = 'Karat'

// Used when a row has no currency value
export const DEFAULT_CURRENCY = 'EGP'

// How often prices are refreshed from the sheet (milliseconds)
export const REFRESH_INTERVAL_MS = 5 * 60 * 1000

// Seconds each product stays on screen in presentation mode
export const PRESENTATION_INTERVAL_S = 6
