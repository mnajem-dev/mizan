import { expect, it } from 'vitest'
import { RATES, toMru } from './rates'

const testRates = { MRU: 1, EUR: 43.29, USD: 40.88 }

it('converts euros and dollars to whole MRU', () => {
  expect(toMru(1400, 'EUR', testRates)).toBe(60606)
  expect(toMru(125, 'USD', testRates)).toBe(5110)
})

it('rounds to the nearest whole MRU, up or down', () => {
  expect(toMru(353, 'USD', testRates)).toBe(14431) // 14,430.64
  expect(toMru(65, 'EUR', testRates)).toBe(2814) // 2,813.85
  expect(toMru(934, 'EUR', testRates)).toBe(40433) // 40,432.86
  expect(toMru(77, 'USD', testRates)).toBe(3148) // 3,147.76
  expect(toMru(10, 'EUR', testRates)).toBe(433) // 432.90
  expect(toMru(3, 'USD', testRates)).toBe(123) // 122.64
  expect(toMru(8, 'EUR', testRates)).toBe(346) // 346.32
})

it('leaves MRU amounts as they are', () => {
  expect(toMru(2500, 'MRU')).toBe(2500)
})

it('uses the dated rates in the config when none are given', () => {
  expect(toMru(1000, 'EUR')).toBe(Math.round(1000 * RATES.mruPer.EUR))
  expect(toMru(1000, 'USD')).toBe(Math.round(1000 * RATES.mruPer.USD))
})
