import type { ButtonHTMLAttributes } from 'react'

const styles = {
  primary: 'bg-accent text-on-accent hover:bg-accent-strong',
  secondary: 'border border-control bg-white text-ink hover:border-accent hover:bg-tint',
  // For the solid blue block. The focus ring turns white to stay visible.
  onAccent: 'bg-white text-accent hover:bg-tint focus-visible:outline-on-accent',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof styles
}

export function Button({ variant = 'primary', type = 'button', className = '', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`min-h-12 w-full cursor-pointer rounded-control px-5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
      {...props}
    />
  )
}
