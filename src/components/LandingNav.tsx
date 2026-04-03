'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useTheme } from '@/components/ThemeProvider'
import { AppIcon } from '@/components/ui/icons'
import LanguageSwitcher from './LanguageSwitcher'

export default function LandingNav() {
  const t = useTranslations('nav')
  const { resolvedTheme, toggleTheme } = useTheme()

  return (
    <header className="fixed top-0 inset-x-0 z-50 flex items-center justify-between h-16 px-6 lg:px-10">
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--glass-accent-from)] to-[var(--glass-accent-to)] flex items-center justify-center">
          <AppIcon name="appLogo" className="w-[17px] h-[17px] text-white" />
        </div>
        <span className="text-sm font-bold text-[var(--glass-text-primary)]">TechenMeta</span>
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
          {resolvedTheme === 'dark' ? <AppIcon name="sun" className="h-4 w-4" /> : <AppIcon name="moon" className="h-4 w-4" />}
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
