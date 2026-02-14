'use client'

import { useCallback } from 'react'
import { useApp } from '@/hooks/useAppState'
import BoxComponent from '@/components/InputComponent'
import { cn } from '@/actions/lib/utils'

export default function TemplatePanel() {
  const { state, addTemplateBox, updateTemplateBox, removeTemplateBox, setHighlightedLinkGroup, setDraggedTemplateBox, selectBox, clearSelection } = useApp()

  const boxes = state.template?.boxes ?? []

  const handleBoxClick = useCallback((e: React.MouseEvent, boxId: string) => {
    e.stopPropagation()
    selectBox(boxId, e.metaKey || e.shiftKey)

    // Highlight the link group
    const box = boxes.find(b => b.id === boxId)
    if (box?.linkGroupId) {
      setHighlightedLinkGroup(box.linkGroupId)
    } else {
      setHighlightedLinkGroup(null)
    }
  }, [boxes, selectBox, setHighlightedLinkGroup])

  const handlePanelClick = useCallback(() => {
    clearSelection()
    setHighlightedLinkGroup(null)
  }, [clearSelection, setHighlightedLinkGroup])

  return (
    <aside
      className={cn(
        'h-full flex flex-col bg-white border-r border-[#E8E8E8] overflow-hidden',
      )}
      style={{ width: 320 }}
      onClick={handlePanelClick}
    >
      {/* Panel header */}
      <div className="px-5 pt-5 pb-3 border-b border-[#F0F0F0]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
          <span className="text-[11px] font-semibold text-[#6B6B6B] tracking-widest uppercase">Template</span>
        </div>
        <p className="text-[12px] text-[#9E9E9E] mt-1 leading-relaxed">
          Drag sections onto resumes to sync them. Editing here updates all linked copies.
        </p>
      </div>

      {/* Tool quick-add buttons */}
      <div className="flex items-center gap-2 px-5 py-3 border-b border-[#F0F0F0]">
        <button
          onClick={e => { e.stopPropagation(); addTemplateBox('text') }}
          className="flex-1 text-[12px] py-1.5 rounded-md border border-[#E8E8E8] text-[#6B6B6B] hover:border-[#3B82F6] hover:text-[#3B82F6] hover:bg-[#EFF6FF] transition-colors duration-150 font-medium"
        >
          + Text
        </button>
        <button
          onClick={e => { e.stopPropagation(); addTemplateBox('image') }}
          className="flex-1 text-[12px] py-1.5 rounded-md border border-[#E8E8E8] text-[#6B6B6B] hover:border-[#3B82F6] hover:text-[#3B82F6] hover:bg-[#EFF6FF] transition-colors duration-150 font-medium"
        >
          + Image
        </button>
      </div>

      {/* Boxes */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {boxes.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 gap-2 opacity-50">
            <div className="w-10 h-10 rounded-full border-2 border-dashed border-[#D0D0D0] flex items-center justify-center">
              <span className="text-[#9E9E9E] text-lg leading-none">+</span>
            </div>
            <p className="text-[12px] text-[#9E9E9E] text-center leading-relaxed">
              Add sections above.<br />Drag them onto resumes to link.
            </p>
          </div>
        )}

        {boxes.map(box => {
          const isSelected = state.selectedBoxIds.includes(box.id)
          const isHighlighted = !!box.linkGroupId && box.linkGroupId === state.highlightedLinkGroupId
          const isLinked = !!box.linkGroupId

          return (
            <BoxComponent
              key={box.id}
              box={box}
              isSelected={isSelected}
              isLinked={isLinked}
              isHighlighted={isHighlighted}
              isTemplate
              onSelect={e => handleBoxClick(e, box.id)}
              onDelete={() => removeTemplateBox(box.id)}
              onDragStart={() => setDraggedTemplateBox(box.id)}
              onDragEnd={() => setDraggedTemplateBox(null)}
            />
          )
        })}
      </div>
    </aside>
  )
}
