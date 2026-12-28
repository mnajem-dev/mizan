import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { LoadError } from '../components/LoadError'
import { FIELDS, firstOpenStep, LEVELS, loadProfile, type Profile as ProfileData } from '../lib/profile'
import ProfileForm from './ProfileForm'

export default function Profile({ userId }: { userId: string }) {
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()

  useEffect(() => {
    let current = true
    loadProfile(userId).then(({ data, error }) => {
      if (!current) return
      setProfile(data)
      setFailed(Boolean(error))
    })
    return () => {
      current = false
    }
  }, [userId, attempt])

  function retry() {
    setFailed(false)
    setAttempt(attempt + 1)
  }

  function renderBody() {
    if (failed) {
      return <LoadError what="profile" onRetry={retry} />
    }
    if (!profile) return <p role="status" className="text-muted">Loading your profile…</p>

    // The step lives in the URL (?step=2) so the browser's Back button works.
    const asked = Number(params.get('step'))
    const open = firstOpenStep(profile)
    if (!open && !(asked >= 1 && asked <= 3)) {
      return <Summary profile={profile} onBudget={() => navigate('/budget')} onEdit={() => setParams({ step: '1' })} />
    }
    // Nobody can skip ahead of the first unanswered step.
    const furthest = open ?? 3
    const step = asked >= 1 ? Math.min(Math.floor(asked), furthest) : furthest

    return (
      <ProfileForm
        userId={userId}
        profile={profile}
        step={step}
        onStep={(next) => setParams({ step: String(next) })}
        onFinish={() => navigate('/budget')}
        onSaved={setProfile}
      />
    )
  }

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-xl px-6 py-10 sm:py-14">{renderBody()}</main>
    </>
  )
}

type SummaryProps = { profile: ProfileData; onBudget: () => void; onEdit: () => void }

function Summary({ profile, onBudget, onEdit }: SummaryProps) {
  const level = LEVELS.find((option) => option.value === profile.level)?.label
  const field = FIELDS.find((option) => option.value === profile.field)?.label
  const rows = [
    ['City', profile.city],
    ['Institution', profile.institution],
    ['Level', `${level}, year ${profile.year}`],
    ['Field', field],
    ['Programme', profile.programme || 'Not added'],
    ['Living', profile.living_situation === 'family' ? 'With family' : 'Renting'],
  ]

  return (
    <>
      <h1 className="text-title font-bold">Your profile is ready</h1>
      <dl className="my-8 border-t border-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 border-b border-line py-4">
            <dt className="text-muted">{label}</dt>
            <dd className="min-w-0 text-right font-semibold break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="space-y-3">
        <Button onClick={onBudget}>Go to my budget</Button>
        <Button variant="secondary" onClick={onEdit}>
          Edit profile
        </Button>
      </div>
    </>
  )
}
