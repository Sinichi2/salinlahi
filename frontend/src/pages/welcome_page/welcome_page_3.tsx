import bagImg from '../../assets/welcome_page_assets/page_3/salinlahi_welcome_page_3_recycle_bag.png'
import binImg from '../../assets/welcome_page_assets/page_3/salinlahi_welcome_page_3_recycle_bin.png'
import phoneImg from '../../assets/welcome_page_assets/page_3/salinlahi_welcome_page_3_phone.png'
import { WelcomePageShell, WelcomeStepRow } from '../../components/welcome/welcome-ui'

type WelcomePage3Props = {
  onNext: () => void
  onSkip: () => void
}

export default function WelcomePage3({ onNext, onSkip }: WelcomePage3Props) {
  return (
    <WelcomePageShell onNext={onNext} onSkip={onSkip}>
      <div className="flex h-full flex-col justify-center gap-[clamp(2.5rem,10vh,4.5rem)] px-2 pt-[clamp(1.5rem,5vh,2.5rem)] pb-[clamp(5rem,14vh,7rem)]">
        <WelcomeStepRow
          label="Sort your waste"
          imageSrc={bagImg}
          imageClassName="right-[2%] top-1/2 -translate-y-1/2 w-[clamp(6rem,32vw,8.5rem)] animate-delay-75"
          animationDelay="animate-delay-75"
        />
        <WelcomeStepRow
          label="Drop it in the right bin"
          imageSrc={binImg}
          imageClassName="right-[4%] top-1/2 -translate-y-1/2 w-[clamp(5.5rem,28vw,7.5rem)] animate-delay-150"
          animationDelay="animate-delay-150"
        />
        <WelcomeStepRow
          label="Scan the QR code."
          imageSrc={phoneImg}
          imageClassName="right-[2%] top-1/2 -translate-y-1/2 w-[clamp(5rem,26vw,7rem)] animate-delay-225"
          animationDelay="animate-delay-225"
        />
      </div>
    </WelcomePageShell>
  )
}
