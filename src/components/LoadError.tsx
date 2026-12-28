import { Button } from './Button'

/** Full-screen "couldn't load" message with a retry. */
export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div role="alert" className="max-w-xl">
      <h1 className="text-title font-bold">We couldn’t load your {what}</h1>
      <p className="mt-4 mb-8 text-lg text-muted">Check your connection, then try again.</p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  )
}
