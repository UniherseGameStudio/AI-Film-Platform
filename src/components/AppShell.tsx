'use client'

import Navbar from '@/components/Navbar'
import { useSidebar } from '@/components/SidebarContext'

interface AppShellProps {
  children: React.ReactNode
  className?: string
  /** When true, the main area is full-height flex column (for workspace detail) */
  fullHeight?: boolean
}

export default function AppShell({ children, className = '', fullHeight = false }: AppShellProps) {
  const { collapsed } = useSidebar()

  return (
    <div className={`bg-ambient min-h-screen ${fullHeight ? 'flex flex-col' : ''}`}>
      <Navbar />
      <div
        className={`transition-all duration-300 ${fullHeight ? 'flex flex-col flex-1 min-h-screen' : 'min-h-screen'} ${className}`}
        style={{ marginLeft: collapsed ? '68px' : '220px' }}
      >
        {children}
      </div>
    </div>
  )
}
