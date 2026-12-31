import type { LivingSituation } from './budgetDefaults'
import { supabase } from './supabase'

export type Level = 'licence' | 'master'

/** The profile columns the app uses. The form's answers start as null. */
export type Profile = {
  country_code: string // set by the database, not asked in the form
  city: string | null
  institution: string | null
  level: Level | null
  year: number | null
  field: string | null
  programme: string | null
  living_situation: LivingSituation | null
}

const COLUMNS = 'country_code, city, institution, level, year, field, programme, living_situation'

export const LEVELS: { value: Level; label: string; years: number }[] = [
  { value: 'licence', label: 'Licence', years: 3 },
  { value: 'master', label: 'Master', years: 2 },
]

/** Same values as the check on profiles.field, so scholarships can be matched. */
export const FIELDS = [
  { value: 'engineering', label: 'Engineering' },
  { value: 'computing', label: 'Computing' },
  { value: 'sciences', label: 'Sciences' },
  { value: 'health', label: 'Health' },
  { value: 'business', label: 'Business and economics' },
  { value: 'law', label: 'Law' },
  { value: 'humanities', label: 'Humanities and languages' },
  { value: 'education', label: 'Education' },
  { value: 'other', label: 'Something else' },
]

export function yearsIn(level: Level) {
  return LEVELS.find((option) => option.value === level)!.years
}

/** The first step still missing an answer, or null when the profile is complete. */
export function firstOpenStep(profile: Profile) {
  if (!profile.city || !profile.institution) return 1
  if (!profile.level || !profile.year || !profile.field) return 2
  if (!profile.living_situation) return 3
  return null
}

export function loadProfile(userId: string) {
  return supabase.from('profiles').select(COLUMNS).eq('id', userId).single<Profile>()
}

export function saveProfile(userId: string, changes: Partial<Profile>) {
  return supabase.from('profiles').update(changes).eq('id', userId).select(COLUMNS).single<Profile>()
}
