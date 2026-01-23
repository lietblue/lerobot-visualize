import type { WizardStep } from '@/types/calibrationWizard'

interface WizardStepIndicatorProps {
  steps: WizardStep[]
  currentIndex: number
  onGoToStep?: (index: number) => void
}

// Icon mapping for step types
const stepIcons: Record<string, string> = {
  'zero-normal': '0',
  'minmax-normal': '↔',
  'direction': '±',
  'special-joints': '⚙',
  'summary': '✓',
}

export function WizardStepIndicator({
  steps,
  currentIndex,
  onGoToStep,
}: WizardStepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      {steps.map((step, index) => {
        const isCurrent = index === currentIndex
        const isCompleted = index < currentIndex

        return (
          <div key={step.id} className="flex items-center">
            <button
              type="button"
              onClick={() => onGoToStep?.(index)}
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-colors ${
                isCurrent
                  ? 'bg-green-600 text-white'
                  : isCompleted
                    ? 'bg-green-600/30 text-green-400'
                    : 'bg-neutral-700 text-neutral-400 hover:bg-neutral-600'
              }`}
              title={step.title}
            >
              {isCompleted ? '✓' : stepIcons[step.type] || (index + 1).toString()}
            </button>
            {index < steps.length - 1 && (
              <div className={`mx-1 h-0.5 w-4 ${isCompleted ? 'bg-green-600/50' : 'bg-neutral-700'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
