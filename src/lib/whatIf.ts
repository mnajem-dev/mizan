import { COVERED_BY_FAMILY } from './budgetDefaults'
import type { GapItem } from './computeGap'

export type Change = { type: 'family' } | { type: 'job'; monthlyPay: number }

type Item = GapItem & { category: string }

/** The budget with one thing changed. Returns a new list, so the real budget stays as it is. */
export function applyChange(items: Item[], change: Change): Item[] {
  if (change.type === 'job') {
    return [...items, { kind: 'income', category: 'job', amount: change.monthlyPay, frequency: 'monthly' }]
  }
  return items.map((item) =>
    item.kind === 'cost' && COVERED_BY_FAMILY.includes(item.category) ? { ...item, amount: 0 } : item,
  )
}
