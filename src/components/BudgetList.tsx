import { CUSTOM, type BudgetItem } from '../lib/budget'
import type { Frequency } from '../lib/computeGap'
import { AmountInput } from './AmountInput'
import { Input, Select } from './Controls'

type BudgetListProps = {
  items: BudgetItem[]
  addLabel: string
  showErrors: boolean
  onChange: (key: string, changes: Partial<BudgetItem>) => void
  onAdd: () => void
  onRemove: (key: string) => void
}

/** One editable list: used for costs and for income. */
export function BudgetList({ items, addLabel, showErrors, onChange, onAdd, onRemove }: BudgetListProps) {
  return (
    <>
      <ul className="border-t border-line">
        {items.map((item) => {
          const name = item.label.trim() || 'New item'
          const custom = item.category === CUSTOM
          const nameMissing = showErrors && custom && !item.label.trim()
          return (
            <li
              key={item.key}
              className="grid grid-cols-2 items-center gap-3 border-b border-line py-3 sm:grid-cols-[1fr_8rem_9rem]"
            >
              <div className="col-span-2 flex items-center gap-3 sm:col-span-1">
                {custom ? (
                  <>
                    <div className="flex-1">
                      <Input
                        aria-label="Name"
                        placeholder="Name"
                        maxLength={60}
                        autoFocus={!item.label && !item.id}
                        invalid={nameMissing}
                        value={item.label}
                        onChange={(event) => onChange(item.key, { label: event.target.value })}
                      />
                      {nameMissing && <p className="mt-2 text-sm text-shortfall">Give this a name, or remove it.</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.key)}
                      aria-label={`Remove ${name}`}
                      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-control text-muted hover:bg-tint hover:text-ink"
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-2">
                        <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
                      </svg>
                    </button>
                  </>
                ) : (
                  <span className="font-semibold">{item.label}</span>
                )}
              </div>
              <AmountInput
                label={`${name}, amount in MRU`}
                value={item.amount}
                onChange={(amount) => onChange(item.key, { amount })}
              />
              <Select
                aria-label={`${name}, how often`}
                value={item.frequency}
                onChange={(event) => onChange(item.key, { frequency: event.target.value as Frequency })}
              >
                <option value="monthly">a month</option>
                <option value="yearly">a year</option>
                <option value="once">once</option>
              </Select>
            </li>
          )
        })}
      </ul>
      <button
        type="button"
        onClick={onAdd}
        className="mt-2 min-h-11 cursor-pointer font-semibold text-accent underline underline-offset-4 hover:text-accent-strong"
      >
        {addLabel}
      </button>
    </>
  )
}
