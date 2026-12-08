import { promises as fs } from 'fs'
import path from 'path'
import { RACE } from './site'
import { fetchStakeAllTime, fetchStakeStandings, stakeApiEnabled } from './stakeApi'

// Standings for FinBuck's monthly Stake race.
//
// When STAKE_API_KEY is set on the server, standings come live from Stake's
// affiliate leaderboard API (see lib/stakeApi.ts). Otherwise, or whenever
// that call fails, they come from FinBuck's affiliate dashboard as a CSV:
//
//   data/leaderboard.csv            the real file — lives on the server only
//   data/leaderboard.sample.csv     placeholder names, used until it exists
//
// The real file is gitignored on purpose. It holds full usernames and wagers,
// the repo is public, and names are only masked at render time — committing
// it would publish them unmasked.
//
// Format: one player per line, `username,wagered`. A header row is optional,
// rows can be in any order (they're ranked by wager), and the amount may be
// written as 41635.18, $41,635.18 or "41,635.18".

export type Competitor = { position: number; name: string; wagered: number }
export type Prize = { position: number; amount: number }

export type Standings = {
  prizePool: number
  prizes: Prize[]
  competitors: Competitor[]
  /** Current race window, epoch ms UTC. */
  startsAt: number
  endsAt: number
  /** When the standings were last refreshed (API fetch, or CSV replaced), epoch ms. */
  updatedAt: number | null
  /** Placeholder data is showing — no API data and no real CSV. */
  isSample: boolean
  /** Where the standings came from. */
  source: 'api' | 'csv' | 'sample' | 'archive'
  /** A finished race being looked back on, not the one running now. */
  isPast?: boolean
  /** Only Stake-exclusive games count toward this race. */
  stakeOnly?: boolean
}

/** Races from RACE.stakeOnlyFrom on count only Stake-exclusive games. */
export const isStakeOnly = (startsAt: number) => startsAt >= RACE.stakeOnlyFrom

const DATA_DIR = path.join(process.cwd(), 'data')
const REAL = path.join(DATA_DIR, 'leaderboard.csv')
const SAMPLE = path.join(DATA_DIR, 'leaderboard.sample.csv')

export const PRIZES: Prize[] = RACE.prizes.map((amount, i) => ({ position: i + 1, amount }))

const SWITCH_MS = RACE.switchHourUtc * 3600_000

/** The race day for races starting in month `m` of year `y` (m may be out of range). */
function raceDay(y: number, m: number) {
  return Date.UTC(y, m, 1) < RACE.earlier.until ? RACE.earlier.dayOfMonth : RACE.dayOfMonth
}

/** The race that starts in month `m` of year `y`: race day to race day, 00:00 UTC. */
function monthWindow(y: number, m: number) {
  const day = raceDay(y, m)
  return { startsAt: Date.UTC(y, m, day), endsAt: Date.UTC(y, m + 1, day) }
}

/**
 * The race shown at `now`: race day to race day (the 26th; the 25th for
 * races before Nov 2026), 00:00 UTC. The site switches to a new race at
 * switchHourUtc on race day rather than midnight, so the race that just
 * ended stays up until Stake's final update has landed.
 */
export function raceWindow(now = Date.now()) {
  const d = new Date(now - SWITCH_MS)
  const y = d.getUTCFullYear()
  let m = d.getUTCMonth()
  if (d.getUTCDate() < raceDay(y, m)) m -= 1 // still in the race that began last month
  return monthWindow(y, m)
}

/** Splits one CSV line, honouring "quoted, fields". */
function splitCsvLine(line: string) {
  const out: string[] = []
  let cur = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"'
        i++
      } else quoted = !quoted
    } else if (ch === ',' && !quoted) {
      out.push(cur)
      cur = ''
    } else cur += ch
  }
  out.push(cur)
  return out.map((s) => s.trim())
}

export function parseCsv(text: string): Competitor[] {
  const rows: { name: string; wagered: number }[] = []
  for (const raw of text.replace(/^﻿/, '').split(/\r?\n/)) {
    if (!raw.trim()) continue
    const [name, amount] = splitCsvLine(raw)
    const wagered = Number((amount ?? '').replace(/[$,\s]/g, ''))
    // Header rows and anything malformed fall out here rather than becoming
    // a player with a NaN wager.
    if (!name || !Number.isFinite(wagered)) continue
    rows.push({ name, wagered })
  }
  return rows
    .sort((a, b) => b.wagered - a.wagered)
    .map((r, i) => ({ position: i + 1, name: r.name, wagered: r.wagered }))
}

