import { useEffect, useState } from 'react'
import { loadBudget } from './budget'

type Loaded = Awaited<ReturnType<typeof loadBudget>>

/** Loads the student's budget for a screen, with a failed state and a retry. */
export function useBudget(userId: string) {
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

  return { loaded, failed, retry }
}
