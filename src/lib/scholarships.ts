import type { Student } from './fitReasons'
import { countryName } from './format'
import { FIELDS, firstOpenStep, LEVELS, loadProfile } from './profile'
import type { Currency } from './rates'
import { supabase } from './supabase'

export type Scholarship = {
  id: number
  name: string
  provider: string
  url: string | null
  eligible_levels: string[]
  eligible_fields: string[]
  home_countries: string[]
  study_country: string
  amount: number
  currency: Currency
  frequency: 'monthly' | 'yearly' | 'once'
  deadline: string | null
  is_sample: boolean
}

/** Same values as the check on saved_scholarships.status. */
export const STATUSES = [
  { value: 'interested', label: 'Interested' },
  { value: 'applying', label: 'Applying' },
  { value: 'submitted', label: 'Submitted' },
] as const

export type Status = (typeof STATUSES)[number]['value']

export type SavedScholarship = { status: Status; scholarship: Scholarship }

/** The matching scholarships and which ones are saved. student is null if the profile isn't finished. */
export async function loadScholarships(userId: string) {
  const { data: profile } = await loadProfile(userId).throwOnError()
  if (firstOpenStep(profile)) return { student: null, matches: [], statuses: new Map<number, Status>() }

  const [{ data: matches }, { data: saved }] = await Promise.all([
    supabase.rpc('match_scholarships', { profile_id: userId }).throwOnError(),
    supabase.from('saved_scholarships').select('scholarship_id, status').throwOnError(),
  ])

  const student: Student = {
    level: LEVELS.find((option) => option.value === profile.level)!.label,
    field: FIELDS.find((option) => option.value === profile.field)!.label,
    country: countryName(profile.country_code),
  }
  return { student, matches: matches as Scholarship[], statuses: new Map(saved.map((row): [number, Status] => [row.scholarship_id, row.status])) }
}

/** Everything the student saved, closest deadline first. Closed calls stay in the plan. */
export async function loadPlan(): Promise<SavedScholarship[]> {
  const { data } = await supabase
    .from('saved_scholarships')
    .select('status, scholarship:scholarships(*)')
    .order('scholarship(deadline)', { nullsFirst: false })
    .overrideTypes<SavedScholarship[], { merge: false }>()
    .throwOnError()
  return data
}

/** The database fills in the user. */
export async function saveScholarship(id: number, status: Status = 'interested') {
  await supabase.from('saved_scholarships').insert({ scholarship_id: id, status }).throwOnError()
}

export async function setScholarshipStatus(id: number, status: Status) {
  await supabase.from('saved_scholarships').update({ status }).eq('scholarship_id', id).throwOnError()
}

/** Row level security limits this to the student's own row. */
export async function unsaveScholarship(id: number) {
  await supabase.from('saved_scholarships').delete().eq('scholarship_id', id).throwOnError()
}