export async function getStandings(): Promise<Standings> {
  // Held: show that finished race everywhere instead of running a new one.
  const held = heldRaceKey()
  if (held) {
    const standings = await getPastStandings(held)
    if (standings) return standings
  }

  const race = raceWindow()

  // Save the race before this one for the archive, in the background. Cheap
  // once it's final: the saved file is read and nothing is fetched.
  if (stakeApiEnabled()) void archiveRace(previousWindow(race.startsAt)).catch(() => {})

  // Live from Stake when the API is configured and answers.
  const stakeOnly = isStakeOnly(race.startsAt)
  const live = await fetchStakeStandings(race.startsAt, race.endsAt, stakeOnly)
  if (live) {
    return { prizePool: RACE.prizePool, prizes: PRIZES, competitors: live, updatedAt: Date.now(), isSample: false, source: 'api', stakeOnly, ...race }
  }

  let competitors: Competitor[] = []
  let updatedAt: number | null = null
  let isSample = false

  for (const [file, sample] of [
    [REAL, false],
    [SAMPLE, true],
  ] as const) {
    try {
      const [text, stat] = await Promise.all([fs.readFile(file, 'utf8'), fs.stat(file)])
      competitors = parseCsv(text)
      updatedAt = stat.mtimeMs
      isSample = sample
      break
    } catch {
      /* not there — try the next one */
    }
  }

  return { prizePool: RACE.prizePool, prizes: PRIZES, competitors, updatedAt, isSample, source: isSample ? 'sample' : 'csv', stakeOnly, ...race }
}

/**
 * Benny-style masking: the first three letters, then a star per remaining
 * character, so a name is recognisable to its owner without being spelled out
 * to everyone.
 */
export function maskName(name: string) {
  if (!name) return 'Hidden'
  const shown = name.length <= 3 ? 1 : 3
  return name.slice(0, shown) + '*'.repeat(Math.max(name.length - shown, 3))
}

/** 1st, 2nd, 3rd, 4th ... 11th, 12th, 13th ... 21st, 22nd, 23rd. */
export function ordinal(n: number) {
  const teen = n % 100 >= 11 && n % 100 <= 13
  const suffix = teen ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'
  return `${n}${suffix}`
}

export function prizeFor(prizes: Prize[], position: number) {
  return prizes.find((p) => p.position === position)?.amount ?? null
}

/**
 * Standings in the shape the rollers use, safe to send to a browser: names are
 * masked unless `reveal` is set. Full usernames must never reach the public,
 * in an API response or in props passed to a client component. Masked names
 * that come out identical get their place added, so each stays one entry.
 */
export function toPlaces(competitors: Competitor[], prizes: Prize[], reveal: boolean) {
  const masks = competitors.map((c) => maskName(c.name))
  const count = new Map<string, number>()
  for (const m of masks) count.set(m.toLowerCase(), (count.get(m.toLowerCase()) ?? 0) + 1)
  return competitors.map((c, i) => ({
    position: c.position,
    name: reveal ? c.name : count.get(masks[i].toLowerCase())! > 1 ? `${masks[i]} #${c.position}` : masks[i],
    wagered: c.wagered,
    prize: prizeFor(prizes, c.position),
  }))
}

export function usd(n: number, cents = false) {
  return n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  })
}

// ── Past races ──
//
// Each finished race is saved to data/races/<start date>.json (gitignored: it
// holds full usernames) the first time it's needed after it ends: either a
// visit to the leaderboard (the race before the current one is archived in the
// background) or someone opening it from the race picker. For 48 hours after
// the switch the snapshot is refreshed from Stake, to catch late corrections;
// after that it's frozen and served from the file. Delete a file to rebuild it.

const RACES_DIR = path.join(DATA_DIR, 'races')
const FREEZE_AFTER_MS = 48 * 3600_000
const ARCHIVE_ROWS = 100

type Snapshot = { startsAt: number; endsAt: number; prizes: Prize[]; competitors: Competitor[]; savedAt: number }

/** "2026-10-25" for the race starting on that day. */
export const raceKey = (startsAt: number) => new Date(startsAt).toISOString().slice(0, 10)

/** The race that started on `key` (YYYY-MM-DD on the race day), or null. */
export function windowFromKey(key: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key)
  if (!m) return null
  const [y, mo, d] = [Number(m[1]), Number(m[2]) - 1, Number(m[3])]
  if (d !== raceDay(y, mo)) return null
  return monthWindow(y, mo)
}

