import { defaultCosts } from './budgetDefaults'
import type { GapItem } from './computeGap'
import { firstOpenStep, loadProfile, type Profile } from './profile'
import { supabase } from './supabase'

export type BudgetItem = GapItem & {
  key: string // stable id for React, also before the item is saved
  id?: number // database id, once saved
  category: string
  label: string
}

export type Budget = { id: string | null; startMonth: string; months: number; items: BudgetItem[] }

export type TemplateRow = {
  category: string
  monthly_amount: number
  source_note: string
  last_checked: string
  is_sample: boolean
}

/** Items the student added. Only these can be renamed or removed. */
export const CUSTOM = 'other'

const ACADEMIC_MONTHS = 9 // October to June

const LABELS: Record<string, string> = {
  rent: 'Rent',
  utilities: 'Electricity and water',
  transport: 'Transport',
  groceries: 'Groceries',
  lunch_out: 'Lunch out',
  phone: 'Phone',
}

export function categoryLabel(category: string) {
  return LABELS[category] ?? category
}

/** True while any cost is still the untouched city price, so the screen shows the sample badge. */
export function usesSamplePrices(items: BudgetItem[], template: TemplateRow[]) {
  return items.some((item) => {
    const row = template.find((candidate) => candidate.category === item.category)
    return row?.is_sample && item.kind === 'cost' && item.amount > 0 && item.amount === row.monthly_amount
  })
}

type NewItem = Omit<BudgetItem, 'key' | 'id'>

export function newItem(item: NewItem): BudgetItem {
  return { ...item, key: crypto.randomUUID() }
}

/** The academic year we are in. From August on, it is the one starting this October. */
export function academicStart(today: Date) {
  const year = today.getMonth() >= 7 ? today.getFullYear() : today.getFullYear() - 1
  return `${year}-10-01`
}

/** A first budget: city prices, plus lines the template has no price for, at 0. */
export function starterItems(template: TemplateRow[], living: Profile['living_situation']): BudgetItem[] {
  const costs = defaultCosts(template, living).map((row): NewItem => ({
    kind: 'cost',
    category: row.category,
    label: categoryLabel(row.category),
    amount: row.monthly_amount,
    frequency: 'monthly',
  }))
  const extras: NewItem[] = [
    { kind: 'cost', category: 'books', label: 'Books and supplies', amount: 0, frequency: 'monthly' },
    { kind: 'cost', category: 'fees', label: 'University fees', amount: 0, frequency: 'yearly' },
    { kind: 'income', category: 'family', label: 'Family support', amount: 0, frequency: 'monthly' },
    { kind: 'income', category: 'scholarship', label: 'Scholarship', amount: 0, frequency: 'monthly' },
    { kind: 'income', category: 'job', label: 'Side job', amount: 0, frequency: 'monthly' },
  ]
  return [...costs, ...extras].map(newItem)
}

/** Loads the saved budget, or prepares a starter one. budget is null if the profile isn't finished. */
export async function loadBudget(userId: string) {
  const { data: profile } = await loadProfile(userId).throwOnError()
  if (firstOpenStep(profile)) return { budget: null, template: [], living: null }

  const [{ data: template }, { data: saved }] = await Promise.all([
    supabase
      .from('cost_templates')
      .select('category, monthly_amount, source_note, last_checked, is_sample')
      .eq('city', profile.city)
      .order('id')
      .overrideTypes<TemplateRow[], { merge: false }>()
      .throwOnError(),
    supabase
      .from('budgets')
      .select('id, start_month, months, budget_items(id, kind, category, label, amount, frequency)')
      .is('base_budget_id', null)
      .order('id', { referencedTable: 'budget_items' })
      .maybeSingle()
      .throwOnError(),
  ])

  const budget: Budget = saved
    ? {
        id: saved.id,
        startMonth: saved.start_month,
        months: saved.months,
        items: saved.budget_items.map((item) => ({ ...item, key: String(item.id) })),
      }
    : {
        id: null,
        startMonth: academicStart(new Date()),
        months: ACADEMIC_MONTHS,
        items: starterItems(template, profile.living_situation),
      }
  return { budget, template, living: profile.living_situation }
}

export async function createBudget({ startMonth, months }: Budget): Promise<string> {
  const { data } = await supabase
    .from('budgets')
    .insert({ start_month: startMonth, months })
    .select('id')
    .single()
    .throwOnError()
  return data.id
}

/**
 * Makes the database match the list.
 * New items go last: if an earlier step fails, trying again can't add them twice.
 */
export async function saveItems(budgetId: string, items: BudgetItem[]) {
  const toRow = ({ kind, category, label, amount, frequency }: BudgetItem) => ({
    budget_id: budgetId,
    kind,
    category,
    label: label.trim(),
    amount,
    frequency,
  })
  const existing = items.filter((item) => item.id !== undefined)
  const added = items.filter((item) => item.id === undefined)

  let removal = supabase.from('budget_items').delete().eq('budget_id', budgetId)
  if (existing.length > 0) {
    await supabase
      .from('budget_items')
      .upsert(existing.map((item) => ({ id: item.id, ...toRow(item) })))
      .throwOnError()
    removal = removal.not('id', 'in', `(${existing.map((item) => item.id).join(',')})`)
  }
  await removal.throwOnError()

  if (added.length > 0) await supabase.from('budget_items').insert(added.map(toRow)).throwOnError()
}
