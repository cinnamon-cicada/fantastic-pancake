'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { X, Link2, Unlink } from 'lucide-react'
import { cn } from '@/actions/lib/utils'
import type { Box } from '@/actions/types'

interface BoxProps {
  box: Box
  isSelected: boolean
  isLinked: boolean
  isHighlighted: boolean
  isTemplate?: boolean
  readOnly?: boolean
  onSelect: (e: React.MouseEvent) => void
  onContentChange?: (content: string) => void
  onDelete: () => void
  onUnlink?: () => void
  onDragStart?: () => void
  onDragEnd?: () => void
}

export default function InputComponent({
  box,
  isSelected,
  isLinked,
  isHighlighted,
  isTemplate = false,
  readOnly = false,
  onSelect,
  onContentChange,
  onDelete,
  onUnlink,
  onDragStart,
  onDragEnd,
}: BoxProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  // Sync content when box.content changes externally
  useEffect(() => {
    if (contentRef.current && contentRef.current.innerText !== box.content) {
      contentRef.current.innerText = box.content
    }
  }, [box.content])

  const handleInput = useCallback(() => {
    if (contentRef.current && onContentChange) {
      onContentChange(contentRef.current.innerText)
    }
  }, [onContentChange])

  const handleDragStart = useCallback((e: React.DragEvent) => {
    if (!isTemplate) return
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('templateBoxId', box.id)
    setIsDragging(true)
    onDragStart?.()
  }, [isTemplate, box.id, onDragStart])

  const handleDragEnd = useCallback(() => {
    setIsDragging(false)
    onDragEnd?.()
  }, [onDragEnd])

  return (
    <div
      className={cn(
        'box-wrapper relative group border rounded-lg bg-white transition-all duration-150 select-none',
        isSelected
          ? 'border-[#3B82F6] shadow-focus'
          : isHighlighted
          ? 'border-[#BFDBFE] bg-[#EFF6FF] shadow-[0_0_0_2px_rgba(59,130,246,0.25)]'
          : isLinked
          ? 'border-[#BFDBFE]'
          : 'border-[#E8E8E8]',
        isDragging && 'opacity-50',
        isTemplate && 'cursor-grab active:cursor-grabbing',
        isHighlighted && 'linked-highlight',
      )}
      style={{ width: box.size.width, minHeight: box.size.height }}
      draggable={isTemplate}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={onSelect}
    >
      {/* Delete button */}
      <button
        title="Remove"
        onClick={e => { e.stopPropagation(); onDelete() }}
        className={cn(
          'absolute -top-2 -right-2 z-20 w-5 h-5 rounded-full bg-white border border-[#E8E8E8] shadow-soft',
          'flex items-center justify-center text-[#9E9E9E] hover:text-red-500 hover:border-red-200',
          'opacity-0 group-hover:opacity-100 transition-all duration-150'
        )}
      >
        <X size={10} strokeWidth={2.5} />
      </button>

      {/* Link indicator / unlink button */}
      {isLinked && (
        <button
          title={isTemplate ? 'Linked' : 'Unlink'}
          onClick={e => { e.stopPropagation(); if (!isTemplate) onUnlink?.() }}
          className={cn(
            'absolute -bottom-2 -left-2 z-20 w-5 h-5 rounded-full',
            'flex items-center justify-center shadow-soft border transition-all duration-150',
            isTemplate
              ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#3B82F6] cursor-default'
              : 'bg-white border-[#E8E8E8] text-[#3B82F6] hover:bg-red-50 hover:border-red-200 hover:text-red-500 opacity-0 group-hover:opacity-100'
          )}
        >
          {isTemplate ? <Link2 size={9} strokeWidth={2.5} /> : <Unlink size={9} strokeWidth={2.5} />}
        </button>
      )}

      {/* Box content */}
      <div className="p-2.5 h-full">
        {box.type === 'text' ? (
          <div
            ref={contentRef}
            contentEditable={!readOnly && !isTemplate}
            suppressContentEditableWarning
            onInput={handleInput}
            onClick={e => e.stopPropagation()}
            className={cn(
              'text-[13px] text-[#1A1A1A] leading-relaxed min-h-[1em] outline-none',
              !readOnly && !isTemplate && 'focus:cursor-text',
              (readOnly || isTemplate) && 'cursor-default pointer-events-none'
            )}
          >
            {box.content || <span className="text-[#9E9E9E]">{isTemplate ? 'Template section…' : 'Click to edit…'}</span>}
          </div>
        ) : (
          <div className="w-full h-full min-h-[80px] rounded-md bg-[#F5F5F5] flex items-center justify-center border border-dashed border-[#D0D0D0]">
            {box.content ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={box.content} alt="" className="w-full h-full object-cover rounded-md" />
            ) : (
              <span className="text-[11px] text-[#9E9E9E]">Image</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
