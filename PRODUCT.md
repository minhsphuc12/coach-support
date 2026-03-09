# Coach Copilot — Product Document

> Last updated: 2026-03-09

---

## 1. What This Is

**Coach Copilot** is an AI-powered assistant for professional coaches conducting 1:1 coaching sessions over video call.

- The **coach** uses the app on a phone, tablet, or second monitor alongside the call.
- The **mentee sees nothing** — the AI is completely invisible to them.
- The AI listens to the conversation (via the coach capturing speech) and gives the coach real-time guidance: suggested questions, insights, and GROW phase tracking.

---

## 2. Decisions Made

| Decision | Choice | Reason |
|---|---|---|
| Coaching framework | **GROW** (Goal → Reality → Options → Will) | Widely used, clear phases, maps well to AI state detection |
| Session context | Video call (Zoom / Meet / Teams) | Coach keeps app open alongside the call |
| Speech capture | Web Speech API + manual typing | Browser-native, free, works on all devices; manual fallback for mic conflicts |
| Speaker attribution | Manual toggle (Mentee / Coach) | Reliable; avoids speaker diarization complexity |
| History | Per-session only (sessionStorage) | Keeps MVP simple; persistent history is a planned upgrade |
| Deployment | Web-hosted | Coach accesses from any device, no install |
| Default language | **vi-VN (Vietnamese)** + English toggle | Target users are Vietnamese coaches |
| AI model | **claude-sonnet-4-6** | Best reasoning + speed balance |
| Mentee privacy | Mentee gets `/session/[id]/mentee` (clock only) | Can screen-share without leaking AI content |
| API key security | `.env.local` only, all Claude calls server-side | Never exposed to browser |

---

## 3. What Is Already Built

### Pages

| Route | Who sees it | What it does |
|---|---|---|
| `/` | Coach | Session setup: enter mentee name + session focus, then start |
| `/session/[id]` | Coach only | Live coaching dashboard |
| `/session/[id]/mentee` | Mentee (optional) | Clean holding page — just a clock |

### Session setup (landing page)
- Coach enters **mentee name** and **session focus** (a brief description of what the mentee is bringing).
- Session state is stored in `sessionStorage` under `session:{id}` with a UUID-based key.
- URL stays clean (`/session/{uuid}`) — no sensitive info in the query string.

### Coach live dashboard (`/session/[id]`)

**Header bar:**
- GROW phase tabs (Goal / Reality / Options / Will) — clickable to manually advance; glows when AI recommends advancing.
- Session timer (elapsed `MM:SS`).
- "Mentee view" link — opens `/session/[id]/mentee` in a new tab.
- "End session" button — opens summary modal.
- Mentee name strip shows mentee avatar initial, name, and session goal.

**Left column (52% width):**
- `TranscriptPanel` — chat-style live transcript, mentee entries on the left, coach on the right. Each entry can be deleted.
- `SpeechCapture` — voice capture via Web Speech API with continuous restart on silence; manual text input fallback; speaker toggle (Mentee / Coach); language toggle (vi-VN / en-US).

