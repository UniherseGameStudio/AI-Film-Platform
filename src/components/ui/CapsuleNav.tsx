'use client'

import { useState, useRef, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { AppIcon } from '@/components/ui/icons'

type StepStatus = 'empty' | 'active' | 'processing' | 'ready'

interface NavItemData {
  id: string
  icon: string
  label: string
  status: StepStatus
  href?: string
  disabled?: boolean
  disabledLabel?: string
}

interface CapsuleNavProps {
  items: NavItemData[]
  activeId: string
  onItemClick: (id: string) => void
  projectId?: string
  episodeId?: string
}

function StepIndicator({ status, active, index }: { status: StepStatus; active: boolean; index: number }) {
  if (active) {
    return (
      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-br from-[var(--glass-accent-from)] to-[var(--glass-accent-to)] text-white text-[10px] font-bold flex-shrink-0">
        {index + 1}
      </span>
    )
  }
  if (status === 'ready') {
    return (
      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[var(--glass-tone-success-bg)] border border-[var(--glass-tone-success-fg)]/30 flex-shrink-0">
        <AppIcon name="check" className="w-3 h-3 text-[var(--glass-tone-success-fg)]" />
      </span>
    )
  }
  if (status === 'processing') {
    return (
      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[var(--glass-accent-from)]/15 border border-[var(--glass-accent-from)]/30 flex-shrink-0 animate-pulse">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--glass-accent-from)]" />
      </span>
    )
  }
  return (
    <span className="flex items-center justify-center w-5 h-5 rounded-full border border-[var(--glass-stroke-base)] text-[var(--glass-text-tertiary)] text-[10px] font-medium flex-shrink-0">
      {index + 1}
    </span>
  )
}

/**
 * CapsuleNav — horizontal stepper navigation embedded in workspace header
 */
export function CapsuleNav({ items, activeId, onItemClick, projectId, episodeId }: CapsuleNavProps) {
  const buildHref = (stageId: string): string | undefined => {
    if (!projectId) return undefined
    const params = new URLSearchParams()
    params.set('stage', stageId)
    if (episodeId) params.set('episode', episodeId)
    return `/workspace/${projectId}?${params.toString()}`
  }

  return (
    <nav className="flex items-center gap-0.5">
      {items.map((item, index) => {
        const active = activeId === item.id
        const href = buildHref(item.id)

        const handleClick = (e: React.MouseEvent) => {
          if (item.disabled) return
          if (e.button === 1 || e.ctrlKey || e.metaKey) {
            if (href) window.open(href, '_blank')
            return
          }
          onItemClick(item.id)
        }

        return (
          <div key={item.id} className="flex items-center">
            <div className="relative group">
              <button
                onClick={handleClick}
                onAuxClick={(e) => {
                  if (!item.disabled && e.button === 1 && href) {
                    e.preventDefault()
                    window.open(href, '_blank')
                  }
                }}
                disabled={item.disabled}
                className={`
                  flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-150
                  ${item.disabled
                    ? 'cursor-not-allowed opacity-50'
                    : active
                      ? 'text-[var(--glass-accent-from)] bg-[var(--glass-accent-from)]/[0.08]'
                      : 'text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-secondary)] hover:bg-[var(--glass-ghost-hover-bg)]'
                  }
                `}
              >
                <StepIndicator status={item.status} active={active} index={index} />
                <span className={`text-sm font-semibold whitespace-nowrap ${active ? 'text-[var(--glass-accent-from)]' : ''}`}>
                  {item.label}
                </span>
              </button>

              {item.disabled && item.disabledLabel && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                  <div className="glass-surface-soft text-xs px-3 py-1.5 whitespace-nowrap text-[var(--glass-text-primary)]">
                    {item.disabledLabel}
                  </div>
                </div>
              )}
            </div>

            {/* Divider between steps */}
            {index < items.length - 1 && (
              <span className="w-4 h-px bg-[var(--glass-stroke-base)] mx-0.5 flex-shrink-0" />
            )}
          </div>
        )
      })}
    </nav>
  )
}

/**
 * EpisodeSelector — project + episode switcher in workspace header
 */
interface Episode {
  id: string
  title: string
  summary?: string
  status?: {
    story?: StepStatus
    script?: StepStatus
    visual?: StepStatus
  }
}

interface EpisodeSelectorProps {
  episodes: Episode[]
  currentId: string
  onSelect: (id: string) => void
  onAdd?: () => void
  onRename?: (id: string, newName: string) => void
  onDelete?: (id: string) => void
  projectName?: string
}

