import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fitReasons, type Student } from '../lib/fitReasons'
import { saveScholarship, unsaveScholarship, type Scholarship, type Status } from '../lib/scholarships'
import { Button } from './Button'
import { SampleBadge } from './SampleBadge'
import { Allowance, Deadline, OfficialPage } from './ScholarshipDetails'

type Props = { scholarship: Scholarship; student: Student; status?: Status }

export function ScholarshipCard({ scholarship, student, status }: Props) {
  const navigate = useNavigate()
  const { id, name, provider, url, deadline, is_sample } = scholarship
  const [saved, setSaved] = useState(status !== undefined)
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
          <Allowance scholarship={scholarship} />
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
          <Deadline date={deadline} />
          <OfficialPage name={name} url={url} />
        </div>
        <div className="w-full sm:w-32">
          {status === 'applying' || status === 'submitted' ? (
            // An application under way can only be removed in the plan, so a stray tap can't lose it.
            <Button variant="secondary" onClick={() => navigate('/plan')}>
              See in plan<span className="sr-only">: {name}</span>
            </Button>
          ) : (
            <Button variant={saved ? 'secondary' : 'primary'} onClick={toggle} disabled={busy}>
              {saved ? 'Saved' : 'Save'}
              <span className="sr-only">{saved ? `: ${name}. Press to remove` : ` ${name}`}</span>
            </Button>
          )}
        </div>
      </div>
      <p role="status" className="mt-3 font-semibold text-shortfall empty:hidden">
        {failed && `We couldn’t ${saved ? 'remove' : 'save'} this. Check your connection and try again.`}
      </p>
    </li>
  )
}
