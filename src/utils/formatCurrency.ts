/**
 * Formats a number as Canadian dollars: $X,XXX.XX
 *
 * Uses Intl.NumberFormat with the en-CA locale so thousands separators and
 * the dollar sign render consistently regardless of the host environment.
 */
export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    currencyDisplay: 'symbol',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe)
}

/**
 * Formats a number as CAD without decimals: $X,XXX
 * Useful for compact budget labels where cents add noise.
 */
export function formatCurrencyWhole(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    currencyDisplay: 'symbol',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe)
}
