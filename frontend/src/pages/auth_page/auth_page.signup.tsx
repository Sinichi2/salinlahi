import { useState, type ChangeEvent, type FormEvent } from 'react'
import {
  AuthHeader,
  AuthInput,
  GoogleButton,
  LegalFooter,
  OrDivider,
  OutlineButton,
  Birthday,
} from '../../components/auth/auth-ui'
import { apiGetGoogleAuthUrl, apiSignUp } from '../../lib/auth.api'
import { saveSession } from '../../lib/session'

const GENDER_OPTIONS = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
] as const

const PHONE_COUNTRIES = [
  { iso2: 'PH', name: 'Philippines', dialCode: '63', flag: '🇵🇭' },
  { iso2: 'US', name: 'United States', dialCode: '1', flag: '🇺🇸' },
  { iso2: 'CA', name: 'Canada', dialCode: '1', flag: '🇨🇦' },
  { iso2: 'GB', name: 'United Kingdom', dialCode: '44', flag: '🇬🇧' },
  { iso2: 'AU', name: 'Australia', dialCode: '61', flag: '🇦🇺' },
  { iso2: 'JP', name: 'Japan', dialCode: '81', flag: '🇯🇵' },
  { iso2: 'KR', name: 'South Korea', dialCode: '82', flag: '🇰🇷' },
  { iso2: 'CN', name: 'China', dialCode: '86', flag: '🇨🇳' },
  { iso2: 'HK', name: 'Hong Kong', dialCode: '852', flag: '🇭🇰' },
  { iso2: 'TW', name: 'Taiwan', dialCode: '886', flag: '🇹🇼' },
  { iso2: 'SG', name: 'Singapore', dialCode: '65', flag: '🇸🇬' },
  { iso2: 'MY', name: 'Malaysia', dialCode: '60', flag: '🇲🇾' },
  { iso2: 'ID', name: 'Indonesia', dialCode: '62', flag: '🇮🇩' },
  { iso2: 'TH', name: 'Thailand', dialCode: '66', flag: '🇹🇭' },
  { iso2: 'VN', name: 'Vietnam', dialCode: '84', flag: '🇻🇳' },
  { iso2: 'IN', name: 'India', dialCode: '91', flag: '🇮🇳' },
  { iso2: 'AE', name: 'United Arab Emirates', dialCode: '971', flag: '🇦🇪' },
  { iso2: 'SA', name: 'Saudi Arabia', dialCode: '966', flag: '🇸🇦' },
] as const

function countryFlagSrc(iso2: string): string {
  return `https://flagcdn.com/w40/${iso2.toLowerCase()}.png`
}

function CountryFlag({ iso2, className = 'h-5 w-7 shrink-0 rounded-[3px] object-cover' }: { iso2: string; className?: string }) {
  return (
    <img
      src={countryFlagSrc(iso2)}
      alt=""
      aria-hidden
      width={28}
      height={20}
      className={className}
    />
  )
}

type GenderValue = (typeof GENDER_OPTIONS)[number]['value']
type PhoneCountry = (typeof PHONE_COUNTRIES)[number]
type PhoneCountryCode = PhoneCountry['iso2']

const DEFAULT_PHONE_COUNTRY = PHONE_COUNTRIES[0]
const PHONE_COUNTRIES_BY_DIAL_CODE = [...PHONE_COUNTRIES].sort(
  (a, b) => b.dialCode.length - a.dialCode.length,
)

function phoneDigits(value: string) {
  return value.replace(/\D/g, '')
}

function detectPhoneCountry(value: string): PhoneCountry | undefined {
  const digits = phoneDigits(value)
  return PHONE_COUNTRIES_BY_DIAL_CODE.find((country) => digits.startsWith(country.dialCode))
}

function getPhoneCountry(iso2: PhoneCountryCode): PhoneCountry {
  return PHONE_COUNTRIES.find((country) => country.iso2 === iso2) ?? DEFAULT_PHONE_COUNTRY
}

