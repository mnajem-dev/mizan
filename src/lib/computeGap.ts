export type Frequency = 'monthly' | 'yearly' | 'once'

export type GapItem = {
  kind: 'cost' | 'income'
  amount: number // whole MRU
  frequency: Frequency
}

export type MonthTotal = { costs: number; income: number; gap: number }

/**
 * Turns budget items into monthly totals and the gap.
 * A positive gap means the student is short, a negative one means money is left over.
 *
 * - monthly amounts count in every month
 * - yearly amounts are spread over the budget's months
 * - one-off amounts count in month 1
 */
export function computeGap(items: GapItem[], months: number) {
  if (!Number.isInteger(months) || months < 1) {
    throw new RangeError('months must be a whole number of at least 1')
  }

  const byMonth: MonthTotal[] = Array.from({ length: months }, (_, month) => {
    const costs = totalFor('cost', month)
    const income = totalFor('income', month)
    return { costs, income, gap: costs - income }
  })

  function totalFor(kind: GapItem['kind'], month: number) {
    return items
      .filter((item) => item.kind === kind)
      .reduce((sum, item) => sum + amountInMonth(item, month, months), 0)
  }

  const costs = byMonth.reduce((sum, month) => sum + month.costs, 0)
  const income = byMonth.reduce((sum, month) => sum + month.income, 0)
  const total = costs - income

  return {
    byMonth,
    /** Over the whole academic year. */
    total: { costs, income, gap: total },
    /** The average month: the one number the student sees first. */
    average: {
      costs: Math.round(costs / months),
      income: Math.round(income / months),
      gap: Math.round(total / months),
    },
  }
}

function amountInMonth({ amount, frequency }: GapItem, month: number, months: number) {
  if (frequency === 'monthly') return amount
  if (frequency === 'once') return month === 0 ? amount : 0
  // Stay in whole MRU: the first months carry the remainder, so the year adds up exactly.
  return Math.floor(amount / months) + (month < amount % months ? 1 : 0)
}
