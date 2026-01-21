import type { ComponentPropsWithoutRef } from 'react'

import { Slider as BaseSlider } from '@base-ui/react/slider'

import { cn } from '@/utils/cn'

type SliderSize = 'sm' | 'md'

export interface SliderProps
  extends Omit<ComponentPropsWithoutRef<typeof BaseSlider.Root>, 'onValueChange' | 'value' | 'className'> {
  ariaLabel?: string
  size?: SliderSize
  value: number
  onValueChange: (value: number) => void
  className?: string
}

const sizeClasses: Record<SliderSize, { track: string, thumb: string }> = {
  sm: {
    track: 'h-2',
    thumb: 'h-6 w-1.5',
  },
  md: {
    track: 'h-3',
    thumb: 'h-7 w-2',
  },
}

export function Slider({
  className,
  min = 0,
  max = 100,
  step = 1,
  value,
  onValueChange,
  ariaLabel = 'Value',
  size = 'md',
  disabled,
  ...props
}: SliderProps) {
  const sizing = sizeClasses[size]

  return (
    <BaseSlider.Root
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      onValueChange={(nextValue) => {
        if (typeof nextValue !== 'number')
          return
        onValueChange(nextValue)
      }}
      className={cn('w-full', className)}
      {...props}
    >
      <BaseSlider.Control className="w-full flex touch-none select-none items-center py-1.5">
        <BaseSlider.Track
          className={cn(
            'relative w-full rounded-lg border-2 border-solid border-neutral-800/70 bg-neutral-900/60 backdrop-blur-md',
            'shadow-[inset_0_0_12px_rgba(0,0,0,0.35)]',
            sizing.track,
          )}
        >
          <BaseSlider.Indicator className="absolute inset-y-0 left-0 rounded-lg bg-white/80 dark:bg-neutral-500/70" />
          <BaseSlider.Thumb
            className={cn(
              'absolute rounded-full bg-primary-300 shadow-lg ring-2 ring-primary-200/30 transition-[width,transform,background-color] duration-200',
              'hover:w-3 active:scale-y-110',
              sizing.thumb,
            )}
            aria-label={ariaLabel}
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  )
}
