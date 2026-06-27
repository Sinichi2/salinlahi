import type { ReactNode } from 'react'

type AuthPageLayoutProps = {
  children: ReactNode
  variant?: 'auth' | 'welcome' | 'landing'
}

const variantStyles = {
  auth: 'bg-[#fff3ef]',
  welcome: 'bg-[#0d3b2e]',
  landing: 'bg-white',
} as const

export function AuthPageLayout({ children, variant = 'auth' }: AuthPageLayoutProps) {
  return (
    <div className={`min-h-dvh w-full flex justify-center ${variantStyles[variant]}`}>
      <div className="w-full max-w-[min(100%,430px)] md:max-w-[min(100%,600px)] lg:max-w-[min(100%,768px)]">
        {children}
      </div>
    </div>
  )
}
