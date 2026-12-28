import { expect, it } from 'vitest'
import { defaultCosts } from './budgetDefaults'

const template = ['rent', 'utilities', 'groceries', 'transport'].map((category) => ({ category, monthly_amount: 100 }))
const amounts = (living: 'family' | 'renting') => defaultCosts(template, living).map((cost) => cost.monthly_amount)

it('sets rent, utilities and groceries to 0 when living with family', () => {
  expect(amounts('family')).toEqual([0, 0, 0, 100])
})

it('keeps every template amount when renting', () => {
  expect(amounts('renting')).toEqual([100, 100, 100, 100])
})
