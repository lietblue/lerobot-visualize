import type { ComponentPropsWithoutRef } from 'react'

import { Input as BaseInput } from '@base-ui/react/input'

import { cn } from '@/utils/cn'

type InputVariant = 'primary' | 'secondary' | 'primary-dimmed'

type InputSize = 'sm' | 'md' | 'lg'

export interface InputProps
  extends Omit<ComponentPropsWithoutRef<typeof BaseInput>, 'className' | 'size'> {
  size?: InputSize
  variant?: InputVariant
  className?: string
}

const variantClasses: Record<InputVariant, string> = {
  'primary': 'bg-neutral-900/70 text-neutral-100 border-neutral-800/80 focus:border-primary-400/50 focus:bg-neutral-900/90',
  'secondary': 'bg-neutral-800/70 text-neutral-100 border-neutral-700/60 focus:border-primary-400/50 focus:bg-neutral-800/90',
  'primary-dimmed': 'bg-neutral-950/60 text-neutral-200 border-neutral-900/60 focus:border-primary-300/40 focus:bg-neutral-900/90',
}

const sizeClasses: Record<InputSize, string> = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-3 py-2 text-sm',
  lg: 'px-3.5 py-2.5 text-base',
}

export function Input({
  className,
  size = 'md',
  variant = 'primary',
  ...props
}: InputProps) {
  return (
    <BaseInput
      className={cn(
        'w-full rounded-lg border-2 border-solid outline-none transition-all duration-200 ease-in-out',
        'placeholder:text-neutral-500 disabled:cursor-not-allowed disabled:opacity-50',
        sizeClasses[size],
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  )
}
