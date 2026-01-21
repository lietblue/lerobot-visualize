import type { ComponentPropsWithoutRef } from 'react'

import { Select as BaseSelect } from '@base-ui/react/select'

import { cn } from '@/utils/cn'

export interface SelectOption {
  label: string
  value: string
}

export interface SelectProps
  extends Omit<ComponentPropsWithoutRef<typeof BaseSelect.Root>, 'value' | 'onValueChange' | 'items' | 'className'> {
  options: SelectOption[]
  placeholder?: string
  value: string
  onValueChange: (value: string) => void
  className?: string
}

export function Select({
  className,
  options,
  placeholder,
  value,
  onValueChange,
  ...props
}: SelectProps) {
  return (
    <BaseSelect.Root
      value={value}
      onValueChange={(nextValue) => {
        onValueChange(String(nextValue))
      }}
      items={options}
      {...props}
    >
      <BaseSelect.Trigger
        className={cn(
          'flex w-full items-center justify-between gap-2 rounded-lg border-2 border-solid border-neutral-800/70',
          'bg-neutral-900/70 px-3 py-2 text-xs text-neutral-100 outline-none transition-all duration-200',
          'hover:bg-neutral-800/70 data-[popup-open]:bg-neutral-800/90',
          'focus-visible:ring-2 focus-visible:ring-primary-300/40',
          className,
        )}
      >
        <BaseSelect.Value
          placeholder={placeholder}
          className="data-[placeholder]:text-neutral-500"
        />
        <BaseSelect.Icon className="text-neutral-400">
          <span className="i-ph-caret-down" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>

      <BaseSelect.Portal>
        <BaseSelect.Positioner className="z-50 outline-none">
          <BaseSelect.Popup
            className={cn(
              'min-w-[var(--anchor-width)] rounded-lg border border-neutral-800/80 bg-neutral-900/95 p-1',
              'shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md',
              'data-[side=none]:min-w-[calc(var(--anchor-width)+0.75rem)]',
            )}
          >
            <BaseSelect.List className="max-h-[var(--available-height)] overflow-y-auto p-1">
              {options.map(option => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  className={cn(
                    'grid cursor-default grid-cols-[16px_1fr] items-center gap-2 rounded-md px-2 py-1.5 text-xs text-neutral-200',
                    'data-[highlighted]:bg-primary-500/20 data-[highlighted]:text-primary-50',
                  )}
                >
                  <BaseSelect.ItemIndicator className="text-primary-200">
                    <span className="i-ph-check" />
                  </BaseSelect.ItemIndicator>
                  <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  )
}
