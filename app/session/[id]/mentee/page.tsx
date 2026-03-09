'use client'

import { useState, useEffect } from 'react'

// Mentee sees: just a clean, professional-looking holding page
// Nothing about AI, coaching tools, or session analysis is visible
export default function MenteeView() {
  const [time, setTime] = useState('')

  useEffect(() => {
    function updateTime() {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }
    updateTime()
    const t = setInterval(updateTime, 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center mx-auto">
          <span className="text-2xl">🌱</span>
        </div>
        <p className="text-gray-400 text-lg font-light">Session in progress</p>
        <p className="text-gray-700 text-sm font-mono">{time}</p>
      </div>
    </div>
  )
}
