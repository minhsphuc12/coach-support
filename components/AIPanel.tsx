'use client'

import { useState } from 'react'
import { Sparkles, ChevronRight, AlertTriangle, CheckCircle2, Loader2, Brain } from 'lucide-react'
import type { AIAnalysis, GROWPhase } from '@/lib/types'

const PHASE_ACCENT: Record<GROWPhase, string> = {
  Goal:    'text-indigo-400 border-indigo-800',
  Reality: 'text-amber-400 border-amber-800',
  Options: 'text-emerald-400 border-emerald-800',
  Will:    'text-blue-400 border-blue-800',
}

interface Props {
  analysis: AIAnalysis | null
  isLoading: boolean
  onAnalyze: () => void
  lastAnalyzedCount: number
  transcriptCount: number
}

export default function AIPanel({ analysis, isLoading, onAnalyze, lastAnalyzedCount, transcriptCount }: Props) {
  const [copiedQuestion, setCopiedQuestion] = useState<string | null>(null)
  const newEntries = transcriptCount - lastAnalyzedCount

  function copyQuestion(q: string) {
    navigator.clipboard.writeText(q)
    setCopiedQuestion(q)
    setTimeout(() => setCopiedQuestion(null), 1500)
  }

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Analyze button */}
      <button
        onClick={onAnalyze}
        disabled={isLoading || transcriptCount === 0}
        className={`w-full py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition ${
          newEntries > 0 && !isLoading
            ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
            : 'bg-gray-800 text-gray-500 disabled:opacity-40'
        }`}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Analyzing…
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            {newEntries > 0 ? `Analyze (${newEntries} new)` : 'Analyze session'}
          </>
        )}
      </button>

      {!analysis && !isLoading && (
        <div className="flex-1 flex items-center justify-center text-center p-6">
          <div>
            <Brain className="w-8 h-8 text-gray-700 mx-auto mb-2" />
            <p className="text-gray-600 text-xs">Add transcript entries then tap Analyze for AI coaching guidance</p>
          </div>
        </div>
      )}

      {analysis && (
        <div className="flex-1 overflow-y-auto scrollbar-thin space-y-3">
          {/* Warning signal */}
          {analysis.warningSignal && (
            <div className="flex items-start gap-2.5 bg-amber-950/50 border border-amber-800/50 rounded-xl p-3">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-amber-200 text-xs leading-relaxed">{analysis.warningSignal}</p>
            </div>
          )}

          {/* Phase advance prompt */}
          {analysis.readyToAdvance && (
            <div className="flex items-center gap-2 bg-green-950/50 border border-green-800/50 rounded-xl p-3">
              <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
              <p className="text-green-300 text-xs">Ready to advance to next GROW phase</p>
            </div>
          )}

          {/* Summary */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-3 space-y-1">
            <p className="text-[10px] text-gray-600 uppercase tracking-wider font-semibold">Session so far</p>
            <p className="text-gray-300 text-xs leading-relaxed">{analysis.summary}</p>
          </div>

          {/* Key insight */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-3 space-y-1">
            <p className="text-[10px] text-gray-600 uppercase tracking-wider font-semibold">Key insight</p>
            <p className="text-gray-200 text-xs leading-relaxed font-medium">{analysis.insight}</p>
          </div>

          {/* Suggested questions */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-3 space-y-2">
            <p className="text-[10px] text-gray-600 uppercase tracking-wider font-semibold">Ask next</p>
            <div className="space-y-2">
              {analysis.suggestedQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => copyQuestion(q)}
                  className={`w-full text-left group flex items-start gap-2 p-2.5 rounded-lg border transition ${
                    copiedQuestion === q
                      ? 'bg-green-900/30 border-green-800 text-green-300'
                      : 'bg-gray-800/50 border-gray-700/50 text-gray-300 hover:border-indigo-700 hover:bg-gray-800'
                  }`}
                >
                  <ChevronRight className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-gray-600 group-hover:text-indigo-400 transition" />
                  <span className="text-xs leading-relaxed">
                    {copiedQuestion === q ? '✓ Copied!' : q}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
