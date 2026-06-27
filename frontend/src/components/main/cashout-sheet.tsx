import { useState } from 'react'
import {
  formatPesos,
  POINTS_PER_PESO,
  pointsToPesos,
} from '../../data/dashboard.mockdata'
import { BottomSheet } from './bottom-sheet'

export type CashoutMethod = 'gcash' | 'paymaya' | 'bank'

const METHODS: { id: CashoutMethod; label: string }[] = [
  { id: 'gcash', label: 'GCash' },
  { id: 'paymaya', label: 'PayMaya' },
  { id: 'bank', label: 'Bank' },
]

const PH_BANKS = [
  'BDO',
  'BPI',
  'Metrobank',
  'Landbank',
  'UnionBank',
  'Security Bank',
  'Other',
]

type CashoutSheetProps = {
  points: number
  onClose: () => void
}

export function CashoutSheet({ points, onClose }: CashoutSheetProps) {
  const [method, setMethod] = useState<CashoutMethod>('gcash')
  const [accountName, setAccountName] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [bankName, setBankName] = useState(PH_BANKS[0]!)
  const [accountNumber, setAccountNumber] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const pesoBalance = pointsToPesos(points)
  const canSubmit =
    accountName.trim().length > 0 &&
    (method === 'bank'
      ? accountNumber.trim().length >= 8
      : mobileNumber.trim().length >= 10)

  const handleSubmit = () => {
    if (!canSubmit) return
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <BottomSheet ariaLabel="Cash out request submitted" onClose={onClose}>
        <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
          Request received
        </p>
        <h2 className="mt-1 text-lg text-[#0d3b2e]">Cash out pending</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#0d3b2e]/70">
          {formatPesos(pesoBalance)} will be sent to your{' '}
          {method === 'bank' ? `${bankName} account` : METHODS.find((m) => m.id === method)?.label}{' '}
          within 1–3 business days after verification.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 h-[44px] w-full rounded-[15px] bg-[#0d3b2e] text-sm text-[#fcfcfc] transition-all duration-200 hover:bg-[#0d3b2e]/90 active:scale-[0.98]"
        >
          Done
        </button>
      </BottomSheet>
    )
  }

  return (
    <BottomSheet ariaLabel="Cash out points" onClose={onClose}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
            Cash out
          </p>
          <h2 className="mt-1 text-lg text-[#0d3b2e]">{formatPesos(pesoBalance)}</h2>
          <p className="mt-1 text-sm text-[#0d3b2e]/70">
            {points.toLocaleString()} points · {POINTS_PER_PESO} pts = ₱1
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d3b2e]/5 text-[#0d3b2e]"
        >
          ×
        </button>
      </div>

      <p className="mt-4 text-xs uppercase tracking-wide text-[#0d3b2e]/60">
        Payout method
      </p>
      <div className="mt-2 flex gap-2">
        {METHODS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setMethod(option.id)}
            className={`flex-1 rounded-[12px] px-2 py-2.5 text-sm transition-colors duration-200 ${
              method === option.id
                ? 'bg-[#0d3b2e] text-[#fcfcfc]'
                : 'bg-[#fff3ef] text-[#0d3b2e] hover:bg-[#fff3ef]/80'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <label className="mt-4 block">
        <span className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
          Account name
        </span>
        <input
          type="text"
          value={accountName}
          onChange={(event) => setAccountName(event.target.value)}
          placeholder="Full name on account"
          className="mt-1 h-[44px] w-full rounded-[12px] bg-[#fff3ef] px-3 text-sm text-[#0d3b2e] outline-none placeholder:text-[#0d3b2e]/45"
        />
      </label>

      {method === 'bank' ? (
        <>
          <label className="mt-3 block">
            <span className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
              Bank
            </span>
            <select
              value={bankName}
              onChange={(event) => setBankName(event.target.value)}
              className="mt-1 h-[44px] w-full rounded-[12px] bg-[#fff3ef] px-3 text-sm text-[#0d3b2e] outline-none"
            >
              {PH_BANKS.map((bank) => (
                <option key={bank} value={bank}>
                  {bank}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-3 block">
            <span className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
              Account number
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={accountNumber}
              onChange={(event) => setAccountNumber(event.target.value)}
              placeholder="Enter account number"
              className="mt-1 h-[44px] w-full rounded-[12px] bg-[#fff3ef] px-3 text-sm text-[#0d3b2e] outline-none placeholder:text-[#0d3b2e]/45"
            />
          </label>
        </>
      ) : (
        <label className="mt-3 block">
          <span className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
            {method === 'gcash' ? 'GCash' : 'PayMaya'} mobile number
          </span>
          <input
            type="tel"
            value={mobileNumber}
            onChange={(event) => setMobileNumber(event.target.value)}
            placeholder="09XX XXX XXXX"
            className="mt-1 h-[44px] w-full rounded-[12px] bg-[#fff3ef] px-3 text-sm text-[#0d3b2e] outline-none placeholder:text-[#0d3b2e]/45"
          />
        </label>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="mt-4 h-[44px] w-full rounded-[15px] bg-[#60d57c] text-sm font-medium text-[#0d3b2e] transition-all duration-200 hover:bg-[#60d57c]/90 active:scale-[0.98] disabled:opacity-50"
      >
        Request cash out
      </button>
    </BottomSheet>
  )
}