export function EpisodeSelector({
  episodes,
  currentId,
  onSelect,
  onAdd,
  onRename,
  onDelete,
  projectName,
}: EpisodeSelectorProps) {
  const t = useTranslations('common')
  const [isOpen, setIsOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const currentEp = episodes.find(e => e.id === currentId) || episodes[0]
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  if (!currentEp) return null

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 pl-3 pr-2.5 py-2 rounded-lg border border-[var(--glass-stroke-base)] bg-[var(--glass-bg-surface)] hover:border-[var(--glass-stroke-focus)] transition-all"
      >
        {/* Project/Episode info */}
        <div className="flex flex-col items-start min-w-0">
          <span className="text-[11px] text-[var(--glass-text-tertiary)] leading-none mb-0.5 truncate max-w-[140px]">
            {projectName}
          </span>
          <span className="text-sm font-semibold text-[var(--glass-text-primary)] leading-tight truncate max-w-[140px]">
            {currentEp.title}
          </span>
        </div>
        <AppIcon
          name="chevronDown"
          className={`w-4 h-4 text-[var(--glass-text-tertiary)] transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="glass-surface-modal absolute left-0 top-full mt-2 w-72 p-2 z-50 animate-fade-in">
          <div className="max-h-[280px] overflow-y-auto space-y-0.5">
            {episodes.map(ep => {
              const statusDot =
                ep.status?.visual === 'ready' ? 'bg-[var(--glass-tone-success-fg)]'
                  : ep.status?.script === 'ready' ? 'bg-[var(--glass-accent-from)]'
                    : 'bg-[var(--glass-stroke-strong)]'

              if (editingId === ep.id) {
                return (
                  <div key={ep.id} className="flex items-center gap-2 p-2.5 rounded-lg bg-[var(--glass-tone-info-bg)] border border-[var(--glass-stroke-focus)]">
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && editingName.trim()) {
                          onRename?.(ep.id, editingName.trim())
                          setEditingId(null)
                        } else if (e.key === 'Escape') {
                          setEditingId(null)
                        }
                      }}
                      className="flex-1 px-2 py-1 text-sm glass-input-base"
                      autoFocus
                    />
                    <button
                      onClick={() => { if (editingName.trim()) onRename?.(ep.id, editingName.trim()); setEditingId(null) }}
                      className="w-7 h-7 rounded-md bg-[var(--glass-accent-from)] text-white flex items-center justify-center"
                    >
                      <AppIcon name="check" className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="w-7 h-7 rounded-md bg-[var(--glass-bg-muted)] text-[var(--glass-text-secondary)] flex items-center justify-center"
                    >
                      <AppIcon name="close" className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )
              }

              if (deletingId === ep.id) {
                return (
                  <div key={ep.id} className="flex items-center gap-2 p-2.5 rounded-lg bg-[var(--glass-tone-danger-bg)] border border-[var(--glass-tone-danger-fg)]/25">
                    <div className="flex-1 text-sm font-medium text-[var(--glass-tone-danger-fg)] truncate">
                      {t('deleteEpisode')}：{ep.title}
                    </div>
                    <button
                      onClick={() => { onDelete?.(ep.id); setDeletingId(null); setIsOpen(false) }}
                      className="px-2 py-1 rounded-md bg-[var(--glass-tone-danger-fg)] text-white text-xs font-medium"
                    >
                      {t('deleteEpisodeConfirm')}
                    </button>
                    <button onClick={() => setDeletingId(null)} className="w-7 h-7 rounded-md bg-[var(--glass-bg-muted)] text-[var(--glass-text-secondary)] flex items-center justify-center">
                      <AppIcon name="close" className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )
              }

              return (
                <div
                  key={ep.id}
                  className={`flex items-center gap-2 p-2.5 rounded-lg transition-all group ${ep.id === currentId
                    ? 'bg-[var(--glass-accent-from)]/[0.08] border border-[var(--glass-stroke-focus)]'
                    : 'hover:bg-[var(--glass-bg-muted)] border border-transparent'
                    }`}
                >
                  <button
                    onClick={() => { onSelect(ep.id); setIsOpen(false) }}
                    className="flex-1 flex items-center gap-2.5 text-left"
                  >
                    <span className={`w-1.5 h-8 rounded-full flex-shrink-0 ${statusDot}`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[var(--glass-text-primary)] truncate">{ep.title}</div>
                      {ep.summary && (
                        <div className="text-xs text-[var(--glass-text-tertiary)] truncate mt-0.5">{ep.summary}</div>
                      )}
                    </div>
                    {ep.id === currentId && (
                      <AppIcon name="check" className="w-3.5 h-3.5 text-[var(--glass-accent-from)] flex-shrink-0" />
                    )}
                  </button>

                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    {onRename && (
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditingId(ep.id); setEditingName(ep.title) }}
                        className="w-6 h-6 rounded flex items-center justify-center text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-secondary)] hover:bg-[var(--glass-ghost-hover-bg)]"
                      >
                        <AppIcon name="edit" className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={(e) => { e.stopPropagation(); setDeletingId(ep.id) }}
                        className="w-6 h-6 rounded flex items-center justify-center text-[var(--glass-text-tertiary)] hover:text-[var(--glass-tone-danger-fg)] hover:bg-[var(--glass-tone-danger-bg)]"
                      >
                        <AppIcon name="trash" className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {onAdd && (
            <>
              <div className="h-px bg-[var(--glass-stroke-soft)] my-1.5" />
              <button
                onClick={() => { onAdd(); setIsOpen(false) }}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[var(--glass-text-tertiary)] hover:text-[var(--glass-accent-from)] hover:bg-[var(--glass-accent-from)]/[0.06] text-sm font-medium transition-all"
              >
                <AppIcon name="plus" className="w-4 h-4" />
                {t('newEpisode')}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default CapsuleNav
