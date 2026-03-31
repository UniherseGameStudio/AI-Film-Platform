'use client'

import { CapsuleNav, EpisodeSelector } from '@/components/ui/CapsuleNav'
import { SettingsModal, WorldContextModal } from '@/components/ui/ConfigModals'
import WorkspaceTopActions from './WorkspaceTopActions'
import type { NovelPromotionPanel } from '@/types/project'
import type { CapabilitySelections, ModelCapabilities } from '@/lib/model-config-contract'

interface EpisodeSummary {
  id: string
  name: string
  episodeNumber?: number
  description?: string | null
  clips?: unknown[]
  storyboards?: Array<{
    panels?: NovelPromotionPanel[] | null
  }>
}

interface UserModelOption {
  value: string
  label: string
  provider?: string
  providerName?: string
  capabilities?: ModelCapabilities
}

interface UserModelsPayload {
  llm: UserModelOption[]
  image: UserModelOption[]
  video: UserModelOption[]
  audio: UserModelOption[]
}

interface WorkspaceHeaderShellProps {
  isSettingsModalOpen: boolean
  isWorldContextModalOpen: boolean
  onCloseSettingsModal: () => void
  onCloseWorldContextModal: () => void
  availableModels?: UserModelsPayload
  modelsLoaded: boolean
  artStyle: string | null | undefined
  analysisModel: string | null | undefined
  characterModel: string | null | undefined
  locationModel: string | null | undefined
  storyboardModel: string | null | undefined
  editModel: string | null | undefined
  videoModel: string | null | undefined
  audioModel: string | null | undefined
  capabilityOverrides: CapabilitySelections
  videoRatio: string | null | undefined
  ttsRate: string | null | undefined
  onUpdateConfig: (key: string, value: unknown) => Promise<void>
  globalAssetText: string
  projectName: string
  episodes: EpisodeSummary[]
  currentEpisodeId?: string
  onEpisodeSelect?: (episodeId: string) => void
  onEpisodeCreate?: () => void
  onEpisodeRename?: (episodeId: string, newName: string) => void
  onEpisodeDelete?: (episodeId: string) => void
  capsuleNavItems: Array<{
    id: string
    icon: string
    label: string
    status: 'empty' | 'active' | 'processing' | 'ready'
    disabled?: boolean
    disabledLabel?: string
  }>
  currentStage: string
  onStageChange: (stage: string) => void
  projectId: string
  episodeId?: string
  onOpenAssetLibrary: () => void
  onOpenSettingsModal: () => void
  onRefresh: () => void
  assetLibraryLabel: string
  settingsLabel: string
  refreshTitle: string
}

