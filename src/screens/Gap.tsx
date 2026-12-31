import { Navigate, useNavigate } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { LoadError } from '../components/LoadError'
import { loadBudget } from '../lib/budget'
import { useLoad } from '../lib/useLoad'
import GapResult from './GapResult'

export default function Gap({ userId }: { userId: string }) {
  const { loaded, failed, retry } = useLoad(loadBudget, userId)
  const navigate = useNavigate()

  if (loaded && !loaded.budget) return <Navigate to="/profile" replace />

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-6 py-10 sm:py-14">
        {failed ? (
          <LoadError what="gap" onRetry={retry} />
        ) : !loaded?.budget ? (
          <p role="status" className="text-muted">
            Working out your gap…
          </p>
        ) : loaded.budget.id && loaded.budget.items.some((item) => item.amount > 0) ? (
          <GapResult budget={loaded.budget} template={loaded.template} />
        ) : (
          <div className="max-w-xl">
            <h1 className="text-title font-bold">Fill in your budget first</h1>
            <p className="mt-4 mb-8 text-lg text-muted">
              Your gap comes from your costs and income. We’ve started the budget with city prices, so it only takes a
              minute.
            </p>
            <Button onClick={() => navigate('/budget')}>Go to my budget</Button>
          </div>
        )}
      </main>
    </>
  )
}
