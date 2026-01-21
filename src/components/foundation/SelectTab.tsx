import type { CSSProperties, ReactNode } from 'react'

import { cn } from '@/utils/cn'

interface SelectTabOption {
  label: string
  value: string | number
  description?: string
  icon?: ReactNode | string
}

export interface SelectTabProps {
  options: SelectTabOption[]
  value: string | number
  onValueChange: (value: string | number) => void
  disabled?: boolean
  readOnly?: boolean
  size?: 'sm' | 'md'
  className?: string
}

export function SelectTab({
  options,
  value,
  onValueChange,
  disabled = false,
  readOnly = false,
  size = 'md',
  className,
}: SelectTabProps) {
  const activeIndex = options.findIndex(option => option.value === value)
  const itemCount = options.length || 1
  const isDisabled = disabled || readOnly

  const sizeClasses = size === 'sm'
    ? 'py-2 px-3 text-xs rounded-md'
    : 'py-2.5 px-3.5 text-sm rounded-md'

  const rootStyle: CSSProperties = {
    '--select-tab-count': String(itemCount),
    '--select-tab-active-index': String(Math.max(activeIndex, 0)),
    '--select-tab-padding': size === 'sm' ? '0px' : '0px',
    '--select-tab-gap': '0.25rem',
    '--select-tab-indicator-opacity': activeIndex === -1 ? '0' : '1',
    'padding': 'var(--select-tab-padding)',
    'gap': 'var(--select-tab-gap)',
  } as CSSProperties

  return (
    <div
      role="radiogroup"
      aria-readonly={readOnly}
      aria-disabled={isDisabled}
      className={cn(
        'select-tab',
        'is-interacting',
        'relative',
        'flex',
        'w-full',
        'items-stretch',
        'rounded-lg',
        'overflow-hidden',
        'bg-white-400/6',
        'dark:bg-neutral-950/70',
        'transition-[border-color,box-shadow,opacity]',
        'duration-200',
        'ease-out',
        isDisabled
          ? 'cursor-not-allowed opacity-60'
          : 'shadow-[0_14px_50px_-32px_rgba(0,0,0,0.55)] backdrop-blur-sm',
        // before
        'before:bg-primary-300/50',
        'dark:before:bg-primary-400/50',
        'before:rounded-md',
        'sm:before:rounded-lg',
        'before:absolute',
        'before:z-0',
        'before:content-empty',
        'before:transition-[left,width,opacity,background-color]',
        'before:duration-200',
        'before:ease',
        'before:pointer-events-none',
        'before:opacity-$select-tab-indicator-opacity',
        'before:top-$select-tab-padding',
        className,
      )}
      style={rootStyle}
    >
      {options.map((option) => {
        const isChecked = option.value === value

        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={isChecked}
            disabled={isDisabled}
            data-state={isChecked ? 'checked' : 'unchecked'}
            className={cn(
              'select-tab__item',
              'relative',
              'z-1',
              'flex',
              'flex-1',
              'items-center',
              'justify-center',
              'gap-2',
              'text-center',
              'text-neutral-700',
              'dark:text-neutral-200',
              'font-medium',
              'transition-[color,background-color,border-color,transform]',
              'duration-200',
              'ease-out',
              'focus-visible:border-none',
              'focus-visible:outline-none',
              sizeClasses,
              isDisabled ? 'pointer-events-none' : 'cursor-pointer',
              // checked
              'data-[state=checked]:text-primary-950',
              'dark:data-[state=checked]:text-primary-50',
              // unchecked
              'data-[state=unchecked]:hover:bg-primary-300/20',
              'dark:data-[state=unchecked]:hover:bg-primary-400/20',
              'data-[state=unchecked]:rounded-lg',
            )}
            onClick={() => {
              if (!isDisabled)
                onValueChange(option.value)
            }}
          >
            {typeof option.icon === 'string'
              ? <span className={cn('size-4 shrink-0 text-current', option.icon)} />
              : option.icon}
            <span className="truncate">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