**Right column (48% width):**
- `AIPanel` — shows AI output from the last analysis:
  - Session summary (2-3 sentences of what's been uncovered)
  - Key insight (limiting beliefs, emotional patterns, assumptions — beneath the surface)
  - 3 suggested questions (specific to what was actually said, not generic templates)
  - Phase advance signal (shown when `readyToAdvance = true`)
  - Warning signal (e.g. "conversation is circular", "coach giving advice instead of coaching")
  - Manual "Analyze" button + progress indicator (how many new entries since last analysis)

**Auto-analysis trigger:**
- Fires automatically every **3 new transcript entries**.
- If AI detects phase shift with **>80% confidence**, phase auto-advances.

### Session summary modal
- Triggered by "End session".
- Calls `POST /api/summary` — Claude generates the full summary.
- Shows: headline, goal clarified, key insights, options explored, commitments (with timeframes), what worked well in the coaching, suggested next session topic.
- **Copy to clipboard** + **download as `.txt`** (date-stamped, mentee-named filename).

### API routes

| Endpoint | Input | Output |
|---|---|---|
| `POST /api/analyze` | menteeName, sessionGoal, currentPhase, transcript[] | AIAnalysis JSON |
| `POST /api/summary` | menteeName, sessionGoal, transcript[] | SessionSummary JSON |

**AI analysis response shape:**
```json
{
  "currentPhase": "Goal|Reality|Options|Will",
  "phaseConfidence": 0.0–1.0,
  "summary": "2-3 sentences of what's been uncovered so far",
  "suggestedQuestions": ["Q1 specific to what was said", "Q2", "Q3"],
  "insight": "one sharp observation — limiting belief, emotional state, pattern",
  "readyToAdvance": true | false,
  "warningSignal": "e.g. conversation is circular | null"
}
```

**Session summary response shape:**
```json
{
  "headline": "one sentence capturing the session essence",
  "goalClarified": "what goal was established",
  "keyInsights": ["insight 1", "insight 2", "insight 3"],
  "optionsExplored": ["option 1", "option 2"],
  "commitments": ["action with timeframe"],
  "coachingMoments": "what worked well in the coaching",
  "suggestedNextSession": "what to explore next time"
}
```

### Data types (`lib/types.ts`)

```typescript
type GROWPhase = 'Goal' | 'Reality' | 'Options' | 'Will'

interface TranscriptEntry {
  id: string
  speaker: 'coach' | 'mentee'
  text: string
  timestamp: number
}

interface SessionState {
  id: string
  menteeName: string
  sessionGoal: string
  phase: GROWPhase
  transcript: TranscriptEntry[]
  startedAt: number
}

interface AIAnalysis {
  currentPhase: GROWPhase
  phaseConfidence: number       // 0–1
  summary: string
  suggestedQuestions: string[]  // always 3
  insight: string
  readyToAdvance: boolean
  warningSignal?: string
}
```

### Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 (`@import "tailwindcss"` syntax, `@tailwindcss/postcss`) |
| AI SDK | `@anthropic-ai/sdk` |
| Icons | `lucide-react` |
| Storage | `sessionStorage` (browser-only, no backend DB) |

### File structure

```
coach-support/
├── app/
│   ├── globals.css                   # Tailwind v4 import
│   ├── layout.tsx                    # Root layout (Inter font, dark bg)
│   ├── page.tsx                      # Session setup form (landing)
│   ├── api/
│   │   ├── analyze/route.ts          # POST: GROW analysis
│   │   └── summary/route.ts          # POST: end-of-session summary
│   └── session/[id]/
│       ├── page.tsx                  # Coach live dashboard
│       └── mentee/page.tsx           # Mentee view (clock only)
├── components/
│   ├── GROWTracker.tsx               # Phase selector tabs
│   ├── SpeechCapture.tsx             # Voice + manual input + speaker toggle
│   ├── TranscriptPanel.tsx           # Live transcript display
│   ├── AIPanel.tsx                   # AI recommendations panel
│   └── SessionSummary.tsx            # End-of-session modal + export
└── lib/
    ├── types.ts                      # GROWPhase, TranscriptEntry, SessionState, AIAnalysis
    ├── claude.ts                     # Anthropic SDK wrapper
    └── prompts.ts                    # GROW prompts, question banks, prompt builders
```

---

## 4. What Will Be Built

### Near-term

- [ ] **Language toggle** — switch speech recognition between vi-VN and en-US mid-session (UI toggle exists, wire-up to Web Speech API lang param)
- [ ] **Auto-analyze on silence** — trigger analysis after N seconds of no new entries, not just every 3 entries
- [ ] **Persistent mentee profiles** — save mentee (name, goals, session history) to a database (PostgreSQL / Supabase)
- [ ] **Session history** — coach can browse past sessions, re-read transcripts and summaries
- [ ] **Coach login / auth** — sessions tied to a coach account, not accessible by others

### Medium-term

- [ ] **Cross-session AI context** — pass relevant history from prior sessions into the live analysis prompt so the AI can reference patterns across time ("Last session you mentioned X — how has that changed?")
- [ ] **Coach scratchpad** — private notes panel during the session, separate from the transcript
- [ ] **GROW question bank UI** — coach can browse suggested questions per phase without waiting for AI
- [ ] **Mobile-optimized layout** — compact single-column view for phone/tablet used mid-call
- [ ] **Mentee emotional state tracker** — visual trend of energy/resistance/engagement over the session arc
- [ ] **Session templates** — pre-load context for recurring themes (career change, leadership, conflict)

### Long-term / aspirational

- [ ] **Audio transcription upgrade** — integrate Deepgram or AssemblyAI for hands-free, speaker-aware capture; requires OS-level audio routing or browser tab capture
- [ ] **Meeting bot** — auto-join Zoom/Meet/Teams, capture both sides automatically with no manual input
- [ ] **Mentee post-session summary** — optional email sent to the mentee after the session ends
- [ ] **Coach analytics dashboard** — across all sessions: recurring themes per mentee, coach habit patterns, session length trends
- [ ] **Team / org accounts** — multiple coaches under one organization, shared mentee pool
- [ ] **Custom frameworks** — allow coaches using OSKAR, CLEAR, or other frameworks to configure the app

---

## 5. How to Run Locally

```bash
# 1. Set up environment
cp .env.example .env.local
# Edit .env.local → add: ANTHROPIC_API_KEY=sk-ant-...

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
# → http://localhost:3000
```