/** The race before the one starting at `startsAt`, with its own real end date. */
export function previousWindow(startsAt: number) {
  const s = new Date(startsAt)
  return monthWindow(s.getUTCFullYear(), s.getUTCMonth() - 1)
}

/** Finished and past the switch hour, so its standings are final. */
const isFinished = (w: { endsAt: number }, now = Date.now()) => now >= w.endsAt + SWITCH_MS

async function readSnapshot(key: string): Promise<Snapshot | null> {
  try {
    return JSON.parse(await fs.readFile(path.join(RACES_DIR, `${key}.json`), 'utf8')) as Snapshot
  } catch {
    return null
  }
}

/** Saves (or refreshes) a finished race's final standings; returns the snapshot. */
async function archiveRace(w: { startsAt: number; endsAt: number }): Promise<Snapshot | null> {
  if (!isFinished(w)) return null
  const key = raceKey(w.startsAt)
  const existing = await readSnapshot(key)
  if (existing && existing.savedAt >= w.endsAt + FREEZE_AFTER_MS) return existing

  const rows = await fetchStakeStandings(w.startsAt, w.endsAt, isStakeOnly(w.startsAt))
  if (!rows) return existing
  const snapshot: Snapshot = {
    startsAt: w.startsAt,
    endsAt: w.endsAt,
    prizes: existing?.prizes ?? PRIZES,
    competitors: rows.slice(0, ARCHIVE_ROWS),
    savedAt: Date.now(),
  }
  try {
    await fs.mkdir(RACES_DIR, { recursive: true })
    const file = path.join(RACES_DIR, `${key}.json`)
    await fs.writeFile(`${file}.tmp`, JSON.stringify(snapshot))
    await fs.rename(`${file}.tmp`, file)
  } catch {
    /* can't write (read-only host): still return the fresh standings */
  }
  return snapshot
}

/** Standings for a finished race, from the archive (or Stake, then saved). */
export async function getPastStandings(key: string): Promise<Standings | null> {
  const w = windowFromKey(key)
  if (!w || !isFinished(w)) return null
  const snap = stakeApiEnabled() ? await archiveRace(w) : await readSnapshot(key)
  const prizes = snap?.prizes ?? PRIZES
  return {
    prizePool: prizes.reduce((a, p) => a + p.amount, 0),
    prizes,
    competitors: snap?.competitors ?? [],
    startsAt: w.startsAt,
    endsAt: w.endsAt,
    updatedAt: snap?.savedAt ?? null,
    isSample: false,
    source: 'archive',
    isPast: true,
    stakeOnly: isStakeOnly(w.startsAt),
  }
}

/**
 * Optional server setting LEADERBOARD_HOLD=YYYY-MM-DD (the start date of a
 * finished race). While set, the site shows that race's final standings as
 * its leaderboard and doesn't start or archive any race after it. Remove it
 * to go back to the normal monthly cycle.
 */
export function heldRaceKey(): string | null {
  const key = process.env.LEADERBOARD_HOLD?.trim()
  return key && windowFromKey(key) ? key : null
}

/** Finished races that can be looked back on, newest first. */
export async function listPastRaces(now = Date.now()): Promise<{ key: string; startsAt: number; endsAt: number }[]> {
  const keys = new Set<string>()
  try {
    for (const f of await fs.readdir(RACES_DIR)) if (/^\d{4}-\d{2}-\d{2}\.json$/.test(f)) keys.add(f.slice(0, 10))
  } catch {
    /* no archive yet */
  }
  // The race just before the current one, even before it's been saved: with
  // Stake connected it's fetched and saved on first view.
  const held = heldRaceKey()
  if (held) keys.add(held)
  else if (stakeApiEnabled()) keys.add(raceKey(previousWindow(raceWindow(now).startsAt).startsAt))
  const heldStart = held ? windowFromKey(held)!.startsAt : Infinity
  return Array.from(keys)
    .map((key) => ({ key, ...windowFromKey(key)! }))
    .filter((r) => r.startsAt && r.startsAt <= heldStart && isFinished(r, now))
    .sort((a, b) => b.startsAt - a.startsAt)
}

/**
 * Everyone who has wagered under the code, all time, for the leaderboard
 * roller's wager mode. Falls back to the current race when Stake isn't
 * connected (e.g. locally).
 */
export async function getAllTimeStandings(): Promise<Competitor[]> {
  const all = await fetchStakeAllTime()
  if (all) return all
  return (await getStandings()).competitors
}
