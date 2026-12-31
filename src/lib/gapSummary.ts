import type { BudgetItem } from './budget'
import { computeGap, type MonthTotal } from './computeGap'

/** Adds the monthly gaps up, so each month shows how far short the student is by then. */
export function runningGap(byMonth: MonthTotal[]) {
  let total = 0
  return byMonth.map((month) => (total += month.gap))
}

/**
 * The biggest costs over the whole budget, largest first.
 * Uses computeGap for each item, so yearly and one-off costs compare fairly with monthly ones.
 */
export function topCosts(items: BudgetItem[], months: number, limit = 3) {
  const costs = items
    .filter((item) => item.kind === 'cost' && item.amount > 0)
    .map((item) => ({ key: item.key, label: item.label, total: computeGap([item], months).total.costs }))
  const allCosts = costs.reduce((sum, cost) => sum + cost.total, 0)

  return costs
    .sort((a, b) => b.total - a.total)
    .slice(0, limit)
    .map(({ key, label, total }) => ({
      key,
      label,
      monthly: Math.round(total / months),
      percent: Math.round((total / allCosts) * 100),
    }))
}
