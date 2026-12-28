import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '../components/Button'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { Field, SelectField } from '../components/Field'
import type { LivingSituation } from '../lib/budgetDefaults'
import { FIELDS, LEVELS, saveProfile, yearsIn, type Level, type Profile } from '../lib/profile'

const TITLES = ['Where do you study?', 'What do you study?', 'Where do you live?']
const LAST_STEP = TITLES.length

// Suggestions only: students can type any institution.
const INSTITUTIONS = ['Université de Nouakchott', 'SupNum', 'École Supérieure Polytechnique', 'ISCAE']

type Errors = Partial<Record<keyof Profile, string>>

type ProfileFormProps = {
  userId: string
  profile: Profile
  step: number
  onStep: (step: number) => void
  onFinish: () => void
  onSaved: (profile: Profile) => void
}

export default function ProfileForm({ userId, profile, step, onStep, onFinish, onSaved }: ProfileFormProps) {
  const [draft, setDraft] = useState(() => ({
    city: profile.city ?? 'Nouakchott',
    institution: profile.institution ?? '',
    level: profile.level ?? ('licence' as Level),
    year: profile.year ?? 1,
    field: profile.field ?? '',
    programme: profile.programme ?? '',
    living_situation: profile.living_situation,
  }))
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  // Move focus to the new question, so keyboard and screen reader users land there.
  const heading = useRef<HTMLHeadingElement>(null)
  const shownStep = useRef(step)
  useEffect(() => {
    if (shownStep.current === step) return
    shownStep.current = step
    heading.current?.focus()
  }, [step])

  function change(changes: Partial<typeof draft>) {
    setDraft({ ...draft, ...changes })
    setErrors({})
  }

  function goTo(next: number) {
    setErrors({})
    setSaveFailed(false)
    onStep(next)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const { answers, errors: found } = readStep()
    setErrors(found)
    setSaveFailed(false)
    if (Object.keys(found).length > 0) return

    // Each step is saved as you go, so closing the tab loses nothing.
    setSaving(true)
    const { data, error } = await saveProfile(userId, answers)
    setSaving(false)
    if (error) {
      setSaveFailed(true)
      return
    }
    onSaved(data)
    if (step === LAST_STEP) onFinish()
    else goTo(step + 1)
  }

  function readStep(): { answers: Partial<Profile>; errors: Errors } {
    const { city, level, year, field, living_situation } = draft
    if (step === 1) {
      const institution = draft.institution.trim()
      return {
        answers: { city, institution },
        errors: institution ? {} : { institution: 'Enter the name of your university or school.' },
      }
    }
    if (step === 2) {
      return {
        answers: { level, year, field, programme: draft.programme.trim() || null },
        errors: field ? {} : { field: 'Choose the closest field.' },
      }
    }
    return {
      answers: { living_situation },
      errors: living_situation ? {} : { living_situation: 'Choose where you live.' },
    }
  }

  return (
    <>
      <div className="flex gap-2" aria-hidden="true">
        {TITLES.map((title, index) => (
          <div key={title} className={`h-1.5 flex-1 rounded-full ${index < step ? 'bg-accent' : 'bg-line'}`} />
        ))}
      </div>
      <p className="mt-3 text-muted">
        Step {step} of {LAST_STEP}
      </p>
      <h1 ref={heading} tabIndex={-1} className="mt-8 text-title font-bold outline-none">
        {TITLES[step - 1]}
      </h1>

      <form noValidate onSubmit={handleSubmit} className="mt-8 space-y-6">
        {step === 1 && (
          <>
            <SelectField
              label="City"
              value={draft.city}
              onChange={(event) => change({ city: event.target.value })}
              hint="Nouakchott is the only city with cost data so far."
            >
              <option>Nouakchott</option>
            </SelectField>
            <Field
              label="Institution"
              list="institutions"
              autoComplete="off"
              maxLength={120}
              value={draft.institution}
              onChange={(event) => change({ institution: event.target.value })}
              error={errors.institution}
            />
            <datalist id="institutions">
              {INSTITUTIONS.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </>
        )}

        {step === 2 && (
          <>
            <ChoiceGroup
              label="Level"
              layout="row"
              options={LEVELS}
              value={draft.level}
              // Master has fewer years, so year 3 drops to year 2.
              onChange={(level) => change({ level, year: Math.min(draft.year, yearsIn(level)) })}
            />
            <ChoiceGroup
              label="Year"
              layout="row"
              options={Array.from({ length: yearsIn(draft.level) }, (_, i) => ({ value: i + 1, label: `${i + 1}` }))}
              value={draft.year}
              onChange={(year) => change({ year })}
            />
            <SelectField
              label="Field"
              value={draft.field}
              onChange={(event) => change({ field: event.target.value })}
              hint="We use this to match scholarships."
              error={errors.field}
            >
              <option value="" disabled>
                Choose a field
              </option>
              {FIELDS.map((field) => (
                <option key={field.value} value={field.value}>
                  {field.label}
                </option>
              ))}
            </SelectField>
            <Field
              label="Programme (optional)"
              hint="As your university calls it, for example Génie civil."
              autoComplete="off"
              maxLength={120}
              value={draft.programme}
              onChange={(event) => change({ programme: event.target.value })}
            />
          </>
        )}

        {step === 3 && (
          <ChoiceGroup<LivingSituation>
            label="This sets the starting costs in your budget"
            options={[
              { value: 'family', label: 'With family', detail: 'Rent, utilities and groceries start at 0.' },
              { value: 'renting', label: 'Renting', detail: 'All costs start at sample Nouakchott prices.' },
            ]}
            value={draft.living_situation}
            onChange={(living_situation) => change({ living_situation })}
            error={errors.living_situation}
          />
        )}

        <div className="space-y-3 pt-2">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : step === LAST_STEP ? 'Save profile' : 'Continue'}
          </Button>
          <p role="status" className="font-semibold text-shortfall empty:hidden">
            {saveFailed && 'We couldn’t save your answers. Check your connection and try again.'}
          </p>
          {step > 1 && (
            <Button variant="secondary" disabled={saving} onClick={() => goTo(step - 1)}>
              Back
            </Button>
          )}
        </div>
      </form>
    </>
  )
}
