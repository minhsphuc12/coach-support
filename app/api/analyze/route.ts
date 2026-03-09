import { NextRequest, NextResponse } from 'next/server'
import { analyzeSession } from '@/lib/claude'
import { buildAnalysisPrompt } from '@/lib/prompts'
import type { GROWPhase, TranscriptEntry } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const { menteeName, sessionGoal, currentPhase, transcript } = await req.json() as {
      menteeName: string
      sessionGoal: string
      currentPhase: GROWPhase
      transcript: TranscriptEntry[]
    }

    const prompt = buildAnalysisPrompt(menteeName, sessionGoal, currentPhase, transcript)
    const raw = await analyzeSession(prompt)

    // Strip markdown fences if model adds them
    const json = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
    const analysis = JSON.parse(json)

    return NextResponse.json(analysis)
  } catch (err) {
    console.error('Analyze error:', err)
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
  }
}
