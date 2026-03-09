'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Mic, MicOff, Edit3 } from 'lucide-react'
import type { TranscriptEntry } from '@/lib/types'

interface Props {
  onEntry: (entry: TranscriptEntry) => void
}

// Extend the Web Speech API types (not in default TS lib)
interface ISpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  onresult: ((event: ISpeechRecognitionEvent) => void) | null
  onerror: ((event: Event) => void) | null
  onend: (() => void) | null
}

interface ISpeechRecognitionResult {
  readonly isFinal: boolean
  readonly length: number
  [index: number]: { transcript: string }
}

interface ISpeechRecognitionEvent extends Event {
  readonly resultIndex: number
  readonly results: ISpeechRecognitionResult[] & { length: number }
}

interface ISpeechRecognitionConstructor {
  new (): ISpeechRecognition
}

declare global {
  interface Window {
    SpeechRecognition: ISpeechRecognitionConstructor
    webkitSpeechRecognition: ISpeechRecognitionConstructor
  }
}

export default function SpeechCapture({ onEntry }: Props) {
  const [isListening, setIsListening] = useState(false)
  const [interimText, setInterimText] = useState('')
  const [manualText, setManualText] = useState('')
  const [speaker, setSpeaker] = useState<'coach' | 'mentee'>('mentee')
  const [mode, setMode] = useState<'voice' | 'manual'>('voice')
  const recognitionRef = useRef<ISpeechRecognition | null>(null)
  const silenceTimer = useRef<NodeJS.Timeout | null>(null)

  const commitEntry = useCallback((text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    onEntry({
      id: crypto.randomUUID(),
      speaker,
      text: trimmed,
      timestamp: Date.now(),
    })
  }, [speaker, onEntry])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
    setInterimText('')
  }, [])

  const startListening = useCallback(() => {
    const SR: ISpeechRecognitionConstructor | undefined =
      window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      setMode('manual')
      return
    }

    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'vi-VN' // default; coach can toggle

    recognition.onresult = (event: ISpeechRecognitionEvent) => {
      let interim = ''
      let final = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          final += result[0].transcript
        } else {
          interim += result[0].transcript
        }
      }

      setInterimText(interim)

      if (final) {
        commitEntry(final)
        setInterimText('')
        // Reset silence timer
        if (silenceTimer.current) clearTimeout(silenceTimer.current)
      }
    }

    recognition.onerror = () => stopListening()
    recognition.onend = () => setIsListening(false)

    recognitionRef.current = recognition
    recognition.start()
    setIsListening(true)
  }, [commitEntry, stopListening])

  // Cleanup on unmount
  useEffect(() => () => recognitionRef.current?.stop(), [])

  function submitManual() {
    if (!manualText.trim()) return
    commitEntry(manualText)
    setManualText('')
  }

  const LANG_OPTIONS = [
    { label: 'VI', value: 'vi-VN' },
    { label: 'EN', value: 'en-US' },
  ]

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
      {/* Speaker + mode toggle */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1">
          {(['mentee', 'coach'] as const).map(s => (
            <button
              key={s}
              onClick={() => setSpeaker(s)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                speaker === s
                  ? s === 'mentee' ? 'bg-violet-600 text-white' : 'bg-teal-700 text-white'
                  : 'bg-gray-800 text-gray-500 hover:text-gray-300'
              }`}
            >
              {s === 'mentee' ? 'Mentee' : 'Coach'}
            </button>
          ))}
        </div>

        <div className="flex gap-1">
          <button
            onClick={() => setMode('voice')}
            className={`px-2.5 py-1 rounded-lg text-xs transition ${mode === 'voice' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <Mic className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setMode('manual')}
            className={`px-2.5 py-1 rounded-lg text-xs transition ${mode === 'manual' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Voice mode */}
      {mode === 'voice' && (
        <div className="space-y-2">
          <button
            onClick={isListening ? stopListening : startListening}
            className={`w-full py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition ${
              isListening
                ? 'bg-red-900/40 text-red-400 border border-red-800 hover:bg-red-900/60'
                : 'bg-gray-800 text-gray-300 border border-gray-700 hover:bg-gray-700'
            }`}
          >
            {isListening ? (
              <>
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                Listening — tap to stop
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                Tap to capture speech
              </>
            )}
          </button>
          {interimText && (
            <p className="text-xs text-gray-500 italic px-1 truncate">{interimText}</p>
          )}
        </div>
      )}

      {/* Manual mode */}
      {mode === 'manual' && (
        <div className="flex gap-2">
          <input
            type="text"
            value={manualText}
            onChange={e => setManualText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submitManual()}
            placeholder="Type what was said…"
            className="flex-1 px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition"
          />
          <button
            onClick={submitManual}
            disabled={!manualText.trim()}
            className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm transition"
          >
            Add
          </button>
        </div>
      )}
    </div>
  )
}
