import type { Metadata } from 'next'
import Button from '../../components/Button'
import CopyButton from '../../components/CopyButton'
import CountUp from '../../components/CountUp'
import Countdown from '../../components/Countdown'
import Santa from '../../components/christmas/Santa'
import { HeadingHat } from '../../components/christmas/Decorations'
import HeadingGifts from '../../components/HeadingGifts'
import Podium from '../../components/Podium'
import Reveal from '../../components/Reveal'
import { CODE, PARTNER, SIGNUP_URL } from '../../lib/site'
import Link from 'next/link'
import { getPastStandings, getStandings, heldRaceKey, listPastRaces, maskName, ordinal, prizeFor, usd } from '../../lib/leaderboard'

export const metadata: Metadata = {
  title: 'Leaderboard — FinBuck',
  description: `FinBuck's monthly ${PARTNER.name} leaderboard: standings, prizes and countdown.`,
}

// Rendered fresh on every request. Not ISR (revalidate): Next 13.5 can cache a
// 304 from a browser's conditional request as the page itself, after which
// every visitor gets an empty 304. Standings are still fetched from Stake at
// most once a minute (cached in lib/stakeApi.ts), so this costs nothing.
export const dynamic = 'force-dynamic'

const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const updatedFmt = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
  hour12: false,
})

const shortFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

