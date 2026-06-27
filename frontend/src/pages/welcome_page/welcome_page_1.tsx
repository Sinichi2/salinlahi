import leafImg from '../../assets/welcome_page_assets/page_1/salinlahi_welcome_page_1_leaf.png'
import arrowImg from '../../assets/welcome_page_assets/page_1/salinlahi_welcome_page_1_arrow.png'
import { WelcomePageShell } from '../../components/welcome/welcome-ui'

type WelcomePage1Props = {
  onNext: () => void
  onSkip: () => void
}

export default function WelcomePage1({ onNext, onSkip }: WelcomePage1Props) {
  return (
    <WelcomePageShell onNext={onNext} onSkip={onSkip}>
      <img
        src={arrowImg}
        alt=""
        className="absolute top-[1%] left-[-4%] w-[58%] max-w-[240px] pointer-events-none animate-welcome-graphic animate-delay-75"
      />
      <img
        src={leafImg}
        alt=""
        className="absolute top-[6%] right-[-12%] w-[72%] max-w-[300px] rotate-[8deg] pointer-events-none animate-welcome-graphic animate-delay-150"
      />

      <div className="absolute bottom-[clamp(6rem,18vh,8rem)] left-0 right-0 px-5 animate-welcome-in animate-delay-300">
        <h1 className="text-[clamp(1.75rem,6vw,2.25rem)] leading-tight mb-3">
          Welcome to Salinlahi
        </h1>
        <p className="text-[clamp(1.125rem,4vw,1.5rem)] leading-snug text-[#fbfbfb]">
          Your very deposit builds a cleaner legacy for the next generation.
        </p>
      </div>
    </WelcomePageShell>
  )
}
