import React from 'react'

export interface SegmentedOption<TValue extends string | number> {
  id: TValue
  label: string
}

export interface SegmentedControlProps<TValue extends string | number> {
  label: string
  options: readonly SegmentedOption<TValue>[]
  value: TValue
  onChange: (value: TValue) => void
  className?: string
}

const SegmentedControl = <TValue extends string | number>({
  label,
  options,
  value,
  onChange,
  className = '',
}: SegmentedControlProps<TValue>): React.JSX.Element => {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-surface p-1 ${className}`}
    >
      {options.map((option) => {
        const isActive = option.id === value
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.id)}
            className={`min-h-10 cursor-pointer whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors duration-200 ${
              isActive ? 'bg-forest text-forest-ink' : 'text-ink-3 hover:bg-sunken hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default SegmentedControl