export default async function LeaderboardPage({ searchParams }: { searchParams?: { race?: string } }) {
  // ?race=2026-10-25 opens a finished race from the archive; otherwise the
  // race running now.
  const pastKey = typeof searchParams?.race === 'string' ? searchParams.race : null
  const [past, pastRaces] = await Promise.all([pastKey ? getPastStandings(pastKey) : null, listPastRaces()])
  const race = past ?? (await getStandings())
  const { prizes, competitors } = race
  const isPast = !!race.isPast
  // While held there's no race running: the picker lists finished races only,
  // with the held one selected by default.
  const held = heldRaceKey()
  const selectedKey = pastKey ?? held
  const pickerOptions = [
    ...(held ? [] : [{ key: null as string | null, label: 'Current race' }]),
    ...pastRaces.map((r) => ({ key: r.key as string | null, label: `${shortFmt.format(r.startsAt)} – ${shortFmt.format(r.endsAt)}` })),
  ]

  const top3 = [1, 2, 3].map((p) => competitors.find((c) => c.position === p) ?? null)
  const top3Prizes = [1, 2, 3].map((p) => prizeFor(prizes, p))

  // Every place from 4th down: all competitors, plus any paid places nobody
  // has reached yet shown as open spots, so the whole prize ladder is visible.
  // Each row's bar is its wager as a share of the leader's, so the table
  // doubles as a chart of how far the field is behind.
  const topWager = competitors[0]?.wagered ?? 0
  // The board shows the top 15 only (podium + 12 rows). The feed itself
  // holds up to 2,000 players for the leaderboard roller's wager mode.
  const SHOWN = 15
  const lastRow = Math.min(SHOWN, Math.max(prizes.length, competitors.length))
  const rows = Array.from({ length: Math.max(0, lastRow - 3) }, (_, i) => {
    const position = i + 4
    return { position, entry: competitors.find((c) => c.position === position) ?? null, prize: prizeFor(prizes, position) }
  })

  return (
    <div className="px-6 pb-8 pt-[72px]">
      {/* Header */}
      <section className="relative mx-auto max-w-4xl pt-16 pb-14 text-center">
        <div
          className="pointer-events-none absolute inset-x-0 -top-10 h-80"
          style={{ background: 'radial-gradient(50% 60% at 50% 40%, rgba(0,255,135,0.12), transparent 70%)' }}
        />
        <p className="relative mx-auto flex max-w-xs items-center justify-center gap-3 text-[11px] font-bold uppercase tracking-[0.3em] text-accent-bright">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-accent/50" />
          <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" />
          <span className="whitespace-nowrap">{isPast ? 'Final standings' : 'Monthly prize pool'}</span>
          <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-accent/50" />
        </p>
        <h1 className="font-display relative mt-6">
          <span className="relative inline-block">
          <HeadingGifts size="lg" variant={1} />
          <span className="block text-[clamp(4rem,16vw,9rem)] leading-[1] text-white">
            <CountUp value={race.prizePool} />
            <HeadingHat />
          </span>
          {race.stakeOnly && (
            <span className="mt-1 block text-[clamp(1.9rem,7vw,4rem)] leading-[0.9] text-gold sm:mt-2">Stake Only</span>
          )}
          <span
            className="mt-1 block text-[clamp(2.75rem,11vw,6.5rem)] leading-[0.9] text-accent-bright sm:mt-2"
            style={{ textShadow: '0 0 44px rgba(0,255,135,0.35)' }}
          >
            Leaderboard
          </span>
          </span>
        </h1>
        {/* A plain paragraph, not a flex row: as flex, the copy button forced a
            wrap that stranded "Play with code BUCK" on a line of its own. */}
        {isPast ? (
          <p className="relative mx-auto mt-6 max-w-xl text-sm sm:text-base leading-relaxed text-muted">
            Final results of the {dateFmt.format(race.startsAt)} – {dateFmt.format(race.endsAt)} race. Prizes are paid 3–5
            days after a race ends.
          </p>
        ) : (
        <p className="relative mx-auto mt-6 max-w-xl text-sm sm:text-base leading-relaxed text-muted">
          Play with code <span className="font-bold text-accent-bright">{CODE}</span>{' '}
          <span className="inline-block align-middle -mt-1">
            <CopyButton code={CODE} />
          </span>{' '}
          on {PARTNER.name}.{' '}
          {race.stakeOnly
            ? `Only wagers on Stake-exclusive games count, and the top ${prizes.length} split the pool when the race closes.`
            : `Every wager counts, and the top ${prizes.length} split the pool when the race closes.`}
        </p>
        )}

        {/* How to spot a game that counts */}
        {race.stakeOnly && (
          <div
            className="relative mx-auto mt-6 max-w-xl border border-gold/30 bg-gold/[0.06] px-5 py-4 text-left"
            style={{ clipPath: 'polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px)' }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold">Which games count?</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
              Only Stake-exclusive games, the ones you can&apos;t play anywhere else. On {PARTNER.name} they&apos;re grouped
              under <span className="font-semibold text-white">Only on Stake</span> in the casino. Our{' '}
              <Link href="/vschat" className="font-semibold text-gold underline-offset-2 hover:underline">
                Slot Battles picker
              </Link>{' '}
              can list them too: set it to &ldquo;Only on Stake&rdquo;. Wagers on other games don&apos;t count toward
              this leaderboard.
            </p>
          </div>
        )}

        <div className="relative mt-8 flex justify-center">
          <Button href={SIGNUP_URL} external sponsored>
            Sign up with {CODE}
          </Button>
        </div>
      </section>

      {/* Race picker: the race running now, plus finished races to look back on */}
      {pickerOptions.length > 1 && (
        <nav aria-label="Choose a race" className="mx-auto mb-10 flex max-w-3xl flex-wrap items-center justify-center gap-2">
          {pickerOptions.map((o) => {
            const active = o.key === null ? !isPast : isPast && selectedKey === o.key
            return (
              <Link
                key={o.key ?? 'current'}
                href={o.key ? `/leaderboard?race=${o.key}` : '/leaderboard'}
                scroll={false}
                className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  active ? 'bg-accent text-[#0B0E2A] shadow-[0_0_18px_rgba(0,255,135,0.35)]' : 'bg-white/[0.06] text-muted hover:bg-white/[0.1] hover:text-white'
                }`}
              >
                {o.label}
              </Link>
            )
          })}
        </nav>
      )}

      {isPast && competitors.length === 0 && (
        <p className="mx-auto mb-8 max-w-md text-center text-sm text-faint">No saved standings for this race.</p>
      )}

      {race.isSample && !isPast && (
        <p className="mx-auto mb-8 flex max-w-md items-center justify-center gap-2 border border-gold/30 bg-gold/5 px-4 py-2.5 text-center text-xs text-gold" style={{ clipPath: 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)' }}>
          <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
          Preview — placeholder standings until the first {PARTNER.name} race data is uploaded.
        </p>
      )}

      {/* Podium */}
      <section className="mx-auto max-w-5xl pt-8">
        <Podium entries={top3} prizes={top3Prizes} />
      </section>

      {/* Countdown to the end of the current race; a finished race just says so */}
      <section className="mx-auto mt-14 max-w-5xl">
        {isPast ? (
          <p className="flex items-center justify-center gap-3 text-[11px] font-bold uppercase tracking-[0.3em] text-gold">
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            Race finished · {dateFmt.format(race.endsAt)}
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
          </p>
        ) : (
          <Countdown endsAt={race.endsAt} label="Race ends in" endedLabel="Race finished" />
        )}
      </section>

      {/* Standings table */}
      <section className="mx-auto mt-14 max-w-4xl">
        <Reveal>
          <div className="grid grid-cols-[2.6rem_1fr_auto_3.6rem] sm:grid-cols-[4.5rem_1fr_9rem_7rem] items-center gap-x-3 px-4 pb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-faint">
            <span>#</span>
            <span>Player</span>
            <span className="text-right">Wagered</span>
            <span className="text-right">Prize</span>
          </div>

          <ol className="flex flex-col gap-2">
            {rows.map(({ position, entry, prize }) => (
              <li
                key={position}
                className="relative grid grid-cols-[2.6rem_1fr_auto_3.6rem] sm:grid-cols-[4.5rem_1fr_9rem_7rem] items-center gap-x-2 sm:gap-x-3 overflow-hidden border border-white/[0.06] bg-ink-raised px-3 sm:px-4 py-3 text-[13px] sm:text-sm transition-colors hover:bg-ink-high"
                style={{ clipPath: 'polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px)' }}
              >
                {/* Wager bar along the bottom edge */}
                {entry && topWager > 0 && (
                  <span
                    aria-hidden
                    className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-accent/80 to-accent/20"
                    style={{ width: `${Math.max(2, (entry.wagered / topWager) * 100)}%` }}
                  />
                )}
                <span className="font-display text-[1.35rem] leading-none text-muted tabular-nums">{ordinal(position)}</span>
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="hidden sm:flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-deep text-[11px] font-bold text-faint">
                    {entry ? (entry.name[0] ?? '?').toUpperCase() : '·'}
                  </span>
                  <span className={`truncate font-semibold ${entry ? 'text-white' : 'text-faint'}`}>
                    {entry ? maskName(entry.name) : 'Open spot'}
                  </span>
                </span>
                <span className="text-right font-semibold tabular-nums text-white/85">
                  {entry ? usd(entry.wagered, true) : '—'}
                </span>
                <span className={`font-display text-right text-[1.35rem] leading-none tabular-nums ${prize === null ? 'text-faint' : 'text-accent-bright'}`}>
                  {prize === null ? '—' : usd(prize)}
                </span>
              </li>
            ))}
          </ol>

          <p className="mt-6 text-center text-xs text-faint">
            {dateFmt.format(race.startsAt)} – {dateFmt.format(race.endsAt)} (UTC)
            {race.updatedAt !== null && !race.isSample && (
              <> · {isPast ? 'Saved' : 'Updated'} {updatedFmt.format(race.updatedAt)} UTC</>
            )}
            {' · '}Wagers as reported by {PARTNER.name}.
          </p>

          {/* Terms: how wagers are counted and when prizes are paid */}
          <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-2">
            <div className="relative">
            <Santa size={52} className="absolute right-5" style={{ top: -37 }} />
            <div className="h-full bg-ink-raised/70 p-5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]" style={{ clipPath: 'polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px)' }}>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-accent-bright">Weighted wagers</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Rankings use {PARTNER.name}&apos;s weighted wager, not the raw amount bet. How much of each bet counts
                depends on the game&apos;s RTP:
              </p>
              <ul className="mt-4 divide-y divide-white/[0.06] overflow-hidden rounded-lg bg-[#080A20]/70 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
                {[
                  { rtp: '≤ 98%', note: 'Standard games, full credit', credit: '100%', color: '#00FF87' },
                  { rtp: '98% to 99%', note: 'Higher RTP, reduced credit', credit: '50%', color: '#FFC83D' },
                  { rtp: '≥ 99%', note: 'Highest RTP, heavily reduced', credit: '10%', color: '#FF6B6B' },
                ].map((t) => (
                  <li key={t.rtp} className="flex items-center gap-3 px-3.5 py-3">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: t.color, boxShadow: `0 0 8px ${t.color}` }} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-white">{t.rtp} RTP</span>
                      <span className="block text-[12px] text-muted">{t.note}</span>
                    </span>
                    <span className="font-display shrink-0 text-[1.6rem] leading-none" style={{ color: t.color }}>
                      {t.credit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            </div>
            <div className="relative">
            <Santa size={52} className="absolute right-5" style={{ top: -37 }} />
            <div className="h-full bg-ink-raised/70 p-5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]" style={{ clipPath: 'polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px)' }}>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold">Prize payouts</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Prizes are paid 3–5 days after the leaderboard ends, once {PARTNER.name} has completed its checks on the
                final standings. Accounts found breaking {PARTNER.name}&apos;s terms may be disqualified.
              </p>
            </div>
            </div>
          </div>

          {/* Fair play warning */}
          <div
            className="mx-auto mt-3 flex max-w-3xl items-start gap-3 bg-[#FF6B6B]/[0.08] p-4 shadow-[inset_0_0_0_1px_rgba(255,107,107,0.35)] sm:items-center"
            style={{ clipPath: 'polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px)' }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="#FF6B6B" strokeWidth={2} className="mt-0.5 h-5 w-5 shrink-0 sm:mt-0" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.75h.008M10.29 3.86L1.82 18a1.5 1.5 0 001.29 2.25h17.78A1.5 1.5 0 0022.18 18L13.71 3.86a1.5 1.5 0 00-2.42 0z" />
            </svg>
            <p className="text-[13px] leading-relaxed text-muted">
              <span className="font-bold text-[#FF6B6B]">Fair play: </span>
              Anyone found abusing the leaderboard will be removed from it and have their prize terminated.
            </p>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
