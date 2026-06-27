import type { ProfileSubpageProps } from './profile.types'

export function ProfileSubpage({
  title,
  onBack,
  children,
  footer,
}: ProfileSubpageProps) {
  return (
    <div className="flex h-full flex-col bg-[#fff3ef] font-agrandir text-[#0d3b2e] animate-fade-in">
      <header className="shrink-0 px-5 pb-4 pt-8">
        <button
          type="button"
          onClick={onBack}
          className="mb-4 flex items-center gap-2 text-sm text-[#0d3b2e]/70 transition-opacity duration-200 hover:text-[#0d3b2e] active:scale-[0.98]"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path
              d="M10 3L5 8L10 13"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back
        </button>
        <h1 className="text-[28px] leading-tight tracking-tight">{title}</h1>
      </header>
      <div className={`flex-1 overflow-y-auto px-5 ${footer ? 'pb-4' : 'pb-32'}`}>
        {children}
      </div>
      {footer ? (
        <footer className="shrink-0 border-t border-[#0d3b2e]/10 bg-[#fff3ef] px-5 pb-32 pt-3">
          {footer}
        </footer>
      ) : null}
    </div>
  )
}

export function MenuRow({
  label,
  description,
  onClick,
}: {
  label: string
  description: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-[15px] border border-[#0d3b2e]/10 bg-white px-4 py-4 text-left shadow-[2px_2px_6px_0px_rgba(48,31,83,0.05)] transition-all duration-200 hover:border-[#60d57c]/40 active:scale-[0.99]"
    >
      <div>
        <p className="text-sm text-[#0d3b2e]">{label}</p>
        <p className="mt-0.5 text-xs text-[#0d3b2e]/60">{description}</p>
      </div>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path
          d="M6 3L11 8L6 13"
          stroke="#0d3b2e"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}

export function SettingsField({
  label,
  value,
  type = 'text',
  onChange,
}: {
  label: string
  value: string
  type?: string
  onChange: (value: string) => void
}) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-[44px] w-full rounded-[12px] bg-white px-3 text-sm text-[#0d3b2e] shadow-[2px_2px_6px_0px_rgba(48,31,83,0.05)] outline-none"
      />
    </label>
  )
}

export function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[15px] bg-[#fff3ef]/80 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm text-[#0d3b2e]">{label}</p>
        <p className="text-xs text-[#0d3b2e]/60">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-[28px] w-[48px] shrink-0 items-center rounded-full transition-colors duration-200 ${checked ? 'bg-[#60d57c]' : 'bg-[#0d3b2e]/20'}`}
      >
        <span
          className={`inline-block h-[22px] w-[22px] rounded-full bg-white shadow transition-transform duration-200 ${checked ? 'translate-x-[23px]' : 'translate-x-[3px]'}`}
        />
      </button>
    </div>
  )
}

export function ProfilePrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="h-[45px] w-full rounded-[15px] bg-[#0d3b2e] text-sm text-[#fcfcfc] transition-all duration-200 hover:bg-[#0d3b2e]/90 active:scale-[0.98] disabled:opacity-50"
    >
      {children}
    </button>
  )
}
