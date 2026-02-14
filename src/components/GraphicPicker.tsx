'use client'

import { useEffect, useRef } from 'react'
import type { GraphicShape } from '@/types'

interface GraphicPickerProps {
  onPick: (shape: GraphicShape) => void
  onClose: () => void
}

const SHAPES: { shape: GraphicShape; label: string; preview: React.ReactNode }[] = [
  {
    shape: 'line',
    label: 'Line',
    preview: (
      <svg width="48" height="24" viewBox="0 0 48 24">
        <line x1="2" y1="12" x2="46" y2="12" stroke="#1A1A1A" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    shape: 'dotted-line',
    label: 'Dotted line',
    preview: (
      <svg width="48" height="24" viewBox="0 0 48 24">
        <line x1="2" y1="12" x2="46" y2="12" stroke="#1A1A1A" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="4 5" />
      </svg>
    ),
  },
  {
    shape: 'rect-frame',
    label: 'Rectangle frame',
    preview: (
      <svg width="48" height="32" viewBox="0 0 48 32">
        <rect x="1" y="1" width="46" height="30" fill="none" stroke="#1A1A1A" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    shape: 'rect-filled',
    label: 'Rectangle',
    preview: (
      <svg width="48" height="32" viewBox="0 0 48 32">
        <rect x="0" y="0" width="48" height="32" fill="#1A1A1A" />
      </svg>
    ),
  },
]

export default function GraphicPicker({ onPick, onClose }: GraphicPickerProps) {
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose()
      }
    }
    // Small delay so the button click that opened us doesn't immediately close us
    const id = setTimeout(() => document.addEventListener('mousedown', handler), 50)
    return () => { clearTimeout(id); document.removeEventListener('mousedown', handler) }
  }, [onClose])

  return (
    <div
      ref={ref}
      className="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 z-50 bg-white border border-[#E8E8E8] rounded-xl shadow-elevated p-2 animate-slide-down"
      style={{ minWidth: 200 }}
    >
      <p className="text-[10px] font-semibold text-[#9E9E9E] tracking-widest uppercase px-2 pb-1.5">
        Graphics
      </p>
      <div className="grid grid-cols-2 gap-1">
        {SHAPES.map(({ shape, label, preview }) => (
          <button
            key={shape}
            onClick={() => { onPick(shape); onClose() }}
            className="flex flex-col items-center gap-1.5 px-3 py-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors duration-100 group"
          >
            <div className="flex items-center justify-center h-8">{preview}</div>
            <span className="text-[11px] text-[#6B6B6B] group-hover:text-[#1A1A1A] transition-colors">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
