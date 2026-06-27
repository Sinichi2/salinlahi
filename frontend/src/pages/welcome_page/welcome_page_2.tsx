import canImg from '../../assets/welcome_page_assets/page_2/salinlahi_welcome_page_2_can.png'
import { LocationSelect, WelcomePageShell } from '../../components/welcome/welcome-ui'

type WelcomePage2Props = {
  onNext: () => void
  onSkip: () => void
}

export default function WelcomePage2({ onNext, onSkip }: WelcomePage2Props) {
  return (
    <WelcomePageShell onNext={onNext} onSkip={onSkip}>
      <img
        src={canImg}
        alt=""
        className="absolute top-0 right-[-8%] w-[88%] max-w-[380px] pointer-events-none animate-welcome-graphic animate-delay-75"
      />

      <div className="absolute bottom-[clamp(6rem,18vh,8rem)] left-0 right-0 flex flex-col gap-6 px-5">
        <h1 className="text-[clamp(1.5rem,5.5vw,2rem)] leading-snug animate-welcome-in animate-delay-225">
          Let&apos;s find the nearest smart bin in your area.
        </h1>
        <div className="animate-welcome-in animate-delay-300">
          <LocationSelect />
        </div>
      </div>
    </WelcomePageShell>
  )
}
