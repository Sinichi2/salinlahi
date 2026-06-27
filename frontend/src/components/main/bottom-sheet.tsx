import { createPortal } from 'react-dom'
import { MAIN_NAV_SHEET_PADDING } from './main-layout'

type BottomSheetProps = {
  ariaLabel: string
  onClose: () => void
  children: React.ReactNode
  panelClassName?: string
}

const DEFAULT_PANEL_CLASS =
  'max-h-[min(70dvh,calc(100dvh-12rem))] w-full max-w-[390px] overflow-y-auto rounded-[20px] bg-white p-5 shadow-[3px_3px_16px_0px_rgba(48,31,83,0.16)] animate-fade-in-up'

export function BottomSheet({
  ariaLabel,
  onClose,
  children,
  panelClassName = DEFAULT_PANEL_CLASS,
}: BottomSheetProps) {
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0d3b2e]/40 px-4 pt-10 backdrop-blur-sm"
      style={{ paddingBottom: MAIN_NAV_SHEET_PADDING }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <div
        className={panelClassName}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
