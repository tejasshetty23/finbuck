'use client'

import { useState } from 'react'
import Button from './Button'
import Modal from './Modal'

/**
 * Host mode switch under the leaderboard roller. Usernames are masked for
 * everyone; FinBuck enters the host password once per browser to see them in
 * full on stream. The check is on the server (/api/host).
 */
export default function HostUnlock({ host, onChange }: { host: boolean; onChange: (host: boolean) => void }) {
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function unlock() {
    if (busy || !password) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/host', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (res.ok) {
        setOpen(false)
        setPassword('')
        onChange(true)
      } else setError('Wrong password.')
    } catch {
      setError('Could not reach the site. Try again.')
    }
    setBusy(false)
  }

  async function lock() {
    try {
      const res = await fetch('/api/host', { method: 'DELETE' })
      if (res.ok) onChange(false)
    } catch {
      /* still unlocked; they can press it again */
    }
  }

  return (
    <div className="mt-6 text-center">
      <button
        type="button"
        onClick={host ? lock : () => setOpen(true)}
        className="text-xs text-faint transition-colors hover:text-white"
      >
        {host ? 'Full names showing · Hide' : 'Host unlock'}
      </button>

      {open && (
        <Modal onClose={() => setOpen(false)} title="Host unlock" size="sm">
          <p className="mb-4 text-sm text-muted">Shows full usernames in this browser.</p>
          <input
            type="password"
            value={password}
            autoFocus
            autoComplete="current-password"
            aria-label="Host password"
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && unlock()}
            className="field"
          />
          {error && <p className="mt-3 text-[11px] text-red-300">{error}</p>}
          <Button onClick={unlock} disabled={busy} className="mt-5 w-full">
            {busy ? 'Checking…' : 'Unlock'}
          </Button>
        </Modal>
      )}
    </div>
  )
}
