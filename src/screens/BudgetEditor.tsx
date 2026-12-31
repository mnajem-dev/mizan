import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BudgetList } from '../components/BudgetList'
import { Button } from '../components/Button'
import { SampleBadge } from '../components/SampleBadge'
import {
  categoryLabel,
  createBudget,
  CUSTOM,
  newItem,
  saveItems,
  usesSamplePrices,
  type Budget,
  type BudgetItem,
  type TemplateRow,
} from '../lib/budget'
import type { LivingSituation } from '../lib/budgetDefaults'
import { computeGap } from '../lib/computeGap'
import { formatAmount, formatDate, gapLead, monthName } from '../lib/format'
import { isFamilyCost, withoutFamilyCosts } from '../lib/whatIf'
import FamilyCostsNote from './FamilyCostsNote'

/** What counts as a change: everything the student can edit. */
function snapshot(items: BudgetItem[]) {
  return JSON.stringify(items.map(({ key, label, amount, frequency }) => [key, label, amount, frequency]))
}

type BudgetEditorProps = { initial: Budget; template: TemplateRow[]; living: LivingSituation | null }

export default function BudgetEditor({ initial, template, living }: BudgetEditorProps) {
  const navigate = useNavigate()
  const [budgetId, setBudgetId] = useState(initial.id)
  const [items, setItems] = useState(initial.items)
  const [showErrors, setShowErrors] = useState(false)
  const [keepFamilyCosts, setKeepFamilyCosts] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  const { average } = computeGap(items, initial.months)
  const costs = items.filter((item) => item.kind === 'cost')
  const income = items.filter((item) => item.kind === 'income')
  const nameMissing = items.some((item) => item.category === CUSTOM && !item.label.trim())
  const usesSample = usesSamplePrices(items, template)
  // Compares with the loaded budget, so typing a new amount never makes the note appear.
  const askFamilyCosts =
    living === 'family' && !keepFamilyCosts && initial.items.some(isFamilyCost) && items.some(isFamilyCost)
  const period = [0, initial.months - 1].map((offset) =>
    monthName(initial.startMonth, offset, { month: 'long', year: 'numeric' }),
  )

  function changeItem(key: string, changes: Partial<BudgetItem>) {
    setItems(items.map((item) => (item.key === key ? { ...item, ...changes } : item)))
  }

  const listProps = (kind: BudgetItem['kind']) => ({
    showErrors,
    onChange: changeItem,
    onRemove: (key: string) => setItems(items.filter((item) => item.key !== key)),
    onAdd: () =>
      setItems([...items, newItem({ kind, category: CUSTOM, label: '', amount: 0, frequency: 'monthly' })]),
  })

  const saved = initial.id !== null && snapshot(items) === snapshot(initial.items)

  async function save() {
    setShowErrors(nameMissing)
    setSaveFailed(false)
    if (nameMissing) return
    if (saved) return navigate('/gap')

    setSaving(true)
    try {
      const id = budgetId ?? (await createBudget(initial))
      setBudgetId(id) // kept even if the next step fails, so a retry reuses it
      await saveItems(id, items)
      navigate('/gap') // the gap screen loads what was just saved
    } catch {
      setSaveFailed(true)
      setSaving(false)
    }
  }

  let status = ''
  if (saveFailed) status = 'We couldn’t save. Check your connection and try again.'
  else if (showErrors && nameMissing) status = 'One item needs a name.'
  else if (saved) status = 'Saved'
  else if (initial.id) status = 'Not saved yet'

  return (
    <div className="lg:grid lg:grid-cols-[1fr_20rem] lg:gap-x-16">
      <div>
        <h1 className="text-title font-bold">What goes out, and what comes in?</h1>
        <p className="mt-4 text-lg text-muted">
          {period[0]} to {period[1]}. Yearly amounts are spread over the {initial.months} months. One-off amounts count
          in {monthName(initial.startMonth, 0)}.
        </p>

        <section className="mt-10">
          <div className="mb-4 flex items-center gap-3">
            <h2 className="text-2xl font-bold">Costs</h2>
            {usesSample && <SampleBadge />}
          </div>
          {usesSample && <SampleSource template={template} />}
          {askFamilyCosts && (
            <FamilyCostsNote
              onClear={() => setItems(withoutFamilyCosts(items))}
              onKeep={() => setKeepFamilyCosts(true)}
            />
          )}
          <BudgetList items={costs} addLabel="Add a cost" {...listProps('cost')} />
        </section>

        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-bold">Income</h2>
          <BudgetList items={income} addLabel="Add income" {...listProps('income')} />
        </section>
      </div>

      {/* Always in view: a bar at the bottom on phones, a panel on the right on laptops. */}
      <aside className="sticky bottom-3 -mx-3 mt-10 self-start rounded-block bg-accent p-4 text-on-accent sm:p-6 lg:top-6 lg:bottom-auto lg:mx-0 lg:mt-0 lg:p-8">
        <div className="flex items-center justify-between gap-4 lg:block">
          <Answer gap={average.gap} />
          <dl className="hidden border-t border-on-accent-muted pt-4 lg:my-6 lg:block lg:space-y-2">
            <div className="flex justify-between">
              <dt>Costs</dt>
              <dd className="font-semibold tabular-nums">{formatAmount(average.costs)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Income</dt>
              <dd className="font-semibold tabular-nums">{formatAmount(average.income)}</dd>
            </div>
          </dl>
          <div className="w-36 shrink-0 lg:w-auto">
            <Button variant="onAccent" onClick={save} disabled={saving}>
              {saving ? 'Saving…' : saved ? 'See my gap' : 'Save and see my gap'}
            </Button>
          </div>
        </div>
        <p role="status" className="mt-3 font-semibold empty:hidden">
          {status}
        </p>
      </aside>
    </div>
  )
}

function Answer({ gap }: { gap: number }) {
  return (
    <p>
      <span className="block lg:text-lg">{gapLead(gap)}</span>
      <span className="block text-3xl font-bold tracking-tight tabular-nums lg:my-1 lg:text-6xl">
        {formatAmount(Math.abs(gap))}
      </span>
      <span className="block text-sm lg:text-lg">MRU a month</span>
    </p>
  )
}

function SampleSource({ template }: { template: TemplateRow[] }) {
  return (
    <div className="mb-6 text-muted">
      <p>We started you with approximate Nouakchott prices from {formatDate(template[0].last_checked)}. Change any that don’t match yours.</p>
      <details className="mt-1">
        <summary className="cursor-pointer py-2 font-semibold text-accent">Where these prices come from</summary>
        <ul className="mt-1 space-y-2 text-sm">
          {template.map((row) => (
            <li key={row.category}>
              <span className="font-semibold text-ink">{categoryLabel(row.category)}:</span> {row.source_note}
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}
