import { useState } from 'react'
import {
  saveScholarship,
  setScholarshipStatus,
  STATUSES,
  unsaveScholarship,
  type SavedScholarship,
  type Status,
} from '../lib/scholarships'
import { Button } from './Button'
import { Select } from './Controls'
import { SampleBadge } from './SampleBadge'
import { Allowance, Deadline, OfficialPage } from './ScholarshipDetails'

/** One saved scholarship: change its status, or remove it with a way back. */
export function PlanCard({ saved }: { saved: SavedScholarship }) {
  const { scholarship } = saved
  const { id, name, provider } = scholarship
  const [status, setStatus] = useState(saved.status)
  const [removed, setRemoved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  /** Runs one change in the database, and updates the card only if it worked. */
  async function change(request: Promise<void>, onDone: () => void) {
    setBusy(true)
    setFailed(false)
    try {
      await request
      onDone()
    } catch {
      setFailed(true)
    }
    setBusy(false)
  }

  const message = (
    <p role="status" className="mt-3 font-semibold text-shortfall empty:hidden">
      {failed && 'We couldn’t save that change. Check your connection and try again.'}
    </p>
  )

  if (removed) {
    return (
      <li className="rounded-block border border-line p-6 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p role="status">Removed {name}.</p>
          <div className="w-32">
            {/* Undo brings back the status it had. */}
            <Button variant="secondary" disabled={busy} onClick={() => change(saveScholarship(id, status), () => setRemoved(false))}>
              Undo
            </Button>
          </div>
        </div>
        {message}
      </li>
    )
  }

  return (
    <li className="rounded-block border border-line p-6 sm:p-8">
      <div className="gap-8 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-bold">{name}</h2>
          <p className="mt-1 text-muted">{provider}</p>
          {scholarship.is_sample && (
            <p className="mt-3">
              <SampleBadge />
            </p>
          )}
        </div>
        <div className="mt-5 shrink-0 font-semibold sm:mt-0 sm:w-44">
          <Select
            aria-label={`Status of ${name}`}
            value={status}
            disabled={busy}
            onChange={(event) => {
              const next = event.target.value as Status
              change(setScholarshipStatus(id, next), () => setStatus(next))
            }}
          >
            {STATUSES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-t border-line pt-5">
        <p>
          <Allowance scholarship={scholarship} />
        </p>
        <Deadline date={scholarship.deadline} />
      </div>
      <div className="mt-4 flex items-center justify-between gap-6">
        <OfficialPage name={name} url={scholarship.url} />
        <button
          type="button"
          disabled={busy}
          onClick={() => change(unsaveScholarship(id), () => setRemoved(true))}
          className="ml-auto min-h-11 cursor-pointer font-semibold text-muted underline underline-offset-4 hover:text-ink"
        >
          Remove<span className="sr-only"> {name}</span>
        </button>
      </div>
      {message}
    </li>
  )
}
