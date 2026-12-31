import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AmountInput } from '../components/AmountInput'
import { Button } from '../components/Button'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { SampleBadge } from '../components/SampleBadge'
import { usesSamplePrices, type Budget, type TemplateRow } from '../lib/budget'
import type { LivingSituation } from '../lib/budgetDefaults'
import { computeGap } from '../lib/computeGap'
import { formatAmount, gapLead } from '../lib/format'
import { applyChange, type Change } from '../lib/whatIf'

const CHOICES = [
  { value: 'family', label: 'Live with family', detail: 'Rent, utilities and groceries go to 0.' },
  { value: 'job', label: '10-hour side job', detail: '10 hours a week. Its pay is added to your income.' },
] as const

type WhatIfProps = { budget: Budget; template: TemplateRow[]; living: LivingSituation | null }

/** Compares the saved budget with the same budget after one change. Nothing here is saved. */
export default function WhatIf({ budget, template, living }: WhatIfProps) {
  const navigate = useNavigate()
  // Students who already live with family can only try the job.
  const choices = CHOICES.filter((choice) => choice.value === 'job' || living !== 'family')
  const [type, setType] = useState<Change['type']>(choices[0].value)
  const [monthlyPay, setMonthlyPay] = useState(0)

  if (!budget.id) {
    return (
      <Section intro="Save your budget first, then compare your gap with one thing changed.">
        <div className="sm:max-w-xs">
          <Button variant="secondary" onClick={() => navigate('/budget')}>
            Go to my budget
          </Button>
        </div>
      </Section>
    )
  }

  const change: Change = type === 'job' ? { type, monthlyPay } : { type }
  const now = computeGap(budget.items, budget.months)
  const then = computeGap(applyChange(budget.items, change), budget.months)
  const better = now.average.gap - then.average.gap
  const waiting = type === 'job' && monthlyPay === 0

  return (
    <Section intro="Try it here. Your real budget doesn’t change.">
      {choices.length > 1 && <ChoiceGroup label="Change" options={choices} value={type} onChange={setType} />}
      {type === 'job' && (
        <label className="mt-5 block sm:max-w-xs">
          <span className="mb-2 block font-semibold">What the side job pays a month, in MRU</span>
          <AmountInput label="What the side job pays a month, in MRU" value={monthlyPay} onChange={setMonthlyPay} />
        </label>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Result title="Now" gap={now.average.gap} className="bg-tint" />
        {waiting ? (
          <p className="flex items-center rounded-block border border-control p-6 text-lg text-muted sm:p-8">
            Type what the job would pay to see your new gap.
          </p>
        ) : (
          <Result
            title={type === 'job' ? 'With a side job' : 'Living with family'}
            gap={then.average.gap}
            className="bg-accent text-on-accent"
          />
        )}
      </div>
      <p role="status" className="mt-6 text-lg font-semibold empty:hidden">
        {!waiting &&
          (better > 0
            ? `That is ${formatAmount(better)} MRU better each month, ${formatAmount(now.total.gap - then.total.gap)} MRU over the academic year.`
            : 'That changes nothing: your budget has no rent, utilities or groceries to remove.')}
      </p>
      {usesSamplePrices(budget.items, template) && (
        <p className="mt-4 flex flex-wrap items-center gap-3 text-muted">
          <SampleBadge /> Some costs are approximate city prices.
        </p>
      )}
    </Section>
  )
}

function Section({ intro, children }: { intro: string; children: React.ReactNode }) {
  return (
    <section className="mt-16">
      <h2 className="text-title font-bold">What if you changed one thing?</h2>
      <p className="mt-4 mb-8 text-lg text-muted">{intro}</p>
      {children}
    </section>
  )
}

function Result({ title, gap, className }: { title: string; gap: number; className: string }) {
  return (
    <div className={`rounded-block p-6 sm:p-8 ${className}`}>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-4">
        <span className="block">{gapLead(gap)}</span>
        <span className="my-1 block text-5xl font-bold tracking-tight tabular-nums">{formatAmount(Math.abs(gap))}</span>
        <span className="block">MRU a month</span>
      </p>
    </div>
  )
}
