'use client'

import { useCallback } from 'react'
import { Plus } from 'lucide-react'
import { useApp } from '@/hooks/useAppState'
import ResumeCard from './ResumeCard'

export default function ResumeGrid() {
  const { state, addResume, setExpandedResume } = useApp()

  const handleToggleExpand = useCallback((resumeId: string) => {
    setExpandedResume(state.expandedResumeId === resumeId ? null : resumeId)
  }, [state.expandedResumeId, setExpandedResume])

  return (
    <div className="flex-1 overflow-y-auto p-5">
      {/* Section header */}
      <div className="flex items-center gap-2 mb-4">
        <span className="w-2 h-2 rounded-full bg-[#9E9E9E]" />
        <span className="text-[11px] font-semibold text-[#6B6B6B] tracking-widest uppercase">Resumes</span>
        <span className="text-[11px] text-[#9E9E9E] ml-1">({state.resumes.length})</span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-4 auto-rows-min">
        {/* Add new resume button */}
        <button
          onClick={addResume}
          className="col-span-1 min-h-[180px] border-2 border-dashed border-[#E8E8E8] rounded-xl flex flex-col items-center justify-center gap-2 text-[#9E9E9E] hover:border-[#3B82F6] hover:text-[#3B82F6] hover:bg-[#EFF6FF] transition-all duration-150 group"
        >
          <div className="w-10 h-10 rounded-full border-2 border-current flex items-center justify-center group-hover:scale-105 transition-transform duration-150">
            <Plus size={18} strokeWidth={2} />
          </div>
          <span className="text-[12px] font-medium">New Resume</span>
        </button>

        {/* Resume cards */}
        {state.resumes.map(resume => (
          <ResumeCard
            key={resume.id}
            resume={resume}
            isExpanded={state.expandedResumeId === resume.id}
            onToggleExpand={() => handleToggleExpand(resume.id)}
          />
        ))}
      </div>

      {/* Empty state */}
      {state.resumes.length === 0 && (
        <div className="mt-8 flex flex-col items-center gap-3 opacity-50">
          <p className="text-[13px] text-[#9E9E9E] text-center max-w-[260px] leading-relaxed">
            Create your first resume to get started. Link template sections to keep them in sync.
          </p>
        </div>
      )}
    </div>
  )
}
