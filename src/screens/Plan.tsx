import { Navigate, useNavigate } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { LoadError } from '../components/LoadError'
import { PlanCard } from '../components/PlanCard'
import { RatesNote } from '../components/RatesNote'
import { loadBudget } from '../lib/budget'
import { loadPlan, type SavedScholarship } from '../lib/scholarships'
import { useLoad } from '../lib/useLoad'
import WhatIf from './WhatIf'

async function loadScreen(userId: string) {
  const [saved, budgetData] = await Promise.all([loadPlan(), loadBudget(userId)])
  return { saved, ...budgetData }
}

export default function Plan({ userId }: { userId: string }) {
  const { loaded, failed, retry } = useLoad(loadScreen, userId)

  if (loaded && !loaded.budget) return <Navigate to="/profile" replace />

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-6 py-10 sm:py-14">
        {failed ? (
          <LoadError what="plan" onRetry={retry} />
        ) : !loaded?.budget ? (
          <p role="status" className="text-muted">
            Loading your plan…
          </p>
        ) : (
          <>
            <SavedList saved={loaded.saved} />
            <WhatIf budget={loaded.budget} template={loaded.template} living={loaded.living} />
          </>
        )}
      </main>
    </>
  )
}

function SavedList({ saved }: { saved: SavedScholarship[] }) {
  const navigate = useNavigate()

  return (
    <section>
      <h1 className="text-title font-bold">Your plan</h1>
      {saved.length === 0 ? (
        <>
          <p className="mt-4 mb-8 max-w-xl text-lg text-muted">
            You haven’t saved a scholarship yet. Save the ones you like, then track each application here.
          </p>
          <div className="sm:max-w-xs">
            <Button onClick={() => navigate('/scholarships')}>Find scholarships</Button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-4 text-lg text-muted">Closest deadline first. Update the status as you go.</p>
          <div className="mt-2 mb-6">
            <RatesNote />
          </div>
          <ul className="space-y-5">
            {saved.map((item) => (
              <PlanCard key={item.scholarship.id} saved={item} />
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
