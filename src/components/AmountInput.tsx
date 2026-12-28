import { useState } from 'react'
import { formatAmount } from '../lib/format'
import { Input } from './Controls'

type AmountInputProps = { label: string; value: number; onChange: (value: number) => void }

/** Whole MRU only. Shows 23,541 at rest and plain digits while typing. */
export function AmountInput({ label, value, onChange }: AmountInputProps) {
  // Starts at the first keystroke, not on focus: changing the text on focus
  // would drop the selection, and typing would add to the old number.
  const [typing, setTyping] = useState(false)
  const text = typing ? String(value) : formatAmount(value)

  return (
    <Input
      aria-label={label}
      inputMode="numeric"
      autoComplete="off"
      placeholder="0"
      className="text-right font-semibold tabular-nums placeholder:text-muted"
      value={value === 0 ? '' : text}
      onChange={(event) => {
        setTyping(true)
        // Keep digits only, at most 7 of them.
        onChange(Number(event.target.value.replace(/\D/g, '').slice(0, 7)))
      }}
      onBlur={() => setTyping(false)}
    />
  )
}
