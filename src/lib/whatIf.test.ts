import { expect, it } from 'vitest'
import { computeGap, type GapItem } from './computeGap'
import { applyChange } from './whatIf'

const item = (kind: GapItem['kind'], category: string, amount: number) =>
  ({ kind, category, amount, frequency: 'monthly' }) as const

const base = [
  item('cost', 'rent', 4000),
  item('cost', 'utilities', 1000),
  item('cost', 'groceries', 3000),
  item('cost', 'transport', 900),
  item('income', 'family', 5000),
]
const gapAfter = (change: Parameters<typeof applyChange>[1]) => computeGap(applyChange(base, change), 9).average.gap

it('living with family removes rent, utilities and groceries, and keeps the rest', () => {
  expect(computeGap(base, 9).average.gap).toBe(3900)
  expect(gapAfter({ type: 'family' })).toBe(-4100)
})

it('a side job adds its monthly pay on top of the income already there', () => {
  expect(gapAfter({ type: 'job', monthlyPay: 1500 })).toBe(2400)
})

it('never changes the real budget', () => {
  const before = structuredClone(base)
  applyChange(base, { type: 'family' })
  applyChange(base, { type: 'job', monthlyPay: 1500 })
  expect(base).toEqual(before)
})
