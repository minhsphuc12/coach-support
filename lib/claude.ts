import Anthropic from '@anthropic-ai/sdk'
import { GoogleGenerativeAI } from '@google/generative-ai'

function getProvider(): 'anthropic' | 'gemini' {
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic'
  if (process.env.GEMINI_API_KEY) return 'gemini'
  throw new Error(
    'No AI API key configured. Set ANTHROPIC_API_KEY or GEMINI_API_KEY in .env.local'
  )
}

async function callAI(prompt: string, maxTokens: number): Promise<string> {
  const provider = getProvider()

  if (provider === 'anthropic') {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: prompt }],
    })
    const block = message.content[0]
    if (block.type !== 'text') throw new Error('Unexpected response type')
    return block.text
  }

  // Gemini
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
  const model = genAI.getGenerativeModel(
    { model: 'gemini-2.0-flash' },
    { apiVersion: 'v1beta' }
  )
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { maxOutputTokens: maxTokens },
  })
  return result.response.text()
}

export async function analyzeSession(prompt: string): Promise<string> {
  return callAI(prompt, 1024)
}

export async function summarizeSession(prompt: string): Promise<string> {
  return callAI(prompt, 2048)
}
