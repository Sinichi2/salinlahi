type MainPlaceholderProps = {
  title: string
}

export default function MainPlaceholder({ title }: MainPlaceholderProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center bg-[#fff3ef] px-8 font-agrandir text-[#0d3b2e]">
      <h1 className="text-2xl">{title}</h1>
      <p className="mt-2 text-center text-sm text-[#0d3b2e]/70">Coming soon</p>
    </div>
  )
}
