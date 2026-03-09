export type GROWPhase = 'Goal' | 'Reality' | 'Options' | 'Will'

export interface TranscriptEntry {
  id: string
  speaker: 'coach' | 'mentee'
  text: string
  timestamp: number
}

export interface SessionState {
  id: string
  menteeName: string
  sessionGoal: string
  phase: GROWPhase
  transcript: TranscriptEntry[]
  startedAt: number
}

export interface AIAnalysis {
  currentPhase: GROWPhase
  phaseConfidence: number          // 0-1
  summary: string                  // brief summary of what's been discussed
  suggestedQuestions: string[]     // 2-3 powerful questions for this moment
  insight: string                  // one key observation about the mentee
  readyToAdvance: boolean          // suggest moving to next GROW phase
  warningSignal?: string           // e.g. "mentee seems stuck", "conversation is circular"
}
