import { describe, expect, it } from 'vitest'
import { computeGap, type Frequency, type GapItem } from './computeGap'

const cost = (amount: number, frequency: Frequency = 'monthly'): GapItem => ({ kind: 'cost', amount, frequency })
const income = (amount: number, frequency: Frequency = 'monthly'): GapItem => ({ kind: 'income', amount, frequency })

describe('computeGap', () => {
  it('subtracts income from costs, per month and over the year', () => {
    const result = computeGap([cost(9000), income(5500)], 9)
    expect(result.average.gap).toBe(3500)
    expect(result.total.gap).toBe(31500)
    expect(result.byMonth).toHaveLength(9)
  })

  it('spreads a yearly fee over the months', () => {
    const result = computeGap([cost(9000, 'yearly')], 9)
    expect(result.byMonth.map((month) => month.costs)).toEqual(Array(9).fill(1000))
  })

  it('keeps whole MRU and loses nothing when a yearly fee does not divide evenly', () => {
    const result = computeGap([cost(1000, 'yearly')], 9)
    expect(result.byMonth.map((month) => month.costs)).toEqual([112, 111, 111, 111, 111, 111, 111, 111, 111])
    expect(result.total.costs).toBe(1000)
  })

  it('counts a one-off cost in month 1 only', () => {
    const result = computeGap([cost(500), cost(4000, 'once')], 3)
    expect(result.byMonth.map((month) => month.gap)).toEqual([4500, 500, 500])
  })

  it('gives a negative gap when income is larger than costs', () => {
    const result = computeGap([cost(4000), income(5000)], 9)
    expect(result.average.gap).toBe(-1000)
    expect(result.total.gap).toBe(-9000)
  })

  it('returns zeros for an empty budget', () => {
    const result = computeGap([], 9)
    expect(result.total).toEqual({ costs: 0, income: 0, gap: 0 })
    expect(result.average.gap).toBe(0)
  })

  it('mixes frequencies for costs and income', () => {
    const items = [cost(3000), cost(900, 'yearly'), cost(1200, 'once'), income(1000), income(1800, 'yearly')]
    const result = computeGap(items, 9)
    expect(result.byMonth[0]).toEqual({ costs: 4300, income: 1200, gap: 3100 })
    expect(result.byMonth[1]).toEqual({ costs: 3100, income: 1200, gap: 1900 })
    expect(result.total.gap).toBe(18300)
    expect(result.average.gap).toBe(2033)
  })

  it('rejects a budget with no months', () => {
    expect(() => computeGap([cost(100)], 0)).toThrow(RangeError)
  })
})
