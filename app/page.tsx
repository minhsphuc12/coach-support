'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sparkles, User, Target, ArrowRight } from 'lucide-react'

export default function Home() {
  const router = useRouter()
  const [menteeName, setMenteeName] = useState('')
  const [sessionGoal, setSessionGoal] = useState('')
  const [loading, setLoading] = useState(false)

  function startSession() {
    if (!menteeName.trim() || !sessionGoal.trim()) return
    setLoading(true)
    const id = crypto.randomUUID()
    // Pass session config via sessionStorage so URL stays clean
    sessionStorage.setItem(`session:${id}`, JSON.stringify({
      id,
      menteeName: menteeName.trim(),
      sessionGoal: sessionGoal.trim(),
      phase: 'Goal',
      transcript: [],
      startedAt: Date.now(),
    }))
    router.push(`/session/${id}`)
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-white">Coach Copilot</h1>
            <p className="text-xs text-gray-500">GROW framework · Real-time AI support</p>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              <User className="inline w-4 h-4 mr-1.5 -mt-0.5" />
              Mentee name
            </label>
            <input
              type="text"
              value={menteeName}
              onChange={e => setMenteeName(e.target.value)}
              placeholder="e.g. Minh Anh"
              className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              <Target className="inline w-4 h-4 mr-1.5 -mt-0.5" />
              Session focus
            </label>
            <textarea
              value={sessionGoal}
              onChange={e => setSessionGoal(e.target.value)}
              placeholder="What is the mentee bringing to this session? e.g. 'Struggling to make a career change decision after 5 years in same role'"
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition resize-none"
            />
          </div>

          <button
            onClick={startSession}
            disabled={!menteeName.trim() || !sessionGoal.trim() || loading}
            className="w-full py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium flex items-center justify-center gap-2 transition"
          >
            {loading ? 'Starting...' : 'Start coaching session'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-gray-600">
          AI coaching assistant — visible only to you
        </p>
      </div>
    </main>
  )
}
