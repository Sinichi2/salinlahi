import { useEffect, useRef, useState, type ReactNode } from 'react'

type LegalPolicyLayoutProps = {
  title: string
  lastUpdated: string
  children: ReactNode
  onAccept?: () => void
  acceptLabel?: string
  animateOnAccept?: boolean
}

export function LegalPolicyLayout({
  title,
  lastUpdated,
  children,
  onAccept,
  acceptLabel = 'Accept and Continue',
  animateOnAccept = false,
}: LegalPolicyLayoutProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [atBottom, setAtBottom] = useState(false)
  const [exiting, setExiting] = useState(false)

  const updateScrollState = () => {
    const el = scrollRef.current
    if (!el) return
    const reachedBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24
    setAtBottom(reachedBottom)
  }

  useEffect(() => {
    updateScrollState()
  }, [])

  const scrollToBottom = () => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAccept = () => {
    if (!onAccept) return
    if (animateOnAccept) {
      setExiting(true)
      window.setTimeout(() => onAccept(), 400)
      return
    }
    onAccept()
  }

  return (
    <div
      className={`flex h-dvh w-full flex-col bg-[#fff3ef] font-agrandir text-[#0d3b2e] ${
        exiting ? 'animate-legal-exit' : 'animate-fade-in'
      }`}
    >
      <header className="shrink-0 px-[22px] pt-8 pb-4">
        <h1 className="text-[clamp(1.5rem,5.5vw,2rem)] tracking-tight">{title}</h1>
        <p className="mt-2 text-[clamp(0.875rem,2.5vw,1rem)] tracking-tight">
          Last updated on {lastUpdated}
        </p>
        <div className="mt-4 h-px w-full bg-[#0d3b2e]" />
      </header>

      <div
        ref={scrollRef}
        onScroll={updateScrollState}
        className="legal-scroll flex-1 overflow-y-auto px-[31px] pb-6"
      >
        {children}
      </div>

      <footer className="shrink-0 px-10 pb-8 pt-4 flex flex-col gap-3">
        {atBottom && onAccept ? (
          <button
            type="button"
            onClick={handleAccept}
            className="h-[45px] w-full rounded-[15px] bg-[#0d3b2e] text-[#fff3ef] text-[clamp(1rem,3vw,1.25rem)] transition-all duration-200 active:scale-[0.98]"
          >
            {acceptLabel}
          </button>
        ) : null}

        {atBottom ? (
          <button
            type="button"
            onClick={scrollToTop}
            className="h-[45px] w-full rounded-[15px] border border-[#0d3b2e] text-[#0d3b2e] text-[clamp(1rem,3vw,1.25rem)] bg-transparent transition-all duration-200 active:scale-[0.98]"
          >
            Scroll to Up
          </button>
        ) : (
          <button
            type="button"
            onClick={scrollToBottom}
            className="h-[45px] w-full rounded-[15px] border border-[#0d3b2e] text-[#0d3b2e] text-[clamp(1rem,3vw,1.25rem)] bg-transparent transition-all duration-200 active:scale-[0.98]"
          >
            Scroll to Bottom
          </button>
        )}
      </footer>
    </div>
  )
}

export function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8 animate-fade-in-up">
      <h2 className="mb-3 text-[clamp(1.125rem,3.5vw,1.25rem)]">{title}</h2>
      <div className="text-[clamp(0.875rem,2.5vw,1rem)] text-justify leading-relaxed space-y-3">
        {children}
      </div>
    </section>
  )
}

export function PolicyList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-6">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export function PolicyOrderedList({ items }: { items: string[] }) {
  return (
    <ol className="list-decimal space-y-2 pl-6">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ol>
  )
}

export function PolicySubheading({ children }: { children: ReactNode }) {
  return <h3 className="font-bold mt-4 mb-2">{children}</h3>
}
