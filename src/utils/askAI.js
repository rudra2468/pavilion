import { fallback } from '../data/fallbacks.js'

export async function askAI(mode, matchState, ritual, extra = {}) {
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, matchState, ritual, ...extra }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) throw new Error(res.status)
    return await res.json()
  } catch {
    return { ...fallback(mode, matchState, ritual, extra.question), source: 'fallback' }
  }
}
