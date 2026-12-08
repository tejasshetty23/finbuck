import { NextResponse } from 'next/server'
import { HOST_COOKIE, HOST_MAX_AGE_S, hostToken } from '../../../lib/host'

// Unlocks (POST { password }) or locks (DELETE) host mode for this browser.
// See lib/host.ts.
export const dynamic = 'force-dynamic'

const cookie = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { password?: unknown } | null
  const token = typeof body?.password === 'string' ? hostToken(body.password) : null
  if (!token) {
    // Slows down guessing.
    await new Promise((r) => setTimeout(r, 750))
    return NextResponse.json({ error: 'Wrong password.' }, { status: 401 })
  }
  const res = NextResponse.json({ ok: true })
  res.cookies.set(HOST_COOKIE, token, { ...cookie, maxAge: HOST_MAX_AGE_S })
  return res
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set(HOST_COOKIE, '', { ...cookie, maxAge: 0 })
  return res
}
