'use client'

import { useState } from 'react'
import { Loader2, Download, Target, Lightbulb, CheckSquare, Zap, ArrowRight } from 'lucide-react'
import type { TranscriptEntry } from '@/lib/types'

interface Summary {
  headline: string
  goalClarified: string
  keyInsights: string[]
  optionsExplored: string[]
  commitments: string[]
  coachingMoments: string
  suggestedNextSession: string
}

interface Props {
  menteeName: string
  sessionGoal: string
  transcript: TranscriptEntry[]
  durationMs: number
  onClose: () => void
}

export default function SessionSummary({ menteeName, sessionGoal, transcript, durationMs, onClose }: Props) {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function generate() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ menteeName, sessionGoal, transcript }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setSummary(data)
    } catch {
      setError('Failed to generate summary. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function formatDuration(ms: number) {
    const minutes = Math.floor(ms / 60000)
    return `${minutes} min`
  }

  function exportText() {
    if (!summary) return
    const text = `COACHING SESSION SUMMARY
Mentee: ${menteeName}
Session focus: ${sessionGoal}
Duration: ${formatDuration(durationMs)}

${summary.headline}

GOAL CLARIFIED
${summary.goalClarified}

KEY INSIGHTS
${summary.keyInsights.map((i, n) => `${n + 1}. ${i}`).join('\n')}

OPTIONS EXPLORED
${summary.optionsExplored.map((o, n) => `${n + 1}. ${o}`).join('\n')}

COMMITMENTS
${summary.commitments.map((c, n) => `${n + 1}. ${c}`).join('\n')}

COACHING MOMENTS
${summary.coachingMoments}

NEXT SESSION
${summary.suggestedNextSession}
`
    const blob = new Blob([text], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `coaching-${menteeName.toLowerCase().replace(/\s/g, '-')}-${new Date().toISOString().slice(0, 10)}.txt`
    a.click()
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-800">
          <div>
            <h2 className="text-white font-semibold">Session complete</h2>
            <p className="text-gray-500 text-xs mt-0.5">{menteeName} · {formatDuration(durationMs)}</p>
          </div>
          <div className="flex gap-2">
            {summary && (
              <button
                onClick={exportText}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs transition"
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </button>
            )}
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-gray-500 hover:text-gray-300 text-xs transition"
            >
              Close
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-5">
          {!summary && !loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-900/50 border border-indigo-800 flex items-center justify-center">
                <Zap className="w-7 h-7 text-indigo-400" />
              </div>
              <div>
                <p className="text-white font-medium mb-1">Generate session summary</p>
                <p className="text-gray-500 text-sm">
                  AI will synthesize the full session — insights, commitments, and next steps.
                </p>
              </div>
              <button
                onClick={generate}
                className="mt-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition"
              >
                Generate summary
              </button>
              {error && <p className="text-red-400 text-xs">{error}</p>}
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center py-20 gap-3 text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">Generating summary…</span>
            </div>
          )}

          {summary && (
            <div className="space-y-5">
              {/* Headline */}
              <div className="bg-indigo-950/40 border border-indigo-800/50 rounded-xl p-4">
                <p className="text-indigo-200 font-medium leading-relaxed">{summary.headline}</p>
              </div>

              <Section icon={<Target className="w-4 h-4" />} title="Goal clarified">
                <p className="text-gray-300 text-sm leading-relaxed">{summary.goalClarified}</p>
              </Section>

              <Section icon={<Lightbulb className="w-4 h-4" />} title="Key insights">
                <ul className="space-y-1.5">
                  {summary.keyInsights.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className="text-indigo-400 font-bold mt-0.5 text-xs">{i + 1}</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Section>

              <Section icon={<Zap className="w-4 h-4" />} title="Options explored">
                <ul className="space-y-1.5">
                  {summary.optionsExplored.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className="text-emerald-400 mt-1">·</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Section>

              <Section icon={<CheckSquare className="w-4 h-4" />} title="Commitments">
                <ul className="space-y-1.5">
                  {summary.commitments.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className="text-blue-400 mt-1">□</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Section>

              <Section icon={<ArrowRight className="w-4 h-4" />} title="Next session">
                <p className="text-gray-300 text-sm leading-relaxed">{summary.suggestedNextSession}</p>
              </Section>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-gray-800/50 border border-gray-800 rounded-xl p-4 space-y-2.5">
      <div className="flex items-center gap-2 text-gray-400">
        {icon}
        <p className="text-xs uppercase tracking-wider font-semibold">{title}</p>
      </div>
      {children}
    </div>
  )
}
