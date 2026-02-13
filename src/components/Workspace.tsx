'use client'

import Header from '@/components/Header'
import TemplatePanel from '@/components/TemplatePanel'
import ResumeGrid from '@/components/ResumeGrid'
import FAQButton from '@/components/FAQ'

export default function Workspace() {
  return (
    <div className="fixed inset-0 flex flex-col">
      <Header />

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
