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

/** The matching scholarships and which ones are saved. student is null if the profile isn't finished. */
export async function loadScholarships(userId: string) {
  const { data: profile } = await loadProfile(userId).throwOnError()
  if (firstOpenStep(profile)) return { student: null, matches: [], savedIds: [] }

  const [{ data: matches }, { data: saved }] = await Promise.all([
    supabase.rpc('match_scholarships', { profile_id: userId }).throwOnError(),
    supabase.from('saved_scholarships').select('scholarship_id').throwOnError(),
  ])

  const student: Student = {
    level: LEVELS.find((option) => option.value === profile.level)!.label,
    field: FIELDS.find((option) => option.value === profile.field)!.label,
    country: countryName(profile.country_code),
  }
  return { student, matches: matches as Scholarship[], savedIds: saved.map((row): number => row.scholarship_id) }
}

/** The database fills in the user and the first status, "interested". */
export async function saveScholarship(id: number) {
  await supabase.from('saved_scholarships').insert({ scholarship_id: id }).throwOnError()
}

/** Row level security limits this to the student's own row. */
export async function unsaveScholarship(id: number) {
  await supabase.from('saved_scholarships').delete().eq('scholarship_id', id).throwOnError()
}
