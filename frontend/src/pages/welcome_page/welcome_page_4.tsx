import coinsImg from '../../assets/welcome_page_assets/page_4/salinlahi_welcome_page_4_coins.png'
import binImg from '../../assets/welcome_page_assets/page_4/salinlahi_welcome_page_4_recycle_bin.png'
import { WelcomePageShell } from '../../components/welcome/welcome-ui'

type WelcomePage4Props = {
  onNext: () => void
  onSkip: () => void
}

export default function WelcomePage4({ onNext, onSkip }: WelcomePage4Props) {
  return (
    <WelcomePageShell onNext={onNext} onSkip={onSkip}>
      <div className="flex h-full flex-col justify-center px-[clamp(1.25rem,5vw,1.625rem)]">
        <div className="relative mx-auto w-full max-w-[360px] h-[clamp(11rem,34vh,15rem)]">
          <img
            src={coinsImg}
            alt=""
            className="absolute top-[10%] left-[4%] w-[clamp(8.5rem,45vw,12rem)] pointer-events-none animate-welcome-graphic animate-delay-75"
          />
          <img
            src={binImg}
            alt=""
            className="absolute top-[20%] right-[4%] w-[clamp(7rem,36vw,9.5rem)] pointer-events-none animate-welcome-graphic animate-delay-150"
          />
        </div>

        <div className="mx-auto w-full max-w-[360px] mt-[clamp(1.25rem,5vh,2.5rem)] animate-welcome-in animate-delay-225">
          <h1 className="text-[clamp(1.75rem,6vw,2.25rem)] leading-tight mb-3">
            Every deposit counts.
          </h1>
          <p className="text-[clamp(1rem,3.5vw,1.25rem)] leading-snug text-[#fbfbfb]">
            The more you dispose properly, the more you earn. Your points add up — and so does your
            impact.
          </p>
        </div>
      </div>
    </WelcomePageShell>
  )
}
