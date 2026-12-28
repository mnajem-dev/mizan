/** Shown wherever numbers are examples, not the student's own or checked data. */
export function SampleBadge({ onAccent = false }: { onAccent?: boolean }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-sm font-semibold text-accent ${onAccent ? 'bg-white' : 'bg-tint'}`}
    >
      Sample data
    </span>
  )
}
