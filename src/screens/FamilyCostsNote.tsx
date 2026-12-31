import { Button } from '../components/Button'

/** For students who moved in with family after saving a budget that still has those costs. */
export default function FamilyCostsNote({ onClear, onKeep }: { onClear: () => void; onKeep: () => void }) {
  return (
    <div className="mb-6 rounded-control bg-tint p-5">
      <p>
        <strong>You live with family now.</strong> Your budget still has rent, utilities or groceries. If your family
        covers them, set them to 0.
      </p>
      <div className="mt-4 flex gap-3 sm:max-w-sm">
        <Button onClick={onClear}>Set them to 0</Button>
        <Button variant="secondary" onClick={onKeep}>
          Keep them
        </Button>
      </div>
    </div>
  )
}
