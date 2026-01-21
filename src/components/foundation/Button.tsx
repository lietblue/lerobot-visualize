import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import { Button as BaseButton } from '@base-ui/react/button'

import { cn } from '@/utils/cn'

type ButtonVariant = 'primary' | 'secondary' | 'secondary-muted' | 'danger' | 'caution' | 'ghost' | 'pure'

type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps
  extends Omit<ComponentPropsWithoutRef<typeof BaseButton>, 'className'> {
  block?: boolean
  icon?: ReactNode
  loading?: boolean
  size?: ButtonSize
  toggled?: boolean
  variant?: ButtonVariant
  className?: string
}

const variantClasses: Record<ButtonVariant, { base: string, toggled?: string, nonToggled?: string }> = {
  'primary': {
    base: 'rounded-lg backdrop-blur-md bg-primary-500/15 hover:bg-primary-500/20 active:bg-primary-500/30 border-2 border-solid border-primary-500/10 text-primary-50 shadow-sm',
  },
  'secondary': {
    base: 'rounded-lg backdrop-blur-md bg-neutral-800/70 hover:bg-neutral-700/70 active:bg-neutral-700/90 border-2 border-solid border-neutral-700/60 text-neutral-100 shadow-sm',
  },
  'secondary-muted': {
    base: 'rounded-lg backdrop-blur-md border-2 border-solid border-neutral-700/50 text-neutral-300 transition-colors',
    nonToggled: 'bg-neutral-800/40 hover:bg-neutral-800/70',
    toggled: 'bg-neutral-700/80 text-primary-100 ring-2 ring-primary-300/30',
  },
  'danger': {
    base: 'rounded-lg backdrop-blur-md bg-red-500/15 hover:bg-red-500/20 active:bg-red-500/30 border-2 border-solid border-red-500/20 text-red-100 shadow-sm',
  },
  'caution': {
    base: 'rounded-lg backdrop-blur-md bg-amber-400/20 hover:bg-amber-400/30 active:bg-amber-400/40 border-2 border-solid border-amber-300/30 text-amber-50 shadow-sm',
  },
  'ghost': {
    base: 'rounded-lg bg-transparent text-neutral-300 hover:bg-neutral-800/60 hover:text-neutral-100',
  },
  'pure': {
    base: 'bg-transparent text-neutral-200 hover:text-white px-0 py-0',
  },
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
}

export function Button({
  block,
  className,
  children,
  icon,
  loading,
  size = 'md',
  toggled,
  variant = 'primary',
  disabled,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading
  const variantStyles = variantClasses[variant]

  return (
    <BaseButton
      disabled={isDisabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium outline-none transition-all duration-200 ease-in-out',
        'disabled:cursor-not-allowed disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-primary-300/40',
        block ? 'w-full' : '',
        sizeClasses[size],
        variantStyles.base,
        toggled ? variantStyles.toggled : variantStyles.nonToggled,
        className,
      )}
      {...props}
    >
      <span className="inline-flex items-center justify-center gap-2">
        {loading
          ? <span className="i-svg-spinners:ring-resize h-4 w-4" />
          : icon}
        {children}
      </span>
    </BaseButton>
  )
}
