'use client'

import { useCallback } from 'react'
import Header from '@/components/Header'
import TemplatePanel from '@/components/TemplatePanel'
import ResumeGrid from '@/components/ResumeGrid'
import FAQButton from '@/components/FAQ'
import { useApp } from '@/hooks/useAppState'
import type { GraphicShape } from '@/actions/types'

export default function Workspace() {
  const { state, addGraphicToResume } = useApp()

  // When a graphic shape is picked from the toolbar, add it to the currently
  // expanded resume (or do nothing if no resume is open).
  const handleGraphicPick = useCallback(async (shape: GraphicShape) => {
    if (!state.expandedResumeId) {
      alert('Expand a resume first, then pick a graphic to add it.')
      return
    }
    await addGraphicToResume(state.expandedResumeId, shape)
  }, [state.expandedResumeId, addGraphicToResume])

  return (
    <div className="fixed inset-0 flex flex-col">
      <Header onGraphicPick={handleGraphicPick} />

      {/* Main content below fixed header */}
      <div className="flex flex-1 overflow-hidden" style={{ marginTop: 56 }}>
        {/* Template panel - left */}
        <TemplatePanel />

        {/* Divider */}
        <div className="w-px bg-[#E8E8E8] shrink-0" />

        {/* Resume grid - right */}
        <ResumeGrid />
      </div>

      <FAQButton />
    </div>
  )
}
