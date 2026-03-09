'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Clock, Square, ExternalLink } from 'lucide-react'
import GROWTracker from '@/components/GROWTracker'
import SpeechCapture from '@/components/SpeechCapture'
import TranscriptPanel from '@/components/TranscriptPanel'
import AIPanel from '@/components/AIPanel'
import SessionSummary from '@/components/SessionSummary'
import type { SessionState, TranscriptEntry, AIAnalysis, GROWPhase } from '@/lib/types'

export default function SessionPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [session, setSession] = useState<SessionState | null>(null)
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [lastAnalyzedCount, setLastAnalyzedCount] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [showSummary, setShowSummary] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Load session from sessionStorage
  useEffect(() => {
    const raw = sessionStorage.getItem(`session:${id}`)
    if (!raw) { router.replace('/'); return }
    setSession(JSON.parse(raw))
  }, [id, router])

  // Elapsed timer
  useEffect(() => {
    if (!session) return
    timerRef.current = setInterval(() => {
      setElapsed(Date.now() - session.startedAt)
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [session?.startedAt])

  function formatElapsed(ms: number) {
    const m = Math.floor(ms / 60000)
    const s = Math.floor((ms % 60000) / 1000)
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  function addEntry(entry: TranscriptEntry) {
    setSession(prev => {
      if (!prev) return prev
      return { ...prev, transcript: [...prev.transcript, entry] }
    })
  }

  function deleteEntry(entryId: string) {
    setSession(prev => {
      if (!prev) return prev
      return { ...prev, transcript: prev.transcript.filter(e => e.id !== entryId) }
    })
  }

  function setPhase(phase: GROWPhase) {
    setSession(prev => prev ? { ...prev, phase } : prev)
  }

  const analyze = useCallback(async () => {
    if (!session || isAnalyzing) return
    setIsAnalyzing(true)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          menteeName: session.menteeName,
          sessionGoal: session.sessionGoal,
          currentPhase: session.phase,
          transcript: session.transcript,
        }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setAnalysis(data)
      setLastAnalyzedCount(session.transcript.length)

      // Auto-advance phase if AI recommends it and it's the same phase
      if (data.currentPhase !== session.phase && data.phaseConfidence > 0.8) {
        setPhase(data.currentPhase)
      }
    } catch (err) {
      console.error('Analysis failed:', err)
    } finally {
      setIsAnalyzing(false)
    }
  }, [session, isAnalyzing])

  // Auto-analyze after 3 new entries
  useEffect(() => {
    if (!session) return
    const newCount = session.transcript.length - lastAnalyzedCount
    if (newCount >= 3 && !isAnalyzing) {
      analyze()
    }
  }, [session?.transcript.length])

  if (!session) return null

  const menteeViewUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/session/${id}/mentee`

  return (
    <div className="h-screen flex flex-col bg-gray-950 overflow-hidden">
      {/* Top bar */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-gray-800 flex-shrink-0">
        <div className="flex items-center gap-3">
          <GROWTracker
            currentPhase={session.phase}
            onPhaseChange={setPhase}
            readyToAdvance={analysis?.readyToAdvance}
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-gray-500 text-xs">
            <Clock className="w-3.5 h-3.5" />
            <span className="font-mono">{formatElapsed(elapsed)}</span>
          </div>

          <a
            href={menteeViewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 text-xs transition"
          >
            <ExternalLink className="w-3 h-3" />
            Mentee view
          </a>

          <button
            onClick={() => setShowSummary(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-900/30 hover:bg-red-900/50 text-red-400 border border-red-900/50 text-xs transition"
          >
            <Square className="w-3 h-3 fill-current" />
            End session
          </button>
        </div>
      </header>

      {/* Mentee name strip */}
      <div className="px-4 py-2 border-b border-gray-800/50 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-violet-700 flex items-center justify-center text-xs font-bold text-white">
            {session.menteeName[0].toUpperCase()}
          </div>
          <div>
            <span className="text-white text-sm font-medium">{session.menteeName}</span>
            <span className="text-gray-600 text-xs ml-2">· {session.sessionGoal}</span>
          </div>
        </div>
      </div>

      {/* Main layout — two column */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: transcript + input */}
        <div className="flex flex-col w-[52%] border-r border-gray-800 overflow-hidden">
          <div className="flex-1 flex flex-col p-3 gap-3 overflow-hidden">
            <TranscriptPanel entries={session.transcript} onDelete={deleteEntry} />
          </div>
          <div className="p-3 border-t border-gray-800 flex-shrink-0">
            <SpeechCapture onEntry={addEntry} />
          </div>
        </div>

        {/* Right: AI panel */}
        <div className="flex-1 flex flex-col p-3 overflow-hidden">
          <AIPanel
            analysis={analysis}
            isLoading={isAnalyzing}
            onAnalyze={analyze}
            lastAnalyzedCount={lastAnalyzedCount}
            transcriptCount={session.transcript.length}
          />
        </div>
      </div>

      {/* Session summary modal */}
      {showSummary && (
        <SessionSummary
          menteeName={session.menteeName}
          sessionGoal={session.sessionGoal}
          transcript={session.transcript}
          durationMs={elapsed}
          onClose={() => setShowSummary(false)}
        />
      )}
    </div>
  )
}
