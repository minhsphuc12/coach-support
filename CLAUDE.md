# Coach Copilot — CLAUDE.md

AI-powered coaching assistant for professional coaches running 1:1 sessions over video call.
The coach uses the app alongside the call; the mentee sees nothing.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 — use `@import "tailwindcss"` syntax; postcss plugin is `@tailwindcss/postcss` |
| AI SDK | `@anthropic-ai/sdk` ^0.78.0 |
| Icons | `lucide-react` |
| Storage | `sessionStorage` (browser-only, no DB yet) |
| AI model | `claude-sonnet-4-6` |

## File Structure

```
coach-support/
├── app/
│   ├── globals.css                   # Tailwind v4 import
│   ├── layout.tsx                    # Root layout (Inter font, dark bg)
│   ├── page.tsx                      # Landing: session setup form
│   ├── api/
│   │   ├── analyze/route.ts          # POST: GROW analysis via Claude
│   │   └── summary/route.ts          # POST: end-of-session summary via Claude
│   └── session/[id]/
│       ├── page.tsx                  # Coach live dashboard
│       └── mentee/page.tsx           # Mentee view (clock only)
├── components/
│   ├── GROWTracker.tsx               # Phase tabs (G/R/O/W) in header
│   ├── SpeechCapture.tsx             # Voice (Web Speech API) + manual input + speaker toggle
│   ├── TranscriptPanel.tsx           # Chat-style transcript (mentee left, coach right)
│   ├── AIPanel.tsx                   # AI recommendations panel
│   └── SessionSummary.tsx            # End-of-session modal + copy/download export
└── lib/
    ├── types.ts                      # Core types: GROWPhase, TranscriptEntry, SessionState, AIAnalysis
    ├── claude.ts                     # Anthropic SDK wrapper
    └── prompts.ts                    # GROW prompt builders + question banks
```

## Core Concepts

### GROW Framework
Phases: `Goal → Reality → Options → Will`
- AI detects current phase from transcript and auto-advances when confidence > 80%
- Coach can also manually switch phases via the header tabs

### Session State
- Stored in `sessionStorage` under key `session:{uuid}`
- Never persisted to a database (by design for MVP)
- Passed on each API call — routes are stateless

### Auto-Analysis
- Triggers automatically every **3 new transcript entries**
- Coach can also trigger manually via "Analyze" button in AIPanel

### API Response Shapes

**`POST /api/analyze`** returns:
```json
{
  "currentPhase": "Goal|Reality|Options|Will",
  "phaseConfidence": 0.0,
  "summary": "2-3 sentences of what's been uncovered",
  "suggestedQuestions": ["Q1", "Q2", "Q3"],
  "insight": "one sharp observation — limiting belief, emotional pattern, assumption",
  "readyToAdvance": true,
  "warningSignal": "string or null"
}
```

**`POST /api/summary`** returns:
```json
{
  "headline": "one sentence capturing session essence",
  "goalClarified": "what goal was established",
  "keyInsights": ["insight 1", "insight 2"],
  "optionsExplored": ["option 1"],
  "commitments": ["action with timeframe"],
  "coachingMoments": "what worked well",
  "suggestedNextSession": "what to explore next time"
}
```

## Key Decisions

- **Language default**: `vi-VN` (Vietnamese) — target users are Vietnamese coaches; English toggle available
- **Speaker attribution**: manual toggle (Mentee / Coach) — avoids speaker diarization complexity
- **All Claude calls are server-side** — API key never exposed to browser
- **Mentee privacy**: mentee route `/session/[id]/mentee` shows only a clock — safe to screen-share

## Tailwind v4 Gotchas

- Use `@import "tailwindcss"` in CSS (not `@tailwind base/components/utilities`)
- `postcss.config.js` must use `'@tailwindcss/postcss': {}` (not `tailwindcss: {}`)
- Custom color tokens in `tailwind.config.ts` work the same as v3

## Running Locally

```bash
cp .env.example .env.local   # add ANTHROPIC_API_KEY=sk-ant-...
npm install
npm run dev                  # → http://localhost:3000
```

## Planned Work (not yet built)

**Near-term**
- Wire language toggle to Web Speech API lang param mid-session
- Auto-analyze on silence (N seconds with no new entries)
- Persistent mentee profiles (PostgreSQL / Supabase)
- Session history — browse past transcripts and summaries
- Coach login / auth

**Medium-term**
- Cross-session AI context — reference patterns from prior sessions
- Coach scratchpad — private notes panel during session
- GROW question bank UI — browse questions per phase without waiting for AI
- Mobile-optimized layout (compact single-column for phone/tablet)
- Mentee emotional state tracker (energy/resistance trend over session arc)

**Long-term**
- Deepgram / AssemblyAI for hands-free audio transcription
- Meeting bot (auto-join Zoom/Meet/Teams)
- Mentee post-session email summary
- Coach analytics dashboard (cross-session trends)
- Team / org accounts, custom frameworks (OSKAR, CLEAR, etc.)
