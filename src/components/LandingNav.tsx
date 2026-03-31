'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '@/components/ThemeProvider'
import LanguageSwitcher from './LanguageSwitcher'

export default function LandingNav() {
  const t = useTranslations('nav')
  const { resolvedTheme, toggleTheme } = useTheme()

  return (
    <header className="fixed top-0 inset-x-0 z-50 flex items-center justify-between h-16 px-6 lg:px-10">
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--glass-accent-from)] to-[var(--glass-accent-to)] flex items-center justify-center">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
            <polygon points="12,2 22,8 22,16 12,22 2,16 2,8" stroke="white" strokeWidth="2.2" fill="none" strokeLinejoin="round"/>
            <line x1="12" y1="2" x2="12" y2="22" stroke="white" strokeWidth="1.6" strokeOpacity="0.7"/>
          </svg>
        </div>
        <span className="text-sm font-bold text-[var(--glass-text-primary)]">waoowaoo</span>
        <span className="hidden sm:inline text-xs text-[var(--glass-accent-from)] font-semibold">AI Studio</span>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        <LanguageSwitcher />
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-secondary)] hover:bg-[var(--glass-ghost-hover-bg)] transition-all"
        >
          {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <Link
          href={{ pathname: '/auth/signin' }}
          className="glass-btn-base glass-btn-secondary px-4 py-2 text-sm"
        >
          {t('signin')}
        </Link>
        <Link
          href={{ pathname: '/auth/signup' }}
          className="glass-btn-base glass-btn-primary px-4 py-2 text-sm"
        >
          {t('signup')}
        </Link>
      </div>
    </header>
  )
}
