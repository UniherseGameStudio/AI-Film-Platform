'use client'

import { useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { useSession } from 'next-auth/react'
import { useRouter } from '@/i18n/navigation'
import LandingNav from '@/components/LandingNav'
import { Link } from '@/i18n/navigation'
import { buildAuthenticatedHomeTarget } from '@/lib/home/default-route'
import { AppIcon } from '@/components/ui/icons'

export default function Home() {
  const t = useTranslations('landing')
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace(buildAuthenticatedHomeTarget())
    }
  }, [status, router])

  if (status !== 'unauthenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--glass-bg-canvas)]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--glass-accent-from)] to-[var(--glass-accent-to)]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[var(--glass-bg-canvas)]">
      <LandingNav />

      {/* Ambient background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[800px] h-[600px] opacity-40"
          style={{ background: 'radial-gradient(ellipse at 70% 20%, rgba(13,148,136,0.18) 0%, transparent 65%)' }} />
        <div className="absolute bottom-0 left-0 w-[700px] h-[500px] opacity-30"
          style={{ background: 'radial-gradient(ellipse at 30% 80%, rgba(16,185,129,0.14) 0%, transparent 60%)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] opacity-20 animate-pulse-slow"
          style={{ background: 'radial-gradient(ellipse at center, rgba(20,184,166,0.10) 0%, transparent 65%)' }} />
      </div>

      <main className="relative z-10">
        {/* Hero */}
        <section className="min-h-screen flex items-center justify-center px-6 pt-16">
          <div className="max-w-6xl w-full mx-auto grid lg:grid-cols-2 gap-16 items-center">

            {/* Left: Text */}
            <div className="space-y-8 animate-slide-up">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--glass-accent-from)]/30 bg-[var(--glass-accent-from)]/[0.06] text-sm font-semibold text-[var(--glass-accent-from)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--glass-accent-from)] animate-pulse" />
                AI-Powered Video Creation
              </div>

              <h1 className="text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08]">
                <span className="block text-[var(--glass-text-primary)]">{t('title')}</span>
                <span className="block mt-2 bg-gradient-to-r from-[var(--glass-accent-from)] to-[var(--glass-accent-to)] bg-clip-text text-transparent">
                  {t('subtitle')}
                </span>
              </h1>

              <p className="text-lg text-[var(--glass-text-secondary)] leading-relaxed max-w-lg">
                {t('description')}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={{ pathname: '/auth/signup' }}
                  className="glass-btn-base glass-btn-primary px-7 py-3.5 text-base font-semibold gap-2"
                >
                  {t('getStarted')}
                  <AppIcon name="arrowRight" className="w-4 h-4" />
                </Link>
                <Link
                  href={{ pathname: '/auth/signin' }}
                  className="glass-btn-base glass-btn-secondary px-7 py-3.5 text-base"
                >
                  {t('signIn') || 'Sign In'}
                </Link>
              </div>

              {/* Feature tags */}
              <div className="flex flex-wrap gap-2 pt-2">
                {['AI Storyboard', 'Auto Voiceover', 'Multi-Episode', 'Export Ready'].map(tag => (
                  <span key={tag} className="px-3 py-1 rounded-full text-xs font-medium bg-[var(--glass-bg-muted)] border border-[var(--glass-stroke-soft)] text-[var(--glass-text-secondary)]">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: Visual mockup */}
            <div className="relative h-[580px] hidden lg:flex items-center justify-center">
              {/* Background glow */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(13,148,136,0.08),transparent_70%)] rounded-3xl" />

              {/* Floating card stack */}
              <div className="relative w-full max-w-sm">
                {/* Back card */}
                <div className="absolute top-8 right-0 w-64 h-72 rounded-2xl border border-[var(--glass-stroke-base)] bg-[var(--glass-bg-surface)] transform rotate-3 animate-float-slow" />

                {/* Middle card */}
                <div className="absolute bottom-8 left-0 w-72 h-80 rounded-2xl border border-[var(--glass-stroke-base)] bg-[var(--glass-bg-surface-strong)] transform -rotate-2 animate-float-delayed" />

                {/* Front card — main UI mockup */}
                <div className="relative z-10 w-80 rounded-2xl border border-[var(--glass-stroke-base)] bg-[var(--glass-bg-surface-modal)] overflow-hidden animate-float">
                  {/* Top bar mockup */}
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--glass-stroke-soft)] bg-[var(--glass-bg-nav)]">
                    <div className="w-5 h-5 rounded bg-gradient-to-br from-[var(--glass-accent-from)] to-[var(--glass-accent-to)]" />
                    <div className="flex-1 flex items-center gap-1.5">
                      {['故事', '剧本', '分镜', '成片'].map((s, i) => (
                        <div key={s} className={`h-5 px-2.5 rounded text-[9px] font-semibold flex items-center ${i === 2 ? 'bg-[var(--glass-accent-from)]/15 text-[var(--glass-accent-from)]' : 'text-[var(--glass-text-tertiary)]'}`}>
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Content mockup */}
                  <div className="p-4 space-y-3">
                    {/* Image grid */}
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        'from-slate-300 to-slate-400',
                        'from-teal-200 to-teal-300',
                        'from-emerald-200 to-emerald-300',
                        'from-slate-200 to-slate-300',
                        'from-cyan-200 to-cyan-300',
                        'from-teal-300 to-emerald-300',
                      ].map((g, i) => (
                        <div key={i} className={`aspect-[3/4] rounded-lg bg-gradient-to-br ${g} dark:opacity-30 flex items-end p-1.5`}>
                          <div className="h-1 w-full bg-white/40 rounded-full" />
                        </div>
                      ))}
                    </div>

                    {/* Action bar */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-16 rounded-md bg-[var(--glass-bg-muted)] border border-[var(--glass-stroke-soft)]" />
                        <div className="h-6 w-12 rounded-md bg-[var(--glass-bg-muted)] border border-[var(--glass-stroke-soft)]" />
                      </div>
                      <div className="h-7 w-24 rounded-lg bg-gradient-to-r from-[var(--glass-accent-from)] to-[var(--glass-accent-to)]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
