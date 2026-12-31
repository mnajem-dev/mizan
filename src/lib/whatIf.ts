import { COVERED_BY_FAMILY } from './budgetDefaults'
import type { GapItem } from './computeGap'

export type Change = { type: 'family' } | { type: 'job'; monthlyPay: number }

type Item = GapItem & { category: string }

/** A rent, utilities or groceries cost that isn't 0 yet. */
export function isFamilyCost(item: Item) {
  return item.kind === 'cost' && item.amount > 0 && COVERED_BY_FAMILY.includes(item.category)
}

/** The same budget with the costs a family covers set to 0. */
export function withoutFamilyCosts<T extends Item>(items: T[]): T[] {
  return items.map((item) => (isFamilyCost(item) ? { ...item, amount: 0 } : item))
}

/** The budget with one thing changed. Returns a new list, so the real budget stays as it is. */
export function applyChange(items: Item[], change: Change): Item[] {
  if (change.type === 'family') return withoutFamilyCosts(items)
  return [...items, { kind: 'income', category: 'job', amount: change.monthlyPay, frequency: 'monthly' }]
}
