import { formatDate } from '../lib/format'
import { RATES } from '../lib/rates'

/** Goes wherever an amount was converted to MRU. */
export function RatesNote() {
  return (
    <p className="text-sm text-muted">
      Amounts in MRU are approximate. Rates: {RATES.source}, {formatDate(RATES.date, 'short')}
    </p>
  )
}
