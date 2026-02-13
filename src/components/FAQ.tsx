'use client'

import { useState } from 'react'
import { HelpCircle, X } from 'lucide-react'

const faqs = [
  {
    q: 'How does syncing work?',
    a: 'The left panel is your master template. Any section you drag from the template to a resume becomes linked — changes to the template box propagate to all linked copies automatically.',
  },
  {
    q: 'How do I link a section to a resume?',
    a: 'Drag a box from the template panel on the left and drop it onto any resume. A chain-link icon indicates the box is linked.',
  },
  {
    q: 'What happens if I edit a linked box inside a resume?',
    a: 'Editing content in a resume\'s linked box will unlink it from the template — it becomes independent. Deleting it only removes it from that resume, not the template.',
  },
  {
    q: 'How do I delete a template section from all resumes?',
    a: 'Click the × on the template box. This removes the section from every resume that has a linked copy.',
  },
  {
    q: 'How do I see which resumes share a template section?',
    a: 'Click on any template box. All resumes containing the linked copy will glow with a blue ring.',
  },
  {
    q: 'Can I manually link two existing boxes?',
    a: 'Select two boxes and activate the link tool in the toolbar to join them into a link group.',
  },
]

export default function FAQ() {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 w-9 h-9 rounded-full bg-white border border-[#E8E8E8] shadow-card flex items-center justify-center text-[#9E9E9E] hover:text-[#3B82F6] hover:border-[#BFDBFE] hover:shadow-elevated transition-all duration-150"
        title="FAQ"
      >
        <HelpCircle size={17} />
      </button>

      {/* Modal backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-elevated w-full max-w-lg max-h-[80vh] flex flex-col animate-scale-in"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-[#E8E8E8]">
              <h2 className="text-[15px] font-semibold text-[#1A1A1A]" style={{ fontFamily: 'var(--font-syne)' }}>
                Frequently Asked Questions
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="w-7 h-7 flex items-center justify-center rounded-md text-[#9E9E9E] hover:text-[#1A1A1A] hover:bg-[#F5F5F5] transition-colors"
              >
                <X size={15} />
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto px-6 py-4 space-y-4">
              {faqs.map((faq, i) => (
                <div key={i}>
                  <p className="text-[13px] font-semibold text-[#1A1A1A] mb-1">{faq.q}</p>
                  <p className="text-[13px] text-[#6B6B6B] leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
