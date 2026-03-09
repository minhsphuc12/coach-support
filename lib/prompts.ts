import type { GROWPhase, TranscriptEntry } from './types'

export const GROW_DESCRIPTIONS: Record<GROWPhase, string> = {
  Goal:    'Establishing what the mentee wants to achieve — the specific, measurable outcome for this session.',
  Reality: 'Exploring the current situation — what is actually happening, what obstacles exist, what has been tried.',
  Options: 'Generating possible solutions and strategies — brainstorming without judgment, expanding possibilities.',
  Will:    'Committing to action — what will the mentee specifically do, by when, and how will they be accountable.',
}

export const GROW_QUESTIONS: Record<GROWPhase, string[]> = {
  Goal: [
    'What do you want to achieve from this conversation today?',
    'What would a successful outcome look like for you?',
    'How will you know when you\'ve achieved this goal?',
    'What is the most important thing you want to leave with today?',
    'If this session goes perfectly, what changes for you?',
  ],
  Reality: [
    'What is happening right now around this situation?',
    'What have you already tried?',
    'What is stopping you from achieving this already?',
    'On a scale of 1-10, where are you today relative to your goal?',
    'Who else is involved, and how are they responding?',
    'What resources do you currently have available?',
  ],
  Options: [
    'What could you do? List everything, even the wild ideas.',
    'What would you do if you knew you couldn\'t fail?',
    'What has worked in similar situations before?',
    'Who do you know who\'s solved something like this?',
    'What would you advise a close friend in this exact situation?',
    'What haven\'t you tried yet that might make a difference?',
  ],
  Will: [
    'Which of these options will you commit to?',
    'What will you do, and by when exactly?',
    'What might get in the way, and how will you handle that?',
    'On a scale of 1-10, how committed are you to this action?',
    'What support do you need to follow through?',
    'How will you hold yourself accountable?',
  ],
}

export function buildAnalysisPrompt(
  menteeName: string,
  sessionGoal: string,
  currentPhase: GROWPhase,
  transcript: TranscriptEntry[],
): string {
  const transcriptText = transcript
    .map(e => `[${e.speaker.toUpperCase()}]: ${e.text}`)
    .join('\n')

  return `You are an expert coaching assistant supporting a professional coach during a live GROW coaching session. Your job is to give the coach real-time, actionable guidance — quietly, in the background.

MENTEE NAME: ${menteeName}
SESSION GOAL: ${sessionGoal}
CURRENT GROW PHASE: ${currentPhase} — ${GROW_DESCRIPTIONS[currentPhase]}

TRANSCRIPT SO FAR:
${transcriptText || '(Session just started — no transcript yet)'}

---

Analyze the conversation and respond with a JSON object with this exact structure:
{
  "currentPhase": "<Goal|Reality|Options|Will>",
  "phaseConfidence": <0.0 to 1.0>,
  "summary": "<2-3 sentence summary of what has been uncovered so far>",
  "suggestedQuestions": ["<question 1>", "<question 2>", "<question 3>"],
  "insight": "<one sharp observation about what's really going on with the mentee — patterns, emotions, beliefs>",
  "readyToAdvance": <true|false>,
  "warningSignal": "<optional: flag if conversation is circular, mentee seems resistant, coach is giving advice instead of coaching, etc — or null>"
}

Rules:
- suggestedQuestions must be SPECIFIC to what the mentee actually said, not generic templates
- insight should surface what is BENEATH the surface — limiting beliefs, assumptions, emotional state
- readyToAdvance = true only when the current phase feels genuinely complete
- Be direct and coach-ready — the coach reads this mid-conversation, so be crisp
- Respond ONLY with valid JSON, no markdown fences`
}

export function buildSummaryPrompt(
  menteeName: string,
  sessionGoal: string,
  transcript: TranscriptEntry[],
): string {
  const transcriptText = transcript
    .map(e => `[${e.speaker.toUpperCase()}]: ${e.text}`)
    .join('\n')

  return `You are an expert coaching assistant. A GROW coaching session has just ended. Generate a structured session summary.

MENTEE NAME: ${menteeName}
SESSION GOAL: ${sessionGoal}

FULL TRANSCRIPT:
${transcriptText}

---

Respond with JSON:
{
  "headline": "<one sentence capturing the essence of the session>",
  "goalClarified": "<what goal was established>",
  "keyInsights": ["<insight 1>", "<insight 2>", "<insight 3>"],
  "optionsExplored": ["<option 1>", "<option 2>"],
  "commitments": ["<action 1 with timeframe>", "<action 2 with timeframe>"],
  "coachingMoments": "<what worked well in the coaching>",
  "suggestedNextSession": "<what to explore in the follow-up>"
}

Respond ONLY with valid JSON.`
}
