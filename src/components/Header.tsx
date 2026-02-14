'use client'

import { useState } from 'react'
import { Type, Image as ImageIcon, Link2, MousePointer, Shapes } from 'lucide-react'
import { useApp } from '@/hooks/useAppState'
import type { ToolMode } from '@/actions/types'
import { cn } from '@/actions/lib/utils'
import GraphicPicker from '@/components/GraphicPicker'

const tools: { mode: ToolMode; icon: React.ReactNode; label: string }[] = [
  { mode: 'select',  icon: <MousePointer size={15} />, label: 'Select' },
  { mode: 'text',    icon: <Type size={15} />,          label: 'Text box' },
  { mode: 'image',   icon: <ImageIcon size={15} />,     label: 'Image box' },
  { mode: 'graphic', icon: <Shapes size={15} />,        label: 'Graphics' },
  { mode: 'link',    icon: <Link2 size={15} />,         label: 'Link boxes' },
]

interface HeaderProps {
  onGraphicPick?: (shape: GraphicShape) => void
}

export default function Header({ onGraphicPick }: HeaderProps) {
  const { state, setTool } = useApp()
  const [pickerOpen, setPickerOpen] = useState(false)

  const handleToolClick = (mode: ToolMode) => {
    setTool(mode)
    if (mode === 'graphic') {
      setPickerOpen(prev => !prev)
    } else {
      setPickerOpen(false)
    }
  }

  const handlePick = (shape: GraphicShape) => {
    onGraphicPick?.(shape)
    setPickerOpen(false)
    // Stay in graphic mode so user can place multiple; switch back to select after placement
    setTool('select')
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E8E8E8]" style={{ height: 56 }}>
      <div className="h-full flex items-center px-5 gap-4">

        {/* Left spacer */}
        <div className="flex-1" />

        {/* Center: title + tools */}
        <div className="flex flex-col items-center gap-0 absolute left-1/2 -translate-x-1/2">
          <span
            className="text-[15px] tracking-tight font-semibold text-[#1A1A1A] leading-none mb-0.5"
            style={{ fontFamily: 'var(--font-syne)' }}
          >
            Resume Sync
          </span>

          {/* Tools bar */}
          <div className="relative flex items-center gap-0.5 bg-[#F5F5F5] rounded-lg p-0.5">
            {tools.map(tool => (
              <button
                key={tool.mode}
                title={tool.label}
                onClick={() => handleToolClick(tool.mode)}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-150',
                  state.toolMode === tool.mode
                    ? 'bg-white text-[#1A1A1A] shadow-soft'
                    : 'text-[#6B6B6B] hover:text-[#1A1A1A] hover:bg-white/60'
                )}
              >
                {tool.icon}
                <span className="hidden sm:inline">{tool.label}</span>
              </button>
            ))}

            {/* Graphic picker dropdown */}
            {pickerOpen && (
              <GraphicPicker
                onPick={handlePick}
                onClose={() => setPickerOpen(false)}
              />
            )}
          </div>
        </div>

        {/* Right: profile avatar */}
        <div className="flex-1 flex justify-end">
          <button
            className="w-8 h-8 rounded-full bg-[#E8E8E8] overflow-hidden border-2 border-white shadow-soft hover:shadow-card transition-shadow duration-150 flex items-center justify-center"
            title="Profile"
          >
            <span className="text-[11px] font-semibold text-[#6B6B6B]">U</span>
          </button>
        </div>
      </div>
    </header>
  )
}
