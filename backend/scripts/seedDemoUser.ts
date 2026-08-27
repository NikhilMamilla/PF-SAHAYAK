/**
 * Seed the hackathon evaluator account.
 *
 * Preferred: place a Firebase Admin service-account JSON at
 * `backend/serviceAccountKey.json` (never commit it) and run:
 *   npx tsx backend/scripts/seedDemoUser.ts
 *
 * Fallback (no Admin SDK): same script reads `frontend/.env` and uses
 * the Identity Toolkit REST API. `node backend/scripts/seedDemoUser.js`
 * is the no-extra-deps equivalent.
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const EMAIL = 'admin@gmail.com'
const PASSWORD = 'admin123'

const here = dirname(fileURLToPath(import.meta.url))
const backendRoot = join(here, '..')
const repoRoot = join(backendRoot, '..')
const keyPath = join(backendRoot, 'serviceAccountKey.json')

function readViteApiKey() {
  const envPath = join(repoRoot, 'frontend', '.env')
  if (!existsSync(envPath)) return ''
  const match = readFileSync(envPath, 'utf8').match(/^VITE_FIREBASE_API_KEY=(.*)$/m)
  return match ? match[1].trim() : ''
}

async function seedWithAdmin() {
  const require = createRequire(import.meta.url)
  const admin = require('firebase-admin') as typeof import('firebase-admin')
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(readFileSync(keyPath, 'utf8'))) })
  try {
    await admin.auth().createUser({
      email: EMAIL,
      password: PASSWORD,
      displayName: 'Evaluator Access',
      emailVerified: true,
    })
    console.log('Demo evaluator account created.')
  } catch (e: unknown) {
    const err = e as { code?: string }
    if (err.code === 'auth/email-already-exists') {
      console.log('Demo evaluator account already exists — skipping.')
      return
    }
    throw e
  }
}

async function seedWithRest(apiKey: string) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD, returnSecureToken: true }),
  })
  const data = (await res.json()) as { error?: { message?: string } }
  if (data.error) {
    const msg = String(data.error.message || '')
    if (msg === 'EMAIL_EXISTS') {
      console.log('Demo evaluator account already exists — skipping.')
      return
    }
    if (msg === 'OPERATION_NOT_ALLOWED') {
      throw new Error('Enable Email/Password in Firebase Console → Authentication → Sign-in method.')
    }
    throw new Error(msg)
  }
  console.log('Demo evaluator account created.')
}

async function seed() {
  if (existsSync(keyPath)) {
    await seedWithAdmin()
    return
  }
  const apiKey = process.env.FIREBASE_WEB_API_KEY || process.env.VITE_FIREBASE_API_KEY || readViteApiKey()
  if (!apiKey) {
    throw new Error('No backend/serviceAccountKey.json and no VITE_FIREBASE_API_KEY. See docs/FIREBASE_SETUP.md')
  }
  await seedWithRest(apiKey)
}

seed().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
