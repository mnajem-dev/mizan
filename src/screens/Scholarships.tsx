import { Navigate, useNavigate } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { LoadError } from '../components/LoadError'
import { RatesNote } from '../components/RatesNote'
import { ScholarshipCard } from '../components/ScholarshipCard'
import type { Student } from '../lib/fitReasons'
import { loadScholarships, type Scholarship, type Status } from '../lib/scholarships'
import { useLoad } from '../lib/useLoad'

export default function Scholarships({ userId }: { userId: string }) {
  const { loaded, failed, retry } = useLoad(loadScholarships, userId)

  // Matching needs the level and field, so the profile comes first.
  if (loaded && !loaded.student) return <Navigate to="/profile" replace />

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-6 py-10 sm:py-14">
        {failed ? (
          <LoadError what="scholarships" onRetry={retry} />
        ) : !loaded?.student ? (
          <p role="status" className="text-muted">
            Finding scholarships that fit you…
          </p>
        ) : loaded.matches.length > 0 ? (
          <Matches student={loaded.student} matches={loaded.matches} statuses={loaded.statuses} />
        ) : (
          <NoMatches />
        )}
      </main>
    </>
  )
}

type MatchesProps = { student: Student; matches: Scholarship[]; statuses: Map<number, Status> }

function Matches({ student, matches, statuses }: MatchesProps) {
  const navigate = useNavigate()
  return (
    <>
      <section className="rounded-block bg-accent p-6 text-on-accent sm:p-10">
        <h1>
          <span className="block text-answer font-bold tracking-tight tabular-nums">{matches.length}</span>
          <span className="mt-2 block text-xl font-semibold sm:text-2xl">
            {matches.length === 1 ? 'scholarship fits you' : 'scholarships fit you'}
          </span>
        </h1>
        <p className="mt-6 text-lg">
          They pay for studying abroad. Each amount is the allowance for living in that country, not in Nouakchott. Some
          also cover tuition or housing, so read the official page.
        </p>
      </section>

      <div className="mt-8 mb-6 space-y-1">
        <RatesNote />
        {matches.some((scholarship) => scholarship.is_sample) && (
          <p className="text-sm text-muted">
            “Sample data” means we couldn’t confirm every detail on an official page. Check before you apply.
          </p>
        )}
      </div>
      <ul className="space-y-5">
        {matches.map((scholarship) => (
          <ScholarshipCard
            key={scholarship.id}
            scholarship={scholarship}
            student={student}
            status={statuses.get(scholarship.id)}
          />
        ))}
      </ul>
      <div className="mt-10 sm:max-w-xs">
        <Button variant="secondary" onClick={() => navigate('/plan')}>
          Go to my plan
        </Button>
      </div>
    </>
  )
}

function NoMatches() {
  const navigate = useNavigate()
  return (
    <div className="max-w-xl">
      <h1 className="text-title font-bold">No scholarships fit you right now</h1>
      <p className="mt-4 mb-8 text-lg text-muted">
        We match on your level, field and country, and hide calls that have closed. Check that your profile is up to
        date.
      </p>
      <Button onClick={() => navigate('/profile')}>Check my profile</Button>
    </div>
  )
}
