'use client'

import { useEffect, useRef } from 'react'
import type { TranscriptEntry } from '@/lib/types'

interface Props {
  entries: TranscriptEntry[]
  onDelete: (id: string) => void
}

function formatTime(ms: number): string {
  const totalSeconds = Math.floor((Date.now() - ms) / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return minutes > 0 ? `${minutes}m ago` : `${seconds}s ago`
}

export default function TranscriptPanel({ entries, onDelete }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [entries.length])

  if (entries.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-center p-8">
        <div>
          <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center mx-auto mb-3">
            <span className="text-lg">💬</span>
          </div>
          <p className="text-gray-600 text-sm">Transcript will appear here</p>
          <p className="text-gray-700 text-xs mt-1">Use voice or manual input below</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin space-y-2 pr-1">
      {entries.map(entry => (
        <div
          key={entry.id}
          className={`group flex gap-2 ${entry.speaker === 'coach' ? 'flex-row-reverse' : ''}`}
        >
          <div className={`flex-1 max-w-[85%] ${entry.speaker === 'coach' ? 'ml-auto' : ''}`}>
            <div
              className={`px-3 py-2 rounded-xl text-sm leading-relaxed ${
                entry.speaker === 'mentee'
                  ? 'bg-gray-800 text-gray-200 rounded-tl-none'
                  : 'bg-teal-900/50 text-teal-100 rounded-tr-none border border-teal-800/50'
              }`}
            >
              {entry.text}
            </div>
            <div className={`flex items-center gap-1.5 mt-0.5 px-1 ${entry.speaker === 'coach' ? 'justify-end' : ''}`}>
              <span className="text-[10px] text-gray-700">
                {entry.speaker === 'mentee' ? 'Mentee' : 'Coach'} · {formatTime(entry.timestamp)}
              </span>
              <button
                onClick={() => onDelete(entry.id)}
                className="opacity-0 group-hover:opacity-100 text-[10px] text-gray-700 hover:text-red-500 transition"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  )
}
