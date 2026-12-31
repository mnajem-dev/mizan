/** Shown on every screen of a demo account, so nobody takes the sample student for real data. */
export function DemoBanner() {
  return (
    <p className="bg-tint px-6 py-3 text-center">
      <strong>Demo with a sample student.</strong> Change anything: this copy is only yours.
      <span className="hidden sm:inline"> To enter your own numbers, sign out and create an account.</span>
    </p>
  )
}
