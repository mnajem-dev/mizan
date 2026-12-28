import { useId } from 'react'

type Option<T> = { value: T; label: string; detail?: string }

type ChoiceGroupProps<T> = {
  label: string
  options: Option<T>[]
  value: T | null
  onChange: (value: T) => void
  error?: string
  /** 'row' puts short options side by side. */
  layout?: 'row' | 'stack'
}

/** Large radio buttons: the whole box is clickable, arrow keys still work. */
export function ChoiceGroup<T extends string | number>(props: ChoiceGroupProps<T>) {
  const { label, options, value, onChange, error, layout = 'stack' } = props
  const id = useId()

  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-2 font-semibold">{label}</legend>
      <div className={layout === 'row' ? 'flex gap-3' : 'space-y-3'}>
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex min-h-12 flex-1 cursor-pointer items-center gap-3 rounded-control border px-4 py-3 hover:border-accent has-checked:border-accent has-checked:bg-tint has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-accent ${error ? 'border-shortfall' : 'border-control'}`}
          >
            <input
              type="radio"
              name={id}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="size-5 shrink-0 accent-accent outline-none"
            />
            <span>
              <span className="block font-semibold">{option.label}</span>
              {option.detail && <span className="mt-1 block text-pretty text-muted">{option.detail}</span>}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-shortfall">
          {error}
        </p>
      )}
    </fieldset>
  )
}
