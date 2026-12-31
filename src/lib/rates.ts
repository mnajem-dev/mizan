export type Currency = 'MRU' | 'EUR' | 'USD'

/**
 * The only place exchange rates live. To update them, change the numbers and the date here.
 * Source: "Cours de change de référence" on bcm.mr.
 */
export const RATES = {
  source: 'Banque Centrale de Mauritanie',
  date: '2026-12-31',
  mruPer: { MRU: 1, EUR: 43.29, USD: 40.88 } satisfies Record<Currency, number>,
}

/** Converts to whole MRU. The rates are a parameter so tests don't change when the real rates do. */
export function toMru(amount: number, currency: Currency, mruPer: Record<Currency, number> = RATES.mruPer) {
  return Math.round(amount * mruPer[currency])
}
