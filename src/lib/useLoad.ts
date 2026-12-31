import { useEffect, useState } from 'react'

/** Loads a screen's data for the student, with a failed state and a retry. */
export function useLoad<T>(load: (userId: string) => Promise<T>, userId: string) {
  const [loaded, setLoaded] = useState<T | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    load(userId).then(
      (result) => current && setLoaded(result),
      () => current && setFailed(true),
    )
    return () => {
      current = false
    }
  }, [load, userId, attempt])

  function retry() {
    setFailed(false)
    setAttempt(attempt + 1)
  }

  return { loaded, failed, retry }
}
