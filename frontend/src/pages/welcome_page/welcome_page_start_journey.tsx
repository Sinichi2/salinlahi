import bottleImg from '../../assets/welcome_page_assets/page_start_journey/salinlahi_welcome_page_1_bottle.png'
import canImg from '../../assets/welcome_page_assets/page_start_journey/salinlahi_welcome_page_1_can.png'
import newspaperImg from '../../assets/welcome_page_assets/page_start_journey/salinlahi_welcome_page_1_newspaper.png'
import logoImg from '../../assets/logo/salinlahi_logo_colored.png'

export default function WelcomePageStartJourney({ onStart }: { onStart: () => void }) {
  // Opening page
  return (
    <div className="flex flex-col h-dvh w-full bg-white overflow-hidden font-agrandir">
      <div className="relative flex-1 min-h-0 overflow-hidden">
        <img
          src={bottleImg}
          alt=""
          className="absolute top-[6%] left-[4%] w-[62%] rotate-[22deg] pointer-events-none"
        />
        <img
          src={newspaperImg}
          alt=""
          className="absolute bottom-[18%] left-[-6%] w-[40%] rotate-[-10deg] pointer-events-none"
        />
        <img
          src={canImg}
          alt=""
          className="absolute bottom-[10%] right-[-4%] w-[48%] rotate-[12deg] pointer-events-none"
        />
      </div>

      <div className="shrink-0 px-[30px] pb-12">
        <div className="flex items-end gap-2 mb-3">
          <h1 className="text-[#0d3b2e] text-[48px] leading-none font-normal">Salinlahi</h1>
          <img src={logoImg} alt="" className="h-12 w-12 mb-1" />
        </div>
        <p className="text-[#0d3b2e] text-2xl leading-snug mb-10">
          Earn rewards, build habits, and help your community — one waste deposit at a time.
        </p>
        <button
          type="button"
          onClick={onStart}
          className="w-full h-[45px] rounded-[15px] border border-[#0d3b2e] text-[#0d3b2e] text-2xl bg-white"
        >
          Start Journey
        </button>
      </div>
    </div>
  )
}
