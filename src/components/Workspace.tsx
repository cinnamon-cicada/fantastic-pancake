'use client'

import Header from '@/components/layout/Header'
import TemplatePanel from '@/components/template/TemplatePanel'
import ResumeGrid from '@/components/resume/ResumeGrid'
import FAQButton from '@/components/layout/FAQButton'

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
