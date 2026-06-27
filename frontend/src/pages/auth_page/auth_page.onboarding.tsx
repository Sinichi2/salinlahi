import { useState } from 'react'
import WelcomePage1 from '../welcome_page/welcome_page_1'
import WelcomePage2 from '../welcome_page/welcome_page_2'
import WelcomePage3 from '../welcome_page/welcome_page_3'
import WelcomePage4 from '../welcome_page/welcome_page_4'

type OnboardingStep = 'welcome-1' | 'welcome-2' | 'welcome-3' | 'welcome-4'

const NEXT_STEP: Record<OnboardingStep, OnboardingStep | null> = {
  'welcome-1': 'welcome-2',
  'welcome-2': 'welcome-3',
  'welcome-3': 'welcome-4',
  'welcome-4': null,
}

export default function AuthPageOnboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState<OnboardingStep>('welcome-1')

  const handleNext = () => {
    const next = NEXT_STEP[step]
    if (next) {
      setStep(next)
      return
    }
    onComplete()
  }

  switch (step) {
    case 'welcome-1':
      return <WelcomePage1 onNext={handleNext} onSkip={onComplete} />
    case 'welcome-2':
      return <WelcomePage2 onNext={handleNext} onSkip={onComplete} />
    case 'welcome-3':
      return <WelcomePage3 onNext={handleNext} onSkip={onComplete} />
    case 'welcome-4':
      return <WelcomePage4 onNext={handleNext} onSkip={onComplete} />
  }
}
