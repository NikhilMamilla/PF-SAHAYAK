import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const EMAIL = 'admin@gmail.com'
const PASSWORD = 'admin123'
const DISPLAY_NAME = 'Evaluator Access'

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
  let admin
  try {
    const require = createRequire(import.meta.url)
    admin = require('firebase-admin')
  } catch {
    throw new Error(
      'firebase-admin is not installed. Run `npm install firebase-admin` in backend/, or omit serviceAccountKey.json to use the REST fallback.',
    )
  }
  const serviceAccount = JSON.parse(readFileSync(keyPath, 'utf8'))
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) })
  try {
    await admin.auth().createUser({
      email: EMAIL,
      password: PASSWORD,
      displayName: DISPLAY_NAME,
      emailVerified: true,
    })
    console.log('Demo evaluator account created.')
  } catch (e) {
    if (e?.code === 'auth/email-already-exists') {
      console.log('Demo evaluator account already exists — skipping.')
      return
    }
    throw e
  }
}

async function seedWithRest(apiKey) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD, returnSecureToken: true }),
  })
  const data = await res.json()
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

async function main() {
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

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
