'use client'

import type { GROWPhase } from '@/lib/types'

const PHASES: GROWPhase[] = ['Goal', 'Reality', 'Options', 'Will']

const PHASE_COLORS: Record<GROWPhase, string> = {
  Goal:    'bg-indigo-600 text-white border-indigo-500',
  Reality: 'bg-amber-500 text-white border-amber-400',
  Options: 'bg-emerald-600 text-white border-emerald-500',
  Will:    'bg-blue-600 text-white border-blue-500',
}

const PHASE_INACTIVE = 'bg-gray-800 text-gray-500 border-gray-700'

const PHASE_DOT: Record<GROWPhase, string> = {
  Goal:    'bg-indigo-500',
  Reality: 'bg-amber-500',
  Options: 'bg-emerald-500',
  Will:    'bg-blue-500',
}

interface Props {
  currentPhase: GROWPhase
  onPhaseChange: (phase: GROWPhase) => void
  readyToAdvance?: boolean
}

export default function GROWTracker({ currentPhase, onPhaseChange, readyToAdvance }: Props) {
  const currentIndex = PHASES.indexOf(currentPhase)

  return (
    <div className="flex items-center gap-1">
      {PHASES.map((phase, i) => {
        const isActive = phase === currentPhase
        const isPast = i < currentIndex

        return (
          <button
            key={phase}
            onClick={() => onPhaseChange(phase)}
            className={`
              relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all
              ${isActive ? PHASE_COLORS[phase] : isPast ? 'bg-gray-800 text-gray-400 border-gray-700 opacity-70' : PHASE_INACTIVE}
              hover:opacity-90
            `}
          >
            {isActive && readyToAdvance && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-gray-900 animate-pulse" />
            )}
            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-white' : isPast ? 'bg-gray-500' : 'bg-gray-600'}`} />
            {phase}
          </button>
        )
      })}
    </div>
  )
}
