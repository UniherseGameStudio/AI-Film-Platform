'use client'

import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'
import { Sun, Moon, ChevronLeft, ChevronRight } from 'lucide-react'
import LanguageSwitcher from './LanguageSwitcher'
import { AppIcon } from '@/components/ui/icons'
import UpdateNoticeModal from './UpdateNoticeModal'
import { useGithubReleaseUpdate } from '@/hooks/common/useGithubReleaseUpdate'
import { useTheme } from '@/components/ThemeProvider'
import { useSidebar } from '@/components/SidebarContext'
import { Link, usePathname } from '@/i18n/navigation'

export default function Navbar() {
  const { data: session, status } = useSession()
  const t = useTranslations('nav')
  const { resolvedTheme, toggleTheme } = useTheme()
  const { currentVersion, update, showModal, dismissCurrentUpdate } = useGithubReleaseUpdate()
  const { collapsed, toggle } = useSidebar()
  const pathname = usePathname()
  const downloadLogsHref = '/api/admin/download-logs'

  const isActive = (path: string) => {
    if (path === '/workspace') {
      // active for /workspace but not for /workspace/asset-hub
      return pathname === '/workspace' || (pathname?.startsWith('/workspace/') && !pathname.startsWith('/workspace/asset-hub'))
    }
    if (path === '/workspace/asset-hub') {
      return pathname?.startsWith('/workspace/asset-hub')
    }
    return pathname === path
  }

  const navItems = session ? [
    { href: '/workspace' as const, icon: 'folderCards' as const, label: t('workspace') },
    { href: '/workspace/asset-hub' as const, icon: 'folderHeart' as const, label: t('assetHub') },
    { href: '/profile' as const, icon: 'userRoundCog' as const, label: t('profile') },
  ] : []

  return (
    <>
      <aside
        className={`
          fixed top-0 left-0 h-screen z-50
          flex flex-col
          bg-[var(--glass-bg-nav)]
          border-r border-[var(--glass-stroke-base)]
          transition-all duration-300 ease-in-out
          ${collapsed ? 'w-[68px]' : 'w-[220px]'}
        `}
        style={{ boxShadow: '1px 0 0 0 var(--glass-stroke-soft)' }}
      >
        {/* Logo */}
        <div className={`flex items-center h-16 px-4 border-b border-[var(--glass-stroke-soft)] flex-shrink-0 ${collapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--glass-accent-from)] to-[var(--glass-accent-to)] flex items-center justify-center flex-shrink-0">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
              <polygon points="12,2 22,8 22,16 12,22 2,16 2,8" stroke="white" strokeWidth="2.2" fill="none" strokeLinejoin="round"/>
              <line x1="12" y1="2" x2="12" y2="22" stroke="white" strokeWidth="1.6" strokeOpacity="0.7"/>
              <line x1="2" y1="8" x2="22" y2="16" stroke="white" strokeWidth="1.2" strokeOpacity="0.4"/>
              <line x1="22" y1="8" x2="2" y2="16" stroke="white" strokeWidth="1.2" strokeOpacity="0.4"/>
            </svg>
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-[var(--glass-text-primary)] tracking-tight leading-none">
                TechenMeta
              </span>
              <span className="text-[10px] text-[var(--glass-accent-from)] font-semibold mt-0.5">
                AI Studio
              </span>
            </div>
          )}
        </div>

        {/* Nav links */}
        <nav className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto">
          {status === 'loading' ? (
            <div className="space-y-2 px-1">
              {[1, 2, 3].map(i => (
                <div key={i} className={`h-9 rounded-lg bg-[var(--glass-bg-muted)] animate-pulse ${collapsed ? 'w-9 mx-auto' : ''}`} />
              ))}
            </div>
          ) : session ? (
            navItems.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={{ pathname: item.href }}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group
                    ${collapsed ? 'justify-center px-2' : ''}
                    ${active
                      ? 'bg-[var(--glass-accent-from)]/[0.12] text-[var(--glass-accent-from)] font-semibold'
                      : 'text-[var(--glass-text-secondary)] hover:text-[var(--glass-text-primary)] hover:bg-[var(--glass-ghost-hover-bg)]'
                    }
                  `}
                  title={collapsed ? item.label : undefined}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-gradient-to-b from-[var(--glass-accent-from)] to-[var(--glass-accent-to)] rounded-r-full" />
                  )}
                  <AppIcon name={item.icon} className="w-[18px] h-[18px] flex-shrink-0" />
                  {!collapsed && (
                    <span className="text-sm truncate">{item.label}</span>
                  )}
                </Link>
              )
            })
          ) : (
            <div className="space-y-1">
              <Link
                href={{ pathname: '/auth/signin' }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[var(--glass-text-secondary)] hover:text-[var(--glass-text-primary)] hover:bg-[var(--glass-ghost-hover-bg)] transition-all ${collapsed ? 'justify-center px-2' : ''}`}
              >
                <AppIcon name="userRoundCog" className="w-[18px] h-[18px] flex-shrink-0" />
                {!collapsed && <span className="text-sm">{t('signin')}</span>}
              </Link>
              <Link
                href={{ pathname: '/auth/signup' }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-white bg-gradient-to-r from-[var(--glass-accent-from)] to-[var(--glass-accent-to)] transition-all ${collapsed ? 'justify-center px-2' : ''}`}
              >
                <AppIcon name="plus" className="w-[18px] h-[18px] flex-shrink-0" />
                {!collapsed && <span className="text-sm font-semibold">{t('signup')}</span>}
              </Link>
            </div>
          )}
        </nav>

        {/* Footer */}
        <div className="border-t border-[var(--glass-stroke-soft)] py-2 px-2 space-y-0.5 flex-shrink-0">
          {session && (
            <a
              href={downloadLogsHref}
              download
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-secondary)] hover:bg-[var(--glass-ghost-hover-bg)] transition-all ${collapsed ? 'justify-center px-2' : ''}`}
              title={t('downloadLogs')}
            >
              <AppIcon name="download" className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span className="text-xs">{t('downloadLogs')}</span>}
            </a>
          )}

          {!collapsed && (
            <div className="px-1">
              <LanguageSwitcher />
            </div>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-secondary)] hover:bg-[var(--glass-ghost-hover-bg)] transition-all w-full ${collapsed ? 'justify-center px-2' : ''}`}
          >
            {resolvedTheme === 'dark' ? <Sun className="h-4 w-4 flex-shrink-0" /> : <Moon className="h-4 w-4 flex-shrink-0" />}
            {!collapsed && <span className="text-xs">{resolvedTheme === 'dark' ? 'Light' : 'Dark'}</span>}
          </button>

          <button
            type="button"
            onClick={toggle}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-secondary)] hover:bg-[var(--glass-ghost-hover-bg)] transition-all w-full ${collapsed ? 'justify-center px-2' : ''}`}
          >
            {collapsed ? <ChevronRight className="h-4 w-4 flex-shrink-0" /> : <ChevronLeft className="h-4 w-4 flex-shrink-0" />}
            {!collapsed && <span className="text-xs">Collapse</span>}
          </button>
        </div>
      </aside>

      {update ? (
        <UpdateNoticeModal
          show={showModal}
          currentVersion={currentVersion}
          latestVersion={update.latestVersion}
          releaseUrl={update.releaseUrl}
          releaseName={update.releaseName}
          publishedAt={update.publishedAt}
          onDismiss={dismissCurrentUpdate}
        />
      ) : null}
    </>
  )
}
