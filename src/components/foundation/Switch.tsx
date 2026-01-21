import type { ComponentPropsWithoutRef } from 'react'

import { Switch as BaseSwitch } from '@base-ui/react/switch'

import { cn } from '@/utils/cn'

export type SwitchProps = Omit<ComponentPropsWithoutRef<typeof BaseSwitch.Root>, 'className'> & {
  className?: string
}

export function Switch({ className, ...props }: SwitchProps) {
  return (
    <BaseSwitch.Root
      className={cn(
        'relative inline-flex h-7 w-12 items-center rounded-full border-2 border-solid border-neutral-700/70',
        'bg-neutral-800/70 backdrop-blur-md shadow-sm transition-colors duration-200',
        'data-[state=checked]:border-primary-200/50 data-[state=checked]:bg-primary-400/70',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300/40',
        className,
      )}
      {...props}
    >
      <BaseSwitch.Thumb
        className={cn(
          'h-5 w-5 translate-x-1 rounded-full bg-white/90 text-xs transition-transform duration-200',
          'data-[state=checked]:translate-x-6',
        )}
      />
    </BaseSwitch.Root>
  )
}
