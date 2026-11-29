'use client'

import { useEffect, useMemo, useState } from 'react'
import Roller from './Roller'
import type { Place } from './NumberRoller'

/**
 * The leaderboard roller's "By wager" mode: everyone at or over a weighted
 * wager threshold goes into the pool with one equal entry, and the giveaway
 * reel draws one of them (the pick itself happens on the server, in
 * /api/roll).
 *
 * Two periods, switchable: all time (everyone who has ever wagered under the
 * code, the default) or this leaderboard month (the current race). Both come
 * from /api/standings, refreshed once a minute while the page is open; the
 * server-rendered lists are used until the first refresh lands.
 */

type Period = 'all' | 'month'

const DEFAULT_THRESHOLD = 100

const usd = (n: number) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function WagerRoller({ placesAll, placesMonth }: { placesAll: Place[]; placesMonth: Place[] }) {
  const [period, setPeriod] = useState<Period>('all')
  const [lists, setLists] = useState<Record<Period, Place[]>>({ all: placesAll, month: placesMonth })
  const [draft, setDraft] = useState(String(DEFAULT_THRESHOLD))
  const threshold = Math.max(0, Number(draft.replace(/[$,\s]/g, '')) || 0)

  useEffect(() => {
    let alive = true
    const refresh = async () => {
      try {
        const res = await fetch(period === 'all' ? '/api/standings?period=all' : '/api/standings', { cache: 'no-store' })
        if (!res.ok) return
        const data = (await res.json()) as { places: Place[] }
        if (alive && Array.isArray(data.places)) setLists((l) => ({ ...l, [period]: data.places }))
      } catch {
        /* keep what we have; the next tick retries */
      }
    }
    refresh()
    const iv = setInterval(refresh, 60_000)
    return () => {
      alive = false
      clearInterval(iv)
    }
  }, [period])

  const places = lists[period]

  // Everyone at or over the threshold, one entry each.
  const qualified = useMemo(() => places.filter((p) => p.wagered >= threshold), [places, threshold])
  const names = useMemo(() => qualified.map((p) => p.name), [qualified])
  const details = useMemo(
    () =>
      Object.fromEntries(
        qualified.map((p) => [
          p.name,
          `${usd(p.wagered)} weighted wager ${period === 'all' ? 'all time' : 'this month'} · #${p.position}`,
        ]),
      ),
    [qualified, period],
  )

  const periods: { id: Period; label: string }[] = [
    { id: 'all', label: 'All time' },
    { id: 'month', label: 'This month' },
  ]

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-3">
          {/* Which wagers count */}
          <div role="radiogroup" aria-label="Wager period" className="inline-flex self-start rounded-full bg-[#080A20] p-1 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.10)]">
            {periods.map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={period === o.id}
                onClick={() => setPeriod(o.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  period === o.id ? 'bg-gold text-[#0B0E2A]' : 'text-muted hover:text-white'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
          <label className="block">
            <span className="block text-[11px] font-bold uppercase tracking-[0.3em] text-faint">Minimum weighted wager</span>
            <span className="mt-2 flex items-center gap-2">
              <span className="font-display text-[1.8rem] leading-none text-accent-bright">$</span>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                inputMode="decimal"
                aria-label="Minimum weighted wager in dollars"
                className="field !h-11 !w-40 font-display !text-[1.6rem] tabular-nums"
              />
            </span>
          </label>
        </div>
        <p className="text-sm text-muted sm:text-right">
          <span className="font-display text-[1.8rem] leading-none text-white">{qualified.length}</span>{' '}
          {qualified.length === 1 ? 'player qualifies' : 'players qualify'}
          <span className="block text-xs text-faint">
            Equal chance each · {period === 'all' ? 'all-time wagers under the code' : "this month's race"}
          </span>
        </p>
      </div>

      <div className="mt-6">
        <Roller items={names} winWord="Wager roll winner" presenceCheck={false} details={details} />
      </div>

      {qualified.length < 2 && (
        <p className="mt-3 text-center text-sm text-faint">
          {qualified.length === 0
            ? 'Nobody has reached this amount yet. Lower the minimum to widen the pool.'
            : 'Only one player qualifies. Lower the minimum so at least two are in the draw.'}
        </p>
      )}
    </div>
  )
}
