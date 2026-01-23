import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'

import { DirectionStep } from './steps/DirectionStep'
import { MinMaxTrackingStep } from './steps/MinMaxTrackingStep'
import { SpecialJointsStep } from './steps/SpecialJointsStep'
import { SummaryStep } from './steps/SummaryStep'
import { ZeroNormalStep } from './steps/ZeroNormalStep'
import { WizardStepIndicator } from './WizardStepIndicator'

export function CalibrationWizard() {
  const isActive = useCalibrationWizardStore(state => state.isActive)
  const currentStepIndex = useCalibrationWizardStore(state => state.currentStepIndex)
  const steps = useCalibrationWizardStore(state => state.steps)
  const nextStep = useCalibrationWizardStore(state => state.nextStep)
  const prevStep = useCalibrationWizardStore(state => state.prevStep)
  const goToStep = useCalibrationWizardStore(state => state.goToStep)
  const cancelWizard = useCalibrationWizardStore(state => state.cancelWizard)
  const completeWizard = useCalibrationWizardStore(state => state.completeWizard)

  if (!isActive || steps.length === 0) {
    return null
  }

  const currentStep = steps[currentStepIndex]
  const isFirstStep = currentStepIndex === 0
  const isLastStep = currentStepIndex === steps.length - 1

  // Render step content based on step type
  const renderStepContent = () => {
    switch (currentStep.type) {
      case 'zero-normal':
        return <ZeroNormalStep />
      case 'minmax-normal':
        return <MinMaxTrackingStep />
      case 'direction':
        return <DirectionStep />
      case 'special-joints':
        return <SpecialJointsStep />
      case 'summary':
        return <SummaryStep onComplete={completeWizard} />
      default:
        return null
    }
  }

  return (
    <div className="fixed right-4 top-4 bottom-4 z-50 w-96 overflow-hidden rounded-2xl border border-neutral-700 bg-neutral-900/95 shadow-2xl backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-3">
        <div>
          <h2 className="text-base font-semibold text-white">{currentStep.title}</h2>
          <p className="mt-0.5 text-xs text-neutral-400">
            Step
            {' '}
            {currentStepIndex + 1}
            {' '}
            of
            {' '}
            {steps.length}
          </p>
        </div>
        <button
          type="button"
          onClick={cancelWizard}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
          aria-label="Close wizard"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Step indicator */}
      <div className="border-b border-neutral-800 px-3">
        <WizardStepIndicator
          steps={steps}
          currentIndex={currentStepIndex}
          onGoToStep={goToStep}
        />
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto px-5 py-5" style={{ maxHeight: 'calc(100% - 180px)' }}>
        {renderStepContent()}
      </div>

      {/* Navigation buttons (not shown for summary step which has its own button) */}
      {currentStep.type !== 'summary' && (
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between border-t border-neutral-800 bg-neutral-900 px-5 py-3">
          <button
            type="button"
            onClick={prevStep}
            disabled={isFirstStep}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-neutral-400 transition-colors hover:text-white disabled:cursor-not-allowed disabled:text-neutral-600"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          <div className="text-xs text-neutral-500">
            {currentStep.description}
          </div>

          <button
            type="button"
            onClick={nextStep}
            disabled={isLastStep}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-green-500 disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-500"
          >
            Next
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}
