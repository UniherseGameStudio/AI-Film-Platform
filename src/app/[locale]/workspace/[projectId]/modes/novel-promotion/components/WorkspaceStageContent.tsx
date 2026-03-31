'use client'

import ConfigStage from './ConfigStage'
import ScriptStage from './ScriptStage'
import StoryboardStage from './StoryboardStage'
import VideoStageRoute from './VideoStageRoute'
import VoiceStageRoute from './VoiceStageRoute'

interface WorkspaceStageContentProps {
  currentStage: string
}

export default function WorkspaceStageContent({
  currentStage,
}: WorkspaceStageContentProps) {
  return (
    <div key={currentStage} className="animate-page-enter bg-[var(--glass-bg-canvas)] min-h-[calc(100vh-56px)]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentStage === 'config' && <ConfigStage />}

        {(currentStage === 'script' || currentStage === 'assets') && <ScriptStage />}

        {currentStage === 'storyboard' && <StoryboardStage />}

        {currentStage === 'videos' && <VideoStageRoute />}

        {currentStage === 'voice' && <VoiceStageRoute />}
      </div>
    </div>
  )
}
