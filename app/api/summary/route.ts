import { NextRequest, NextResponse } from 'next/server'
import { summarizeSession } from '@/lib/claude'
import { buildSummaryPrompt } from '@/lib/prompts'
import type { TranscriptEntry } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const { menteeName, sessionGoal, transcript } = await req.json() as {
      menteeName: string
      sessionGoal: string
      transcript: TranscriptEntry[]
    }

    const prompt = buildSummaryPrompt(menteeName, sessionGoal, transcript)
    const raw = await summarizeSession(prompt)

    const json = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
    const summary = JSON.parse(json)

    return NextResponse.json(summary)
  } catch (err) {
    console.error('Summary error:', err)
    return NextResponse.json({ error: 'Summary failed' }, { status: 500 })
  }
}
