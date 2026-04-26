import type { Metadata } from 'next'
import Image from 'next/image'

export const metadata: Metadata = {
  title: 'Entrar',
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-10">
          <Image
            src="/logo.png"
            alt="CondoOS"
            width={200}
            height={200}
            className="mb-1"
            priority
          />
          <p className="text-gray-500 text-sm">Gestão condominial inteligente</p>
        </div>
        {children}
      </div>
    </div>
  )
}
