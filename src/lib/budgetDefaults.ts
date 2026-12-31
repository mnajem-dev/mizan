export type LivingSituation = 'family' | 'renting'

type TemplateCost = { category: string; monthly_amount: number }

/** Costs the family already covers when a student lives at home. */
export const COVERED_BY_FAMILY = ['rent', 'utilities', 'groceries']

/**
 * Starting monthly amount for each cost in the city template.
 * Covered costs stay in the list at 0, so the student can still edit them.
 */
export function defaultCosts<T extends TemplateCost>(template: T[], living: LivingSituation | null): T[] {
  if (living !== 'family') return template
  return template.map((cost) =>
    COVERED_BY_FAMILY.includes(cost.category) ? { ...cost, monthly_amount: 0 } : cost,
  )
}
