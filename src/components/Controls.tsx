import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react'

function look(invalid?: boolean) {
  // scroll-mb keeps a focused field above the budget's bottom bar on phones.
  return `min-h-12 scroll-mb-44 lg:scroll-mb-6 w-full rounded-control border bg-white px-4 text-ink ${invalid ? 'border-shortfall' : 'border-control hover:border-accent'}`
}

type Invalid = { invalid?: boolean }

export function Input({ invalid, className = '', ...props }: Invalid & InputHTMLAttributes<HTMLInputElement>) {
  return <input aria-invalid={invalid || undefined} className={`${look(invalid)} ${className}`} {...props} />
}

export function Select({ invalid, ...props }: Invalid & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select aria-invalid={invalid || undefined} className={`${look(invalid)} appearance-none pr-11`} {...props} />
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 fill-none stroke-current stroke-2"
      >
        <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
