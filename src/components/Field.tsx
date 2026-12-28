import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'

type FrameProps = { label: string; hint?: string; error?: string }

/** Label + control + hint or error, linked together for screen readers. */
function Frame({ id, label, hint, error, children }: FrameProps & { id: string; children: ReactNode }) {
  const message = error ?? hint
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold">
        {label}
      </label>
      {children}
      {message && (
        <p id={`${id}-message`} className={`mt-2 text-sm ${error ? 'text-shortfall' : 'text-muted'}`}>
          {message}
        </p>
      )}
    </div>
  )
}

function controlProps(id: string, { hint, error }: Omit<FrameProps, 'label'>) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': (error ?? hint) ? `${id}-message` : undefined,
    className: `min-h-12 w-full rounded-control border bg-white px-4 ${error ? 'border-shortfall' : 'border-control hover:border-accent'}`,
  }
}

export function Field({ label, hint, error, ...props }: FrameProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Frame id={id} label={label} hint={hint} error={error}>
      <input {...controlProps(id, { hint, error })} {...props} />
    </Frame>
  )
}

export function SelectField({
  label,
  hint,
  error,
  ...props
}: FrameProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  const control = controlProps(id, { hint, error })
  return (
    <Frame id={id} label={label} hint={hint} error={error}>
      <div className="relative">
        <select {...control} className={`${control.className} appearance-none pr-12`} {...props} />
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 fill-none stroke-current stroke-2"
        >
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </Frame>
  )
}
