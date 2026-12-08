import { createHash, createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'

// Host mode: lets FinBuck's own browser see full Stake usernames in the
// leaderboard roller. Everyone else only ever receives masked names.
//
// Set HOST_PASSWORD (at least 12 characters) in the server's .env.local. With
// it unset or too short, nobody can unlock and names stay masked. Changing it
// signs every host browser out.

export const HOST_COOKIE = 'fb_host'
export const HOST_MAX_AGE_S = 90 * 24 * 3600

const MIN_LENGTH = 12

function password() {
  const p = process.env.HOST_PASSWORD?.trim()
  return p && p.length >= MIN_LENGTH ? p : null
}

/** Constant-time compare; hashing first evens out the lengths. */
function same(a: string, b: string) {
  const h = (s: string) => createHash('sha256').update(s).digest()
  return timingSafeEqual(h(a), h(b))
}

const sign = (secret: string, expires: string) =>
  createHmac('sha256', secret).update(`finbuck-host:${expires}`).digest('hex')

/** The cookie value for a correct password, or null. */
export function hostToken(attempt: string): string | null {
  const secret = password()
  if (!secret || !same(attempt.trim(), secret)) return null
  const expires = String(Date.now() + HOST_MAX_AGE_S * 1000)
  return `${expires}.${sign(secret, expires)}`
}

/** Whether the current request comes from an unlocked host browser. */
export function isHost(): boolean {
  const secret = password()
  const [expires, sig] = (cookies().get(HOST_COOKIE)?.value ?? '').split('.')
  if (!secret || !expires || !sig) return false
  return same(sig, sign(secret, expires)) && Number(expires) > Date.now()
}
