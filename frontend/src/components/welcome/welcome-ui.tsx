import type { ReactNode } from 'react'

type WelcomePageShellProps = {
  children: ReactNode
  onNext: () => void
  onSkip: () => void
}

export function WelcomePageShell({ children, onNext, onSkip }: WelcomePageShellProps) {
  return (
    <div className="flex flex-col h-dvh w-full bg-[#0d3b2e] overflow-hidden font-agrandir text-[#fbfbfb] animate-fade-in">
      <div className="relative flex-1 min-h-0 overflow-hidden">{children}</div>
      <WelcomeNav onNext={onNext} onSkip={onSkip} />
    </div>
  )
}

type WelcomeNavProps = {
  onNext: () => void
  onSkip: () => void
}

export function WelcomeNav({ onNext, onSkip }: WelcomeNavProps) {
  return (
    <div className="shrink-0 flex items-center justify-between px-5 pb-[clamp(2rem,6vh,3rem)] pt-4 animate-welcome-in animate-delay-450">
      <button
        type="button"
        onClick={onSkip}
        className="text-white text-[clamp(0.875rem,2.5vw,1rem)]"
      >
        Skip
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label="Next"
        className="w-[clamp(2.5rem,11vw,2.8125rem)] h-[clamp(2.5rem,11vw,2.8125rem)] rounded-full border-2 border-[#c8f542] flex items-center justify-center shrink-0"
      >
        <svg
          width="12"
          height="20"
          viewBox="0 0 12 20"
          fill="none"
          aria-hidden
          className="ml-0.5"
        >
          <path
            d="M2 2L10 10L2 18"
            stroke="#c8f542"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  )
}

type WelcomeStepRowProps = {
  label: string
  imageSrc: string
  imageAlt?: string
  imageClassName?: string
  animationDelay?: string
}

export function WelcomeStepRow({
  label,
  imageSrc,
  imageAlt = '',
  imageClassName,
  animationDelay = '',
}: WelcomeStepRowProps) {
  return (
    <div
      className={`relative flex items-center min-h-[clamp(6.5rem,20vh,9rem)] animate-welcome-in ${animationDelay}`}
    >
      <p className="text-[clamp(1.25rem,4.5vw,1.625rem)] leading-snug max-w-[52%] pl-[clamp(1.25rem,5vw,1.9375rem)]">
        {label}
      </p>
      <img
        src={imageSrc}
        alt={imageAlt}
        className={`absolute pointer-events-none animate-welcome-graphic ${imageClassName ?? ''}`}
      />
    </div>
  )
}

export function LocationSelect() {
  return (
    <div className="relative h-[clamp(2.5rem,11vw,2.8125rem)] rounded-[15px] border border-[#fcfcfc] flex items-center px-5">
      <span className="text-[#fbfbfb] text-[clamp(0.875rem,2.5vw,1rem)] tracking-tight">
        Select Your Location
      </span>
      <span className="ml-auto text-[#fbfbfb] text-2xl leading-none" aria-hidden>
        v
      </span>
    </div>
  )
}
