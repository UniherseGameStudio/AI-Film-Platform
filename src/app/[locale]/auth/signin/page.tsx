'use client'

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useTranslations } from 'next-intl'
import LandingNav from "@/components/LandingNav"
import { Link, useRouter } from '@/i18n/navigation'
import { buildAuthenticatedHomeTarget } from '@/lib/home/default-route'

export default function SignIn() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const t = useTranslations('auth')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const result = await signIn("credentials", { username, password, redirect: false })
      if (result?.error === 'RateLimited') {
        setError(t('rateLimited'))
      } else if (result?.error) {
        setError(t('loginFailed'))
      } else {
        router.push(buildAuthenticatedHomeTarget())
        router.refresh()
      }
    } catch {
      setError(t('loginError'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--glass-bg-canvas)] flex flex-col">
      <LandingNav />

      {/* Background accent */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-[500px] h-[400px]"
          style={{ background: 'radial-gradient(ellipse at 80% 10%, rgba(13,148,136,0.10), transparent 65%)' }} />
      </div>

      <main className="flex-1 flex items-center justify-center px-4 py-20 relative z-10">
        <div className="w-full max-w-[400px]">
          {/* Logo mark */}
          <div className="flex justify-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--glass-accent-from)] to-[var(--glass-accent-to)] flex items-center justify-center shadow-lg">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <polygon points="12,2 22,8 22,16 12,22 2,16 2,8" stroke="white" strokeWidth="2" fill="none" strokeLinejoin="round"/>
                <line x1="12" y1="2" x2="12" y2="22" stroke="white" strokeWidth="1.5" strokeOpacity="0.6"/>
              </svg>
            </div>
          </div>

          <div className="glass-surface-modal p-8 relative overflow-hidden">
            {/* Accent top line */}
            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-[var(--glass-accent-from)] to-[var(--glass-accent-to)]" />

            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-[var(--glass-text-primary)] mb-1.5">
                {t('welcomeBack')}
              </h1>
              <p className="text-sm text-[var(--glass-text-secondary)]">{t('loginTo')}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="username" className="glass-field-label block mb-2">
                  {t('phoneNumber')}
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="glass-input-base w-full px-4 py-2.5"
                  placeholder={t('phoneNumberPlaceholder')}
                />
              </div>

              <div>
                <label htmlFor="password" className="glass-field-label block mb-2">
                  {t('password')}
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="glass-input-base w-full px-4 py-2.5"
                  placeholder={t('passwordPlaceholder')}
                />
              </div>

              {error && (
                <div className="bg-[var(--glass-tone-danger-bg)] border border-[var(--glass-stroke-danger)] text-[var(--glass-tone-danger-fg)] px-4 py-2.5 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="glass-btn-base glass-btn-primary w-full py-2.5 px-4 font-semibold disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {loading ? t('loginButtonLoading') : t('loginButton')}
              </button>
            </form>

            <div className="mt-5 text-center text-sm">
              <span className="text-[var(--glass-text-secondary)]">{t('noAccount')}{" "}</span>
              <Link href={{ pathname: '/auth/signup' }} className="text-[var(--glass-accent-from)] hover:underline font-semibold">
                {t('signupNow')}
              </Link>
            </div>

            <div className="mt-3 text-center">
              <Link href={{ pathname: '/' }} className="text-xs text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-secondary)]">
                {t('backToHome')}
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
