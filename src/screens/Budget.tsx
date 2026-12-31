import { Navigate } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { LoadError } from '../components/LoadError'
import { loadBudget } from '../lib/budget'
import { useLoad } from '../lib/useLoad'
import BudgetEditor from './BudgetEditor'

export default function Budget({ userId }: { userId: string }) {
  const { loaded, failed, retry } = useLoad(loadBudget, userId)

  // The starting costs depend on the profile, so that comes first.
  if (loaded && !loaded.budget) return <Navigate to="/profile" replace />

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
        {failed ? (
          <LoadError what="budget" onRetry={retry} />
        ) : loaded?.budget ? (
          <BudgetEditor initial={loaded.budget} template={loaded.template} living={loaded.living} />
        ) : (
          <p role="status" className="text-muted">
            Loading your budget…
          </p>
        )}
      </main>
    </>
  )
}
