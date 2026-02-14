'use client'

import { useCallback, useRef, useState } from 'react'
import { X, RotateCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Box, GraphicShape } from '@/types'

interface GraphicComponentProps {
  box: Box
  isSelected: boolean
  readOnly?: boolean
  onSelect: (e: React.MouseEvent) => void
  onDelete: () => void
  onUpdate: (updates: Partial<Pick<Box, 'position' | 'size' | 'rotation'>>) => void
}

/** Renders the actual SVG shape based on the content field */
function ShapeSVG({ shape, width, height }: { shape: GraphicShape; width: number; height: number }) {
  const stroke = '#1A1A1A'
  const sw = 1.5

  switch (shape) {
    case 'line':
      return (
        <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
          <line x1={0} y1={height / 2} x2={width} y2={height / 2} stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      )
    case 'dotted-line':
      return (
        <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
          <line x1={0} y1={height / 2} x2={width} y2={height / 2} stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeDasharray="4 5" />
        </svg>
      )
    case 'rect-frame':
      return (
        <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
          <rect x={sw / 2} y={sw / 2} width={width - sw} height={height - sw} fill="none" stroke={stroke} strokeWidth={sw} rx={0} />
        </svg>
      )
    case 'rect-filled':
      return (
        <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
          <rect x={0} y={0} width={width} height={height} fill={stroke} rx={0} />
        </svg>
      )
    default:
      return null
  }
}

export default function GraphicComponent({
  box,
  isSelected,
  readOnly = false,
  onSelect,
  onDelete,
  onUpdate,
}: GraphicComponentProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  // ── Move ────────────────────────────────────────────────────────────────────
  const dragStart = useRef<{ mx: number; my: number; ox: number; oy: number } | null>(null)

  const handleMoveMouseDown = useCallback((e: React.MouseEvent) => {
    if (readOnly) return
    e.stopPropagation()
    e.preventDefault()
    dragStart.current = { mx: e.clientX, my: e.clientY, ox: box.position.x, oy: box.position.y }

    const onMove = (ev: MouseEvent) => {
      if (!dragStart.current) return
      onUpdate({
        position: {
          x: dragStart.current.ox + ev.clientX - dragStart.current.mx,
          y: dragStart.current.oy + ev.clientY - dragStart.current.my,
        },
      })
    }
    const onUp = () => {
      dragStart.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [readOnly, box.position, onUpdate])

  // ── Resize (SE corner) ──────────────────────────────────────────────────────
  const resizeStart = useRef<{ mx: number; my: number; ow: number; oh: number } | null>(null)

  const handleResizeMouseDown = useCallback((e: React.MouseEvent) => {
    if (readOnly) return
    e.stopPropagation()
    e.preventDefault()
    resizeStart.current = { mx: e.clientX, my: e.clientY, ow: box.size.width, oh: box.size.height }

    const onMove = (ev: MouseEvent) => {
      if (!resizeStart.current) return
      onUpdate({
        size: {
          width: Math.max(20, resizeStart.current.ow + ev.clientX - resizeStart.current.mx),
          height: Math.max(8, resizeStart.current.oh + ev.clientY - resizeStart.current.my),
        },
      })
    }
    const onUp = () => {
      resizeStart.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [readOnly, box.size, onUpdate])

  // ── Rotate ──────────────────────────────────────────────────────────────────
  const handleRotateMouseDown = useCallback((e: React.MouseEvent) => {
    if (readOnly) return
    e.stopPropagation()
    e.preventDefault()

    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2

    const onMove = (ev: MouseEvent) => {
      const angle = Math.atan2(ev.clientY - cy, ev.clientX - cx) * (180 / Math.PI) + 90
      onUpdate({ rotation: Math.round(angle) })
    }
    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [readOnly, onUpdate])

  const shape = box.content as GraphicShape

  return (
    <div
      ref={containerRef}
      className={cn('absolute group', readOnly && 'pointer-events-none')}
      style={{
        left: box.position.x,
        top: box.position.y,
        width: box.size.width,
        height: box.size.height,
        transform: `rotate(${box.rotation ?? 0}deg)`,
        transformOrigin: 'center center',
        zIndex: 0,   // graphics sit below text/image boxes
        cursor: readOnly ? 'default' : 'move',
      }}
      onClick={onSelect}
      onMouseDown={handleMoveMouseDown}
    >
      {/* The SVG shape */}
      <ShapeSVG shape={shape} width={box.size.width} height={box.size.height} />

      {/* Selection ring */}
      {isSelected && !readOnly && (
        <div className="absolute inset-0 border border-dashed border-[#3B82F6] pointer-events-none rounded-sm" />
      )}

      {/* ── Controls (only when selected + editable) ── */}
      {isSelected && !readOnly && (
        <>
          {/* Delete — top right */}
          <button
            title="Remove"
            onMouseDown={e => e.stopPropagation()}
            onClick={e => { e.stopPropagation(); onDelete() }}
            className="absolute -top-3 -right-3 z-20 w-5 h-5 rounded-full bg-white border border-[#E8E8E8] shadow-soft flex items-center justify-center text-[#9E9E9E] hover:text-red-500 hover:border-red-200 transition-colors"
          >
            <X size={10} strokeWidth={2.5} />
          </button>

          {/* Rotate — top left */}
          <button
            title="Rotate"
            onMouseDown={handleRotateMouseDown}
            className="absolute -top-3 -left-3 z-20 w-5 h-5 rounded-full bg-white border border-[#BFDBFE] shadow-soft flex items-center justify-center text-[#3B82F6] hover:bg-[#EFF6FF] transition-colors cursor-grab active:cursor-grabbing"
          >
            <RotateCw size={9} strokeWidth={2.5} />
          </button>

          {/* Resize — bottom right */}
          <div
            title="Resize"
            onMouseDown={handleResizeMouseDown}
            className="absolute -bottom-1.5 -right-1.5 z-20 w-3.5 h-3.5 rounded-sm bg-white border border-[#3B82F6] cursor-se-resize"
          />

          {/* Resize — bottom left */}
          <div
            title="Resize"
            onMouseDown={(e) => {
              if (readOnly) return
              e.stopPropagation()
              e.preventDefault()
              const start = { mx: e.clientX, my: e.clientY, ow: box.size.width, oh: box.size.height, ox: box.position.x }
              const onMove = (ev: MouseEvent) => {
                const dx = ev.clientX - start.mx
                onUpdate({
                  size: { width: Math.max(20, start.ow - dx), height: Math.max(8, start.oh + (ev.clientY - start.my)) },
                  position: { x: start.ox + dx, y: box.position.y },
                })
              }
              const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
              window.addEventListener('mousemove', onMove)
              window.addEventListener('mouseup', onUp)
            }}
            className="absolute -bottom-1.5 -left-1.5 z-20 w-3.5 h-3.5 rounded-sm bg-white border border-[#3B82F6] cursor-sw-resize"
          />
        </>
      )}
    </div>
  )
}
