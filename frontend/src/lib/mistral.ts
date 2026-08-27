/**
 * Thin Mistral chat client for explanation text only.
 *
 * Rules of engagement, in priority order:
 *  1. Never block a screen — every call has a hard timeout and returns null on failure.
 *  2. Never spend a call twice — identical prompts are served from a session cache.
 *  3. Never hammer a rate limit — the first 429/402 puts the client in cooldown and
 *     every later call short-circuits to the local fallback until it expires.
 */

const ENDPOINT = 'https://api.mistral.ai/v1/chat/completions'
const KEY = String(import.meta.env.VITE_MISTRAL_API_KEY || '').trim()
const MODEL = String(import.meta.env.VITE_MISTRAL_MODEL || '').trim() || 'mistral-small-latest'
const CACHE_KEY = 'pf-sahayak-ai-cache'
const COOLDOWN_MS = 90_000
const TIMEOUT_MS = 9_000

export type AiState = 'off' | 'live' | 'cooldown'

let cooldownUntil = 0
const memo = new Map<string, string>()

function loadCache() {
  if (memo.size > 0) return
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return
    for (const [key, value] of Object.entries(JSON.parse(raw) as Record<string, string>)) memo.set(key, value)
  } catch {
    /* private mode or corrupt entry — run without a warm cache */
  }
}

function saveCache() {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(memo)))
  } catch {
    /* quota — in-memory cache still works for this session */
  }
}

export function aiState(): AiState {
  if (!KEY) return 'off'
  return Date.now() < cooldownUntil ? 'cooldown' : 'live'
}

export function aiModel() {
  return MODEL
}

type AskOptions = {
  system: string
  user: string
  /** Stable identity of this request; identical keys never hit the network twice. */
  cacheKey: string
  maxTokens?: number
  json?: boolean
}

/** Returns the model's text, or null whenever the local fallback should take over. */
export async function askMistral({ system, user, cacheKey, maxTokens = 110, json = false }: AskOptions) {
  loadCache()
  const cached = memo.get(cacheKey)
  if (cached) return cached
  if (aiState() !== 'live') return null

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
      signal: controller.signal,
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.2,
        max_tokens: maxTokens,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        ...(json ? { response_format: { type: 'json_object' } } : {}),
      }),
    })

    if (!res.ok) {
      // 429 rate limit, 402 out of credit, 401 bad key: stop trying for a while.
      if (res.status === 429 || res.status === 402 || res.status === 401 || res.status === 403) {
        cooldownUntil = Date.now() + COOLDOWN_MS
      }
      return null
    }

    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
    const text = data.choices?.[0]?.message?.content?.trim()
    if (!text) return null

    memo.set(cacheKey, text)
    saveCache()
    return text
  } catch {
    // Timeout, offline, CORS, malformed JSON — all mean "use the fallback".
    return null
  } finally {
    clearTimeout(timer)
  }
}