function formatPhoneForCountry(value: string, country: PhoneCountry): string {
  const digits = phoneDigits(value)
  if (!digits) return `+${country.dialCode} `

  const detectedCountry = detectPhoneCountry(value)
  const nationalNumber = detectedCountry
    ? digits.slice(detectedCountry.dialCode.length)
    : digits

  return `+${country.dialCode}${nationalNumber ? ` ${nationalNumber}` : ' '}`
}

function toInternationalPhone(value: string, country: PhoneCountry): string {
  const digits = phoneDigits(value)
  if (!digits) return ''

  const detectedCountry = detectPhoneCountry(value)
  if (detectedCountry) return `+${digits}`

  return `+${country.dialCode}${digits}`
}

function GenderOption({
  label,
  value,
  selected,
  onSelect,
}: {
  label: string
  value: GenderValue
  selected: boolean
  onSelect: (value: GenderValue) => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(value)}
      className="flex items-center gap-2 text-sm text-[#0d3b2e] cursor-pointer transition-transform duration-200 active:scale-95"
    >
      <span
        className={`w-6 h-6 rounded-full border border-[#0d3b2e] shadow-[2px_2px_6px_0px_rgba(48,31,83,0.05)] flex items-center justify-center shrink-0 transition-all duration-200 ${selected ? 'bg-[#0d3b2e] border-[#0d3b2e]' : 'bg-white'
          }`}
      >
        {selected && <span className="w-2.5 h-2.5 rounded-full bg-white animate-radio-pop" />}
      </span>
      {label}
    </button>
  )
}

