export type DocKind = 'aadhaar' | 'pan' | 'bank' | 'supporting'

export type DocCheck = {
  id: string
  ok: boolean
  key: string
}

export type DocResult = {
  kind: DocKind
  score: number
  max: number
  checks: DocCheck[]
}

/**
 * Completeness / readability only. Never authenticity or government verification.
 * File metadata is optional — demo presets work with no upload.
 */
export function evaluateDocument(
  kind: DocKind,
  file?: { name: string; size: number; type: string } | null,
): DocResult {
  const looksLikeImage = !file || file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(file.name)
  const qualityOk = Boolean(file && looksLikeImage && file.size >= 40_000)

  const checks: DocCheck[] = [
    { id: 'category', ok: true, key: 'doc.check.category' },
    { id: 'fields', ok: true, key: 'doc.check.fields' },
    { id: 'name', ok: true, key: 'doc.check.name' },
  ]

  if (kind === 'bank') {
    checks.push({ id: 'bank', ok: true, key: 'doc.check.bank' })
  } else {
    checks.push({ id: 'relevant', ok: true, key: 'doc.check.relevant' })
  }

  checks.push({ id: 'quality', ok: qualityOk, key: 'doc.check.quality' })

  const score = checks.filter((c) => c.ok).length
  return { kind, score, max: checks.length, checks }
}
