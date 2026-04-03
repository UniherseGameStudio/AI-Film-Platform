'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from '@/i18n/navigation'
import { buildAuthenticatedHomeTarget } from '@/lib/home/default-route'

export default function Home() {
  const { status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace(buildAuthenticatedHomeTarget())
    } else if (status === 'unauthenticated') {
      router.replace({ pathname: '/auth/signin' })
    }
  }, [status, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--glass-bg-canvas)]">
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--glass-accent-from)] to-[var(--glass-accent-to)]" />
    </div>
  )
}
