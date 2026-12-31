import { useState } from 'react'
import { fitReasons, type Student } from '../lib/fitReasons'
import { countryName, formatAmount, formatDate } from '../lib/format'
import { toMru } from '../lib/rates'
import { saveScholarship, unsaveScholarship, type Scholarship } from '../lib/scholarships'
import { Button } from './Button'
import { SampleBadge } from './SampleBadge'

const PER = { monthly: 'a month', yearly: 'a year', once: 'once' }

type Props = { scholarship: Scholarship; student: Student; initiallySaved: boolean }

export function ScholarshipCard({ scholarship, student, initiallySaved }: Props) {
  const { id, name, provider, url, study_country, amount, currency, frequency, deadline, is_sample } = scholarship
  const [saved, setSaved] = useState(initiallySaved)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function toggle() {
    setBusy(true)
    setFailed(false)
    try {
      await (saved ? unsaveScholarship(id) : saveScholarship(id))
      setSaved(!saved)
    } catch {
      setFailed(true)
    }
    setBusy(false)
  }

  return (
    <li className="rounded-block border border-line p-6 sm:p-8">
      <div className="gap-8 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-bold">{name}</h2>
          <p className="mt-1 text-muted">{provider}</p>
        </div>
        <p className="mt-4 shrink-0 sm:mt-0 sm:max-w-56 sm:text-right">
          <span className="block text-2xl font-bold tabular-nums">{formatAmount(toMru(amount, currency))} MRU</span>
          <span className="block">{PER[frequency]}</span>
          <span className="block text-muted">for living in {countryName(study_country)}</span>
        </p>
      </div>

      <ul aria-label="Why it fits you" className="mt-5 flex flex-wrap gap-2">
        {fitReasons(student, scholarship).map((reason) => (
          <li key={reason} className="rounded-full border border-line px-3 py-1 text-sm font-semibold">
            {reason}
          </li>
        ))}
        {is_sample && (
          <li>
            <SampleBadge />
          </li>
        )}
      </ul>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-line pt-5">
        <div>
          {deadline ? (
            <p className="w-fit rounded-full bg-tint px-4 py-1.5 font-semibold">Apply by {formatDate(deadline)}</p>
          ) : (
            <p>Check the page for the deadline</p>
          )}
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4 hover:text-accent-strong"
            >
              Official page<span className="sr-only"> of {name}, opens in a new tab</span>
            </a>
          )}
        </div>
        <div className="w-full sm:w-32">
          <Button variant={saved ? 'secondary' : 'primary'} onClick={toggle} disabled={busy}>
            {saved ? 'Saved' : 'Save'}
            <span className="sr-only">{saved ? `: ${name}. Press to remove` : ` ${name}`}</span>
          </Button>
        </div>
      </div>
      <p role="status" className="mt-3 font-semibold text-shortfall empty:hidden">
        {failed && `We couldn’t ${saved ? 'remove' : 'save'} this. Check your connection and try again.`}
      </p>
    </li>
  )
}
