import { lazy, Suspense } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { SampleBadge } from '../components/SampleBadge'
import { usesSamplePrices, type Budget, type TemplateRow } from '../lib/budget'
import { computeGap } from '../lib/computeGap'
import { formatAmount, gapLead, monthName } from '../lib/format'
import { runningGap, topCosts } from '../lib/gapSummary'

// Recharts is large, so it only loads here. If that fails, the table below still has every number.
const GapChart = lazy(() =>
  import('../components/GapChart').catch(() => ({
    default: () => <p>The chart couldn’t load. Refresh the page, or open the numbers below.</p>,
  })),
)

export default function GapResult({ budget, template }: { budget: Budget; template: TemplateRow[] }) {
  const navigate = useNavigate()
  const { items, months, startMonth } = budget
  const { byMonth, total, average } = computeGap(items, months)
  const running = runningGap(byMonth)
  const biggest = topCosts(items, months)

  const withYear: Intl.DateTimeFormatOptions = { month: 'long', year: 'numeric' }
  const period = `${monthName(startMonth, 0, withYear)} to ${monthName(startMonth, months - 1, withYear)}`
  const lastMonth = monthName(startMonth, months - 1)
  const yearly = `${formatAmount(Math.abs(total.gap))} MRU`

  return (
    <>
      <section className="rounded-block bg-accent p-6 text-on-accent sm:p-10">
        <h1>
          <span className="block text-xl font-semibold sm:text-2xl">{gapLead(average.gap)}</span>
          <span className="my-2 block text-answer font-bold tracking-tight tabular-nums">
            {formatAmount(Math.abs(average.gap))}
          </span>
          <span className="block text-xl font-semibold sm:text-2xl">MRU a month</span>
        </h1>
        <p className="mt-6 text-lg">
          {total.gap === 0
            ? `Your income covers your costs exactly from ${period}.`
            : `That is ${yearly} over the academic year, ${period}.`}
        </p>
        {usesSamplePrices(items, template) && (
          <p className="mt-6 flex flex-wrap items-center gap-3 text-on-accent-muted">
            <SampleBadge onAccent /> Some costs are approximate city prices.
          </p>
        )}
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">How it adds up</h2>
        <p className="mt-2 mb-6 text-lg text-muted">
          {total.gap > 0 && `By the end of ${lastMonth} you are ${yearly} short in total.`}
          {total.gap < 0 && `By the end of ${lastMonth} you have ${yearly} left in total.`}
          {total.gap === 0 && `By the end of ${lastMonth} your costs and income are equal.`}
        </p>
        {running.some((amount) => amount !== 0) && (
          <Suspense fallback={<div className="h-70" />}>
            <GapChart running={running} startMonth={startMonth} />
          </Suspense>
        )}

        <details className="mt-4">
          <summary className="cursor-pointer py-2 font-semibold text-accent">See the numbers month by month</summary>
          <div className="overflow-x-auto">
            <table className="mt-2 w-full text-right tabular-nums">
              <caption className="pb-2 text-left text-muted">In MRU. A minus sign means money left over.</caption>
              <thead>
                <tr className="border-b border-control">
                  <th className="py-2 text-left">Month</th>
                  <th className="py-2 pl-3">Costs</th>
                  <th className="py-2 pl-3">Income</th>
                  <th className="py-2 pl-3">Gap</th>
                  <th className="py-2 pl-3">So far</th>
                </tr>
              </thead>
              <tbody>
                {byMonth.map((month, index) => (
                  <tr key={index} className="border-b border-line">
                    <th className="py-2 text-left font-normal">
                      {monthName(startMonth, index, { month: 'short' })}
                    </th>
                    <td className="py-2 pl-3">{formatAmount(month.costs)}</td>
                    <td className="py-2 pl-3">{formatAmount(month.income)}</td>
                    <td className="py-2 pl-3">{formatAmount(month.gap)}</td>
                    <td className="py-2 pl-3 font-semibold">{formatAmount(running[index])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      {biggest.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-bold">Your biggest costs</h2>
          <p className="mt-2 mb-6 text-lg text-muted">
            Average per month, with yearly and one-off costs spread over the {months} months.
          </p>
          <ol className="space-y-6">
            {biggest.map(({ key, label, monthly, percent }) => (
              <li key={key}>
                <div className="flex items-baseline justify-between gap-4 text-lg">
                  <span className="min-w-0 font-semibold break-words">{label}</span>
                  <span className="shrink-0 font-semibold tabular-nums">{formatAmount(monthly)} MRU</span>
                </div>
                <div className="mt-2 flex items-center gap-4">
                  <div className="h-2 flex-1 rounded-full bg-tint">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
                  </div>
                  <span className="w-28 text-right text-muted tabular-nums">{percent}% of costs</span>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="mt-14 space-y-3 sm:max-w-xs">
        <Button onClick={() => navigate('/scholarships')}>See scholarships that fit me</Button>
        <Button variant="secondary" onClick={() => navigate('/budget')}>
          Change my budget
        </Button>
      </div>
    </>
  )
}
