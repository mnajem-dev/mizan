import { describe, expect, it } from 'vitest'
import type { BudgetItem } from './budget'
import { computeGap } from './computeGap'
import { runningGap, topCosts } from './gapSummary'

const item = (label: string, amount: number, changes: Partial<BudgetItem> = {}): BudgetItem => ({
  key: label,
  category: 'other',
  label,
  kind: 'cost',
  amount,
  frequency: 'monthly',
  ...changes,
})

describe('runningGap', () => {
  it('adds each month to the ones before and ends on the yearly gap', () => {
    const { byMonth, total } = computeGap([item('Rent', 500), item('Laptop', 4000, { frequency: 'once' })], 3)
    expect(runningGap(byMonth)).toEqual([4500, 5000, 5500])
    expect(runningGap(byMonth).at(-1)).toBe(total.gap)
  })

  it('goes below zero when money is left over', () => {
    const { byMonth } = computeGap([item('Rent', 500), item('Job', 700, { kind: 'income' })], 3)
    expect(runningGap(byMonth)).toEqual([-200, -400, -600])
  })
})

describe('topCosts', () => {
  it('compares monthly, yearly and one-off costs over the whole budget', () => {
    const items = [
      item('Phone', 100),
      item('Fees', 9000, { frequency: 'yearly' }),
      item('Rent', 2000),
      item('Laptop', 1800, { frequency: 'once' }),
    ]
    expect(topCosts(items, 9)).toEqual([
      { key: 'Rent', label: 'Rent', monthly: 2000, percent: 61 },
      { key: 'Fees', label: 'Fees', monthly: 1000, percent: 30 },
      { key: 'Laptop', label: 'Laptop', monthly: 200, percent: 6 },
    ])
  })

  it('leaves out income and costs of 0', () => {
    const items = [item('Rent', 0), item('Food', 300), item('Family', 5000, { kind: 'income' })]
    expect(topCosts(items, 9).map((cost) => cost.label)).toEqual(['Food'])
    expect(topCosts([], 9)).toEqual([])
  })
})
