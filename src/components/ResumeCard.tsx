'use client'

import { useCallback, useState } from 'react'
import { X, ChevronDown, ChevronUp, Pencil, Check } from 'lucide-react'
import { useApp } from '@/hooks/useAppState'
import BoxComponent from '@/components/InputComponent'
import { cn } from '@/actions/lib/utils'
import type { Resume } from '@/actions/types'

interface ResumeCardProps {
  resume: Resume
  isExpanded: boolean
  onToggleExpand: () => void
}

export default function ResumeCard({ resume, isExpanded, onToggleExpand }: ResumeCardProps) {
  const {
    state,
    removeResume,
    addBoxToResume,
    updateBoxInResume,
    removeBoxFromResume,
    updateResume,
    unlinkBoxInResume,
    dropTemplateBoxOnResume,
    getLinkGroupById,
    selectBox,
    setHighlightedLinkGroup,
    clearSelection,
  } = useApp()

  const [editingTitle, setEditingTitle] = useState(false)
  const [titleDraft, setTitleDraft] = useState(resume.title)
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback(() => setIsDragOver(false), [])

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const templateBoxId = e.dataTransfer.getData('templateBoxId')
    if (!templateBoxId) return
    await dropTemplateBoxOnResume(templateBoxId, resume.id)
  }, [resume.id, dropTemplateBoxOnResume])

  const saveTitle = useCallback(async () => {
    setEditingTitle(false)
    if (titleDraft !== resume.title) {
      await updateResume(resume.id, { title: titleDraft })
    }
  }, [titleDraft, resume.id, resume.title, updateResume])

  const handleBoxClick = useCallback((e: React.MouseEvent, boxId: string) => {
    e.stopPropagation()
    selectBox(boxId, e.metaKey || e.shiftKey)
    const box = resume.boxes.find(b => b.id === boxId)
    if (box?.linkGroupId) {
      setHighlightedLinkGroup(box.linkGroupId)
    } else {
      setHighlightedLinkGroup(null)
    }
  }, [resume.boxes, selectBox, setHighlightedLinkGroup])

  return (
    <div
      className={cn(
        'bg-white border border-[#E8E8E8] rounded-xl overflow-hidden shadow-card transition-all duration-300',
        isExpanded ? 'col-span-2' : 'col-span-1',
        isDragOver && 'drop-target-active'
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => { clearSelection(); setHighlightedLinkGroup(null) }}
    >
      {/* Card header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-[#F0F0F0]">
        {/* Title */}
        {editingTitle ? (
          <input
            autoFocus
            value={titleDraft}
            onChange={e => setTitleDraft(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={e => e.key === 'Enter' && saveTitle()}
            onClick={e => e.stopPropagation()}
            className="flex-1 text-[13px] font-semibold text-[#1A1A1A] bg-[#F5F5F5] rounded-md px-2 py-0.5 outline-none border border-[#3B82F6] min-w-0"
          />
        ) : (
          <span
            className="flex-1 text-[13px] font-semibold text-[#1A1A1A] truncate cursor-default"
            onDoubleClick={e => { e.stopPropagation(); setEditingTitle(true) }}
          >
            {resume.title}
          </span>
        )}

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          {editingTitle ? (
            <button onClick={e => { e.stopPropagation(); saveTitle() }} className="w-6 h-6 flex items-center justify-center rounded text-[#3B82F6] hover:bg-[#EFF6FF] transition-colors">
              <Check size={13} />
            </button>
          ) : (
            <button onClick={e => { e.stopPropagation(); setEditingTitle(true) }} className="w-6 h-6 flex items-center justify-center rounded text-[#9E9E9E] hover:text-[#1A1A1A] hover:bg-[#F5F5F5] transition-colors opacity-0 group-hover:opacity-100">
              <Pencil size={11} />
            </button>
          )}

          <button
            onClick={e => { e.stopPropagation(); onToggleExpand() }}
            className="w-6 h-6 flex items-center justify-center rounded text-[#9E9E9E] hover:text-[#1A1A1A] hover:bg-[#F5F5F5] transition-colors"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>

          <button
            onClick={e => { e.stopPropagation(); removeResume(resume.id) }}
            className="w-6 h-6 flex items-center justify-center rounded text-[#9E9E9E] hover:text-red-500 hover:bg-red-50 transition-colors"
            title="Delete resume"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Content area */}
      <div
        className={cn(
          'overflow-y-auto transition-all duration-300',
          isExpanded ? 'p-4 min-h-[400px]' : 'p-3 max-h-[220px]'
        )}
      >
        {isExpanded && (
          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={e => { e.stopPropagation(); addBoxToResume(resume.id, 'text') }}
              className="text-[11px] px-2.5 py-1 rounded-md border border-[#E8E8E8] text-[#6B6B6B] hover:border-[#3B82F6] hover:text-[#3B82F6] hover:bg-[#EFF6FF] transition-colors font-medium"
            >
              + Text
            </button>
            <button
              onClick={e => { e.stopPropagation(); addBoxToResume(resume.id, 'image') }}
              className="text-[11px] px-2.5 py-1 rounded-md border border-[#E8E8E8] text-[#6B6B6B] hover:border-[#3B82F6] hover:text-[#3B82F6] hover:bg-[#EFF6FF] transition-colors font-medium"
            >
              + Image
            </button>
            <div className="flex-1" />
            {isDragOver && (
              <span className="text-[11px] text-[#3B82F6] font-medium animate-pulse">Drop to link</span>
            )}
          </div>
        )}

        {resume.boxes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-24 opacity-40">
            <p className="text-[11px] text-[#9E9E9E] text-center">
              {isExpanded ? 'Drop template sections here, or add new boxes above.' : 'Empty resume'}
            </p>
          </div>
        ) : (
          <div className={cn('space-y-2.5', !isExpanded && 'pointer-events-none')}>
            {resume.boxes.map(box => {
              const lg = box.linkGroupId ? getLinkGroupById(box.linkGroupId) : undefined
              const isLinked = !!box.linkGroupId
              const isHighlighted = !!box.linkGroupId && box.linkGroupId === state.highlightedLinkGroupId
              const isSelected = state.selectedBoxIds.includes(box.id)

              return (
                <BoxComponent
                  key={box.id}
                  box={box}
                  isSelected={isSelected}
                  isLinked={isLinked}
                  isHighlighted={isHighlighted}
                  readOnly={!isExpanded}
                  onSelect={e => isExpanded && handleBoxClick(e, box.id)}
                  onContentChange={content => updateBoxInResume(resume.id, box.id, { content })}
                  onDelete={() => removeBoxFromResume(resume.id, box.id)}
                  onUnlink={() => unlinkBoxInResume(resume.id, box.id)}
                />
              )
            })}
          </div>
        )}

        {!isExpanded && resume.boxes.length > 0 && (
          <button
            onClick={e => { e.stopPropagation(); onToggleExpand() }}
            className="mt-2 w-full text-[11px] text-[#9E9E9E] hover:text-[#3B82F6] transition-colors text-center"
          >
            Click to expand & edit →
          </button>
        )}
      </div>

      {/* Drop hint in expanded */}
      {isExpanded && (
        <div
          className={cn(
            'mx-4 mb-4 border-2 border-dashed rounded-lg h-12 flex items-center justify-center transition-all duration-150',
            isDragOver ? 'border-[#3B82F6] bg-[#EFF6FF]' : 'border-[#E8E8E8]'
          )}
        >
          <span className={cn('text-[11px] font-medium transition-colors', isDragOver ? 'text-[#3B82F6]' : 'text-[#9E9E9E]')}>
            Drop template sections here to link
          </span>
        </div>
      )}
    </div>
  )
}