export default function WorkspaceHeaderShell({
  isSettingsModalOpen,
  isWorldContextModalOpen,
  onCloseSettingsModal,
  onCloseWorldContextModal,
  availableModels,
  modelsLoaded,
  artStyle,
  analysisModel,
  characterModel,
  locationModel,
  storyboardModel,
  editModel,
  videoModel,
  audioModel,
  capabilityOverrides,
  videoRatio,
  ttsRate,
  onUpdateConfig,
  globalAssetText,
  projectName,
  episodes,
  currentEpisodeId,
  onEpisodeSelect,
  onEpisodeCreate,
  onEpisodeRename,
  onEpisodeDelete,
  capsuleNavItems,
  currentStage,
  onStageChange,
  projectId,
  episodeId,
  onOpenAssetLibrary,
  onOpenSettingsModal,
  onRefresh,
  assetLibraryLabel,
  settingsLabel,
  refreshTitle,
}: WorkspaceHeaderShellProps) {
  const sortedEpisodes = (() => {
    const getNum = (name: string) => { const m = name.match(/\d+/); return m ? parseInt(m[0], 10) : Infinity }
    return [...episodes].sort((a, b) => {
      const d = getNum(a.name) - getNum(b.name)
      return d !== 0 ? d : a.name.localeCompare(b.name, 'zh')
    })
  })()

  return (
    <>
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={onCloseSettingsModal}
        availableModels={availableModels}
        modelsLoaded={modelsLoaded}
        artStyle={artStyle ?? undefined}
        analysisModel={analysisModel ?? undefined}
        characterModel={characterModel ?? undefined}
        locationModel={locationModel ?? undefined}
        imageModel={storyboardModel ?? undefined}
        editModel={editModel ?? undefined}
        videoModel={videoModel ?? undefined}
        audioModel={audioModel ?? undefined}
        videoRatio={videoRatio ?? undefined}
        capabilityOverrides={capabilityOverrides}
        ttsRate={ttsRate !== undefined && ttsRate !== null ? String(ttsRate) : undefined}
        onArtStyleChange={(v) => { onUpdateConfig('artStyle', v) }}
        onAnalysisModelChange={(v) => { onUpdateConfig('analysisModel', v) }}
        onCharacterModelChange={(v) => { onUpdateConfig('characterModel', v) }}
        onLocationModelChange={(v) => { onUpdateConfig('locationModel', v) }}
        onImageModelChange={(v) => { onUpdateConfig('storyboardModel', v) }}
        onEditModelChange={(v) => { onUpdateConfig('editModel', v) }}
        onVideoModelChange={(v) => { onUpdateConfig('videoModel', v) }}
        onAudioModelChange={(v) => { onUpdateConfig('audioModel', v) }}
        onVideoRatioChange={(v) => { onUpdateConfig('videoRatio', v) }}
        onCapabilityOverridesChange={(v) => { onUpdateConfig('capabilityOverrides', v) }}
        onTTSRateChange={(v) => { onUpdateConfig('ttsRate', v) }}
      />

      <WorldContextModal
        isOpen={isWorldContextModalOpen}
        onClose={onCloseWorldContextModal}
        text={globalAssetText}
        onChange={(v) => { onUpdateConfig('globalAssetText', v) }}
      />

      {/* ── Workspace sticky header ────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-[var(--glass-bg-nav)] border-b border-[var(--glass-stroke-base)]">
        <div className="flex items-center h-14 px-4 gap-3">

          {/* Left: Episode selector */}
          {episodes.length > 0 && currentEpisodeId && (
            <>
              <div className="flex-shrink-0">
                <EpisodeSelector
                  projectName={projectName}
                  episodes={sortedEpisodes.map((ep) => ({
                    id: ep.id,
                    title: ep.name,
                    summary: ep.description ?? undefined,
                    status: {
                      script: ep.clips?.length ? 'ready' as const : 'empty' as const,
                      visual: ep.storyboards?.some((sb) => sb.panels?.some((panel) => panel.videoUrl)) ? 'ready' as const : 'empty' as const,
                    },
                  }))}
                  currentId={currentEpisodeId}
                  onSelect={(id) => onEpisodeSelect?.(id)}
                  onAdd={onEpisodeCreate}
                  onRename={(id, newName) => onEpisodeRename?.(id, newName)}
                  onDelete={onEpisodeDelete}
                />
              </div>
              <div className="h-6 w-px bg-[var(--glass-stroke-base)] flex-shrink-0" />
            </>
          )}

          {/* Center: Stage stepper — scrollable on small screens */}
          <div className="flex-1 flex items-center justify-center min-w-0 overflow-x-auto">
            <CapsuleNav
              items={capsuleNavItems}
              activeId={currentStage}
              onItemClick={onStageChange}
              projectId={projectId}
              episodeId={episodeId}
            />
          </div>

          {/* Right: Action buttons */}
          <div className="flex-shrink-0">
            <WorkspaceTopActions
              onOpenAssetLibrary={onOpenAssetLibrary}
              onOpenSettings={onOpenSettingsModal}
              onRefresh={onRefresh}
              assetLibraryLabel={assetLibraryLabel}
              settingsLabel={settingsLabel}
              refreshTitle={refreshTitle}
            />
          </div>
        </div>
      </header>
    </>
  )
}
