import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { Input, Select } from './Controls'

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
  return { id, invalid: Boolean(error), 'aria-describedby': (error ?? hint) ? `${id}-message` : undefined }
}

export function Field({ label, hint, error, ...props }: FrameProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Frame id={id} label={label} hint={hint} error={error}>
      <Input {...controlProps(id, { hint, error })} {...props} />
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
  return (
    <Frame id={id} label={label} hint={hint} error={error}>
      <Select {...controlProps(id, { hint, error })} {...props} />
    </Frame>
  )
}
