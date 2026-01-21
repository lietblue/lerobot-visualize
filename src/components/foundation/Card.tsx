import type { HTMLAttributes } from 'react'

import { cn } from '@/utils/cn'

type CardVariant = 'panel' | 'surface' | 'subtle'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
}

const variantClasses: Record<CardVariant, string> = {
  panel: 'bg-neutral-900/70 border-neutral-800/80 shadow-[0_14px_40px_rgba(0,0,0,0.35)]',
  surface: 'bg-neutral-800/70 border-neutral-700/60 shadow-[0_12px_30px_rgba(0,0,0,0.25)]',
  subtle: 'bg-neutral-900/40 border-neutral-800/60',
}

export function Card({ className, variant = 'panel', ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-solid backdrop-blur-md',
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  )
}
