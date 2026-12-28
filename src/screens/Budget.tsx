import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { LoadError } from '../components/LoadError'
import { loadBudget } from '../lib/budget'
import BudgetEditor from './BudgetEditor'

type Loaded = Awaited<ReturnType<typeof loadBudget>>

export default function Budget({ userId }: { userId: string }) {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    loadBudget(userId).then(
      (result) => current && setLoaded(result),
      () => current && setFailed(true),
    )
    return () => {
      current = false
    }
  }, [userId, attempt])

  function retry() {
    setFailed(false)
    setAttempt(attempt + 1)
  }

  // The starting costs depend on the profile, so that comes first.
  if (loaded && !loaded.budget) return <Navigate to="/profile" replace />

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
        {failed ? (
          <LoadError what="budget" onRetry={retry} />
        ) : loaded?.budget ? (
          <BudgetEditor initial={loaded.budget} template={loaded.template} />
        ) : (
          <p role="status" className="text-muted">
            Loading your budget…
          </p>
        )}
      </main>
    </>
  )
}
