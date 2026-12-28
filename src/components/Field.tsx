import { useId, type InputHTMLAttributes } from 'react'

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: string
  error?: string
}

/** Label + input + hint or error, linked together for screen readers. */
export function Field({ label, hint, error, ...props }: FieldProps) {
  const id = useId()
  const message = error ?? hint

  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? `${id}-message` : undefined}
        className={`min-h-12 w-full rounded-control border bg-white px-4 ${error ? 'border-shortfall' : 'border-control hover:border-accent'}`}
        {...props}
      />
      {message && (
        <p id={`${id}-message`} className={`mt-2 text-sm ${error ? 'text-shortfall' : 'text-muted'}`}>
          {message}
        </p>
      )}
    </div>
  )
}
