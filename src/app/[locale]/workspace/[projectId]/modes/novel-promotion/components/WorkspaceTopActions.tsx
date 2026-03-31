'use client'

import { useCallback, useState } from 'react'
import { AppIcon } from '@/components/ui/icons'
import { useToast } from '@/contexts/ToastContext'

interface WorkspaceTopActionsProps {
  onOpenAssetLibrary: () => void
  onOpenSettings: () => void
  onRefresh: () => Promise<void> | void
  assetLibraryLabel: string
  settingsLabel: string
  refreshTitle: string
}

export default function WorkspaceTopActions({
  onOpenAssetLibrary,
  onOpenSettings,
  onRefresh,
  assetLibraryLabel,
  settingsLabel,
  refreshTitle,
}: WorkspaceTopActionsProps) {
  const [isRefreshing, setIsRefreshing] = useState(false)
  const { showToast } = useToast()

  const handleRefreshClick = useCallback(async () => {
    if (isRefreshing) return
    try {
      setIsRefreshing(true)
      await Promise.resolve(onRefresh())
      showToast(refreshTitle, 'success', 2400)
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('[WorkspaceTopActions] 刷新失败', error)
    } finally {
      setIsRefreshing(false)
    }
  }, [isRefreshing, onRefresh, refreshTitle, showToast])

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={onOpenAssetLibrary}
        className="glass-btn-base glass-btn-soft flex items-center gap-1.5 px-3 py-1.5 text-sm"
        title={assetLibraryLabel}
      >
        <AppIcon name="package" className="h-4 w-4" />
        <span className="hidden lg:inline font-medium">{assetLibraryLabel}</span>
      </button>
      <button
        onClick={onOpenSettings}
        className="glass-btn-base glass-btn-soft flex items-center gap-1.5 px-3 py-1.5 text-sm"
        title={settingsLabel}
      >
        <AppIcon name="settingsHexMinor" className="h-4 w-4" />
        <span className="hidden lg:inline font-medium">{settingsLabel}</span>
      </button>
      <button
        onClick={handleRefreshClick}
        className={`glass-btn-base glass-btn-ghost p-2 rounded-lg ${isRefreshing ? 'opacity-60 cursor-wait' : ''}`}
        title={refreshTitle}
        disabled={isRefreshing}
      >
        <AppIcon name="refresh" className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
      </button>
    </div>
  )
}