export default function SignUp({
  onSignIn,
  onContinue,
  onUsagePolicy,
  onPrivacyPolicy,
}: {
  onSignIn: () => void
  onContinue: () => void
  onUsagePolicy?: () => void
  onPrivacyPolicy?: () => void
}) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [phoneCountryCode, setPhoneCountryCode] = useState<PhoneCountryCode>(
    DEFAULT_PHONE_COUNTRY.iso2,
  )
  const [gender, setGender] = useState<GenderValue | ''>('')
  const [birthdate, setBirthdate] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const phoneCountry = getPhoneCountry(phoneCountryCode)

  const handlePhoneChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextPhone = event.target.value
    setPhone(nextPhone)

    const detectedCountry = detectPhoneCountry(nextPhone)
    if (detectedCountry) {
      setPhoneCountryCode(detectedCountry.iso2)
    }
  }

  const handlePhoneCountryChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextCountry = getPhoneCountry(event.target.value as PhoneCountryCode)
    setPhoneCountryCode(nextCountry.iso2)
    setPhone((currentPhone) => formatPhoneForCountry(currentPhone, nextCountry))
  }

  const handleContinue = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!gender) {
      setError('Please select a gender.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const session = await apiSignUp({
        firstName,
        lastName,
        email,
        phone: toInternationalPhone(phone, phoneCountry),
        gender,
        birthdate,
        password,
      })
      saveSession(session)
      onContinue()
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Unable to create account. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignUp = async () => {
    setError(null)
    setLoading(true)
    try {
      const url = await apiGetGoogleAuthUrl()
      window.location.href = url
    } catch (googleError) {
      setError(
        googleError instanceof Error
          ? googleError.message
          : 'Google sign-up failed.',
      )
      setLoading(false)
    }
  }

  return (
    <form
      onSubmit={handleContinue}
      className="flex flex-col min-h-dvh w-full bg-[#fff3ef] px-10 pb-10 animate-fade-in"
    >
      <AuthHeader />

      <h1 className="text-[#0d3b2e] font-agrandir font-normal text-[32px] text-center mt-6 mb-6 tracking-tight animate-fade-in-up animate-delay-75">
        Sign up
      </h1>

      <div className="flex flex-col gap-3 mb-3">
        <div className="grid grid-cols-2 gap-3 font-agrandir text-[#0D3B2E] animate-fade-in-up animate-delay-150">
          <AuthInput
            type="text"
            placeholder="First Name"
            className="text-sm"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            autoComplete="given-name"
            required
          />
          <AuthInput
            type="text"
            placeholder="Last Name"
            className="text-sm"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            autoComplete="family-name"
            required
          />
        </div>

        <div className="animate-fade-in-up animate-delay-225">
          <AuthInput
            type="email"
            placeholder="Email"
            className="text-sm"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="flex gap-3 animate-fade-in-up animate-delay-300">
          <AuthInput
            type="tel"
            placeholder="Phone"
            className="text-sm flex-1"
            value={phone}
            onChange={handlePhoneChange}
            autoComplete="tel"
            required
          />
          <div className="relative h-[45px] w-[96px] shrink-0 transition-all duration-200 focus-within:-translate-y-px focus-within:shadow-[2px_2px_12px_0px_rgba(48,31,83,0.12)]">
            <select
              aria-label="Phone country"
              value={phoneCountryCode}
              onChange={handlePhoneCountryChange}
              title={`${phoneCountry.name} +${phoneCountry.dialCode}`}
              className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
            >
              {PHONE_COUNTRIES.map((country) => (
                <option key={country.iso2} value={country.iso2}>
                  {country.iso2} (+{country.dialCode})
                </option>
              ))}
            </select>
            <div
              aria-hidden
              className="pointer-events-none flex h-full items-center justify-center gap-1.5 rounded-[15px] bg-[#fcfcfc] px-2 text-[#0d3b2e] shadow-[2px_2px_6px_0px_rgba(48,31,83,0.05)]"
            >
              <CountryFlag iso2={phoneCountry.iso2} />
              <span className="font-agrandir text-sm">{phoneCountry.iso2}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center animate-fade-in-up animate-delay-375">
          <p className="text-[#0d3b2e] text-base mb-3 font-agrandir text-center">Gender</p>
          <div className="flex justify-center gap-10">
            {GENDER_OPTIONS.map(({ label, value }) => (
              <GenderOption
                key={value}
                label={label}
                value={value}
                selected={gender === value}
                onSelect={setGender}
              />
            ))}
          </div>
        </div>

        <div className="animate-fade-in-up animate-delay-375">
          <Birthday
            placeholder="Birthdate"
            className="text-sm"
            value={birthdate}
            onChange={(event) => setBirthdate(event.target.value)}
            required
          />
        </div>
        <div className="animate-fade-in-up animate-delay-375">
          <AuthInput
            type="password"
            placeholder="Enter Your Password"
            className="text-sm"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>
        <div className="animate-fade-in-up animate-delay-375">
          <AuthInput
            type="password"
            placeholder="Confirm your Password"
            className="text-sm"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>
      </div>

      {error ? (
        <p className="mb-3 text-center text-sm text-red-700 animate-fade-in">{error}</p>
      ) : null}

      <OutlineButton
        type="submit"
        disabled={loading}
        className="mb-5 font-agrandir animate-fade-in-up animate-delay-375"
      >
        {loading ? 'Creating account...' : 'Continue'}
      </OutlineButton>

      <div className="animate-fade-in-up animate-delay-375">
        <OrDivider />
      </div>

      <GoogleButton
        className="mt-5 mb-8 animate-fade-in-up animate-delay-375"
        disabled={loading}
        onClick={handleGoogleSignUp}
      />

      <div className="flex flex-col items-center gap-4 font-agrandir font-regular animate-fade-in-up animate-delay-375">
        <p className="text-xs text-[#0d3b2e] text-center">
          Have an account?{' '}
          <button
            type="button"
            onClick={onSignIn}
            className="font-agrandir font-bold underline transition-opacity duration-200 hover:opacity-70 active:scale-95"
          >
            Sign in
          </button>
        </p>
        <LegalFooter onUsagePolicy={onUsagePolicy} onPrivacyPolicy={onPrivacyPolicy} />
      </div>
    </form>
  )
}
