import { countryName, formatAmount, formatDate, today } from '../lib/format'
import { toMru } from '../lib/rates'
import type { Scholarship } from '../lib/scholarships'

// The facts shown the same way on the scholarships screen and in the plan.

const PER = { monthly: 'a month', yearly: 'a year', once: 'once' }

export function Allowance({ scholarship }: { scholarship: Scholarship }) {
  const { amount, currency, frequency, study_country } = scholarship
  return (
    <>
      <span className="block text-2xl font-bold tabular-nums">{formatAmount(toMru(amount, currency))} MRU</span>
      <span className="block">{PER[frequency]}</span>
      <span className="block text-muted">for living in {countryName(study_country)}</span>
    </>
  )
}

export function Deadline({ date }: { date: string | null }) {
  if (!date) return <p>Check the page for the deadline</p>
  // Only the plan can show a closed call: matching hides them.
  const closed = date < today()
  return (
    <p className={`w-fit rounded-full px-4 py-1.5 font-semibold ${closed ? 'border border-shortfall text-shortfall' : 'bg-tint'}`}>
      {closed ? 'Closed on' : 'Apply by'} {formatDate(date)}
    </p>
  )
}

export function OfficialPage({ name, url }: { name: string; url: string | null }) {
  if (!url) return null
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4 hover:text-accent-strong"
    >
      Official page<span className="sr-only"> of {name}, opens in a new tab</span>
    </a>
  )
}
