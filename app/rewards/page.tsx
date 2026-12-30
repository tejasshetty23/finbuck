import Link from 'next/link'
import type { Metadata } from 'next'
import Button from '../../components/Button'
import CopyButton from '../../components/CopyButton'
import CountUp from '../../components/CountUp'
import HeadingGifts from '../../components/HeadingGifts'
import PageHeader from '../../components/PageHeader'
import PlatformSwitch from '../../components/PlatformSwitch'
import Panel from '../../components/Panel'
import Reveal from '../../components/Reveal'
import { PartnerWordmark } from '../../components/PartnerLogo'
import { CODE, MILESTONES, MILESTONES_OVER, PARTNER, PARTNER_US, RACE, SIGNUP_URL, SIGNUP_URL_US, SOCIALS } from '../../lib/site'
import { usd } from '../../lib/leaderboard'

export const metadata: Metadata = {
  title: 'Rewards — FinBuck',
  description: `Everything you unlock playing under code ${CODE} on ${PARTNER.name} and ${PARTNER_US.name}.`,
}

type Perk = {
  /** Small chip above the number: who it's for, or how often. */
  tag: string
  /** The hook, set large in the display face. */
  lead: string
  title: string
  desc: string
  /** Short steps, shown as a checklist. */
  steps: string[]
  /** The claim button. Without an href it goes to the sign-up link. */
  cta?: string
  href?: string
  sponsored?: boolean
  /** The ribbon in the corner. One card at most. */
  ribbon?: string
}

// Sign-up is deliberately not in here: it gets its own panel at the top, since
// it's the one thing every other perk depends on. Every claim button that
// isn't a link elsewhere goes to the sign-up with code BUCK.
const PERKS: Perk[] = [
  {
    tag: 'Every week',
    lead: '2x',
    title: 'Double weeklies',
    desc: 'Your Stake weekly bonus is doubled while you play under code BUCK. Minimum weekly $3, doubled payout capped at $500.',
    steps: ['Minimum weekly bonus of $3', 'Doubled payout capped at $500', 'Open a Discord ticket to claim'],
    cta: 'Claim on Discord',
    href: SOCIALS.discord.href,
  },
  {
    tag: 'Every bet',
    lead: '3.5%',
    title: 'Rakeback',
    desc: 'A share of every bet you place comes back to you, on everything you play under code BUCK.',
    steps: ['Play any game on Stake', 'Rakeback builds as you bet'],
  },
  {
    tag: '$75K+ wagered',
    lead: '5–10%',
    title: 'Custom lossback',
    desc: 'Get 5–10% of your losses back. You must wager at least $75K to be eligible. Open a ticket for more info.',
    steps: ['Wager at least $75K', 'Open a Discord ticket for details'],
    cta: 'Open a ticket',
    href: SOCIALS.discord.href,
  },
  {
    tag: 'Every rank-up',
    lead: 'Rank up',
    title: 'Bonus boost',
    desc: 'Every level-up bonus Stake pays you is doubled while you play under code BUCK.',
    steps: ["Climb Stake's VIP ranks", 'Each rank-up bonus doubled'],
    ribbon: 'Top perk',
  },
  {
    tag: 'Live on Kick',
    lead: 'Exclusive',
    title: 'Stream giveaways',
    desc: 'Live draws on stream, open to anyone playing under the code. Type the keyword in chat to enter.',
    steps: ['Join the stream on Kick', 'Type the keyword to enter'],
    cta: 'Watch live',
    href: SOCIALS.kick.href,
  },
  {
    tag: 'Chat & Discord',
    lead: 'Exclusive',
    title: 'Code drops',
    desc: 'Bonus codes dropped in chat and on Discord, with code-holders first in line.',
    steps: ['Watch chat and Discord', 'Redeem before it runs out'],
  },
  {
    tag: 'Community',
    lead: 'Discord',
    title: 'Channel access',
    desc: 'The affiliate channels on the FinBuckers Discord: drops, giveaway tickets and the mod team.',
    steps: ['Join the FinBuckers Discord', 'Unlock the affiliate channels'],
    cta: 'Join Discord',
    href: SOCIALS.discord.href,
  },
  {
    tag: 'As you climb',
    lead: 'VIP',
    title: `${PARTNER.name} VIP club`,
    desc: 'Rakeback, level-up bonuses and weekly and monthly boosts that grow as you climb.',
    steps: ["Rise through Stake's VIP tiers", 'Collect rakeback and boosts'],
    cta: 'VIP club',
    href: `${PARTNER.url}/vip-club`,
    sponsored: true,
  },
]

const smallCut = 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)'

/** The perk cards. Shared by both sides: each passes its own perks and sign-up link. */
function PerkGrid({
  perks,
  site,
  signupUrl,
  showLeaderboard = false,
}: {
  perks: Perk[]
  site: string
  signupUrl: string
  /** The $5,000 race runs on Stake.com, so only that side links to it. */
  showLeaderboard?: boolean
}) {
  return (
      <div className="mx-auto mt-20 max-w-6xl">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-[clamp(2.8rem,7vw,4.5rem)] leading-[0.9] text-white">
                <span className="relative inline-block">
                  Perks that <span className="text-accent-bright">pay out</span>
                  <HeadingGifts side="right" variant={2} />
                </span>
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
                Stacked on top of {site}&apos;s own rewards, only for players under code {CODE}. Rewards must be claimed within 72 hours.
              </p>
            </div>
            {showLeaderboard && (
            <a
              href="/leaderboard"
              className="group inline-flex shrink-0 items-center gap-2 text-sm font-bold text-accent-bright transition-colors hover:text-white"
            >
              View leaderboard
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
            )}
          </div>
        </Reveal>

        <div className="mt-10 flex flex-wrap justify-center gap-5">
          {perks.map((p, i) => {
            // Strictly alternating by position: green, gold, green, gold...
            const gold = i % 2 === 1
            const c = gold
              ? { text: 'text-gold', chip: 'bg-gold/[0.12] text-gold', tick: 'bg-gold/[0.14] text-gold', glow: 'rgba(255,200,61,0.10)', ribbon: '#FFC83D' }
              : { text: 'text-accent-bright', chip: 'bg-accent/[0.12] text-accent-bright', tick: 'bg-accent/[0.14] text-accent-bright', glow: 'rgba(0,255,135,0.09)', ribbon: '#00FF87' }
            return (
              <Reveal key={p.title} delay={(i % 3) * 80} className="w-full md:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]">
                <Panel tone={p.ribbon ? (gold ? 'gold' : 'accent') : 'default'} className="h-full" innerClassName="flex h-full flex-col p-7 sm:p-8">
                  {/* A soft wash of the card's colour from the top */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0"
                    style={{ background: `radial-gradient(90% 55% at 30% 0%, ${c.glow}, transparent 70%)` }}
                  />

                  {p.ribbon && (
                    <span
                      className="absolute right-0 top-0 px-5 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#0B0E2A]"
                      style={{ background: c.ribbon, clipPath: 'polygon(10px 0,100% 0,100% 100%,0 100%,0 100%)' }}
                    >
                      {p.ribbon}
                    </span>
                  )}

                  <div className="relative flex h-full flex-col">
                    <span className={`self-start px-3 py-1 text-[12px] font-bold ${c.chip}`} style={{ clipPath: smallCut }}>
                      {p.tag}
                    </span>

                    <span className={`font-display mt-6 text-[3.6rem] leading-none ${c.text}`}>{p.lead}</span>
                    <h3 className="font-display mt-2 text-[2rem] leading-none text-white">{p.title}</h3>
                    <p className="mt-4 text-[15px] leading-relaxed text-muted">{p.desc}</p>

                    <ul className="mt-6 space-y-3.5">
                      {p.steps.map((s) => (
                        <li key={s} className="flex items-center gap-3 text-[15px] text-white">
                          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${c.tick}`}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} className="h-3 w-3" aria-hidden>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </span>
                          {s}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-8">
                      <Button
                        href={p.href ?? signupUrl}
                        external
                        sponsored={p.href ? p.sponsored : true}
                        variant={gold ? 'gold' : 'primary'}
                        className="w-full [&>svg:last-child]:hidden"
                      >
                        {p.cta ?? 'Claim now'}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-[18px] w-[18px]" aria-hidden>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
                        </svg>
                      </Button>
                    </div>
                  </div>
                </Panel>
              </Reveal>
            )
          })}
        </div>

        {/* Fair play warning */}
        <Reveal>
          <div
            className="mx-auto mt-8 flex max-w-3xl items-start gap-3 bg-[#FF6B6B]/[0.08] p-4 shadow-[inset_0_0_0_1px_rgba(255,107,107,0.35)] sm:items-center"
            style={{ clipPath: 'polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px)' }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="#FF6B6B" strokeWidth={2} className="mt-0.5 h-5 w-5 shrink-0 sm:mt-0" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.75h.008M10.29 3.86L1.82 18a1.5 1.5 0 001.29 2.25h17.78A1.5 1.5 0 0022.18 18L13.71 3.86a1.5 1.5 0 00-2.42 0z" />
            </svg>
            <p className="text-[13px] leading-relaxed text-muted">
              <span className="font-bold text-[#FF6B6B]">Fair play: </span>
              Anyone found abusing wagers will be removed and have their rewards and prizes terminated.
            </p>
          </div>
        </Reveal>
      </div>
  )
}

/** Shown on both the Stake.com and Stake.us sides: help setting up an account. */
function AccountHelp({ site }: { site: string }) {
  return (
    <Reveal>
      <div className="mx-auto mt-16 max-w-5xl">
        <Panel innerClassName="flex flex-col items-start gap-6 p-7 sm:flex-row sm:items-center sm:p-8">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#5865F2]/20 text-[#8B9CFF]" style={{ clipPath: smallCut }}>
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7" aria-hidden>
              <path d="M20.3 4.4A19.8 19.8 0 0015.4 3l-.6 1.3a18.3 18.3 0 00-5.5 0L8.7 3a19.7 19.7 0 00-4.9 1.4C.6 9-.3 13.6.1 18.1a19.9 19.9 0 006 3l1.2-2a13 13 0 01-1.9-.9l.4-.3a14.2 14.2 0 0012.1 0l.4.3c-.6.4-1.2.7-1.9.9l1.2 2a19.8 19.8 0 006-3c.5-5.2-.8-9.7-3.5-13.7zM8 15.3c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[2rem] leading-none text-white">Need help creating your account?</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Open a ticket in the FinBuckers Discord and a mod will walk you through signing up on {site} with code {CODE}.
            </p>
          </div>
          <Button href={SOCIALS.discord.href} external variant="outline" className="w-full shrink-0 sm:w-auto">
            Open a Discord ticket
          </Button>
        </Panel>
      </div>
    </Reveal>
  )
}

// Stake.us: the social-casino side. Same code, its own sign-up offer.
const US_OFFERS: { lead: string; title: string; desc: string; gold?: boolean }[] = [
  { lead: '3.5%', title: 'Rakeback', desc: 'A share of every play comes back to you, on everything you play under code BUCK.' },
  { lead: '$25', title: 'Stake Cash', desc: 'Free Stake Cash added to your account when you sign up with code BUCK.', gold: true },
  { lead: '250K', title: 'Gold Coins', desc: 'A quarter of a million Gold Coins to play with from day one.' },
]

function StakeUsWordmark({ className = 'h-10' }: { className?: string }) {
  return (
    <span className="inline-flex items-end gap-1">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/stake-logo.svg" alt="Stake" className={`${className} w-auto`} />
      <span className="font-display mb-[0.2em] text-[1.6rem] leading-none text-gold">.us</span>
    </span>
  )
}

// The same perks on Stake.us. Rakeback is left out here because it's already
// one of the three welcome offers above; the VIP card points at Stake.us.
const US_PERKS: Perk[] = PERKS.filter((p) => p.title !== 'Rakeback').map((p) =>
  p.title === `${PARTNER.name} VIP club`
    ? { ...p, title: `${PARTNER_US.name} VIP club`, href: SIGNUP_URL_US, steps: ["Rise through Stake.us's VIP tiers", 'Collect rakeback and boosts'] }
    : p,
)

function StakeUsRewards() {
  return (
    <>
      {/* Hero offer: the three numbers together, with the code and sign-up */}
      <Reveal>
        <div className="mx-auto mt-12 max-w-5xl">
          <Panel tone="gold" innerClassName="grid gap-8 p-8 sm:p-10 lg:grid-cols-[1.25fr_1fr] lg:items-center">
            <div>
              <StakeUsWordmark />
              <h2 className="font-display mt-5 text-[clamp(2.6rem,6vw,3.6rem)] leading-[0.9] text-white">
                Sign up with code <span className="text-gold">{CODE}</span> and get
              </h2>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {US_OFFERS.map((o) => (
                  <div key={o.title} className="min-w-0 bg-[#0B0E2A] px-1.5 py-4 text-center sm:px-3" style={{ clipPath: smallCut }}>
                    <p className={`font-display text-[clamp(2rem,5vw,2.8rem)] leading-none ${o.gold ? 'text-gold' : 'text-accent-bright'}`}>{o.lead}</p>
                    <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.06em] text-muted sm:text-[11px] sm:tracking-[0.18em]">{o.title}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3 bg-[#0B0E2A] px-5 py-4" style={{ clipPath: smallCut }}>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-faint">Use code</p>
                  <p className="font-display text-[2.4rem] leading-none text-gold">{CODE}</p>
                </div>
                <CopyButton code={CODE} />
              </div>
              <Button href={SIGNUP_URL_US} external sponsored variant="gold" className="w-full">
                Sign up on {PARTNER_US.name}
              </Button>
            </div>
          </Panel>
        </div>
      </Reveal>

      {/* The three offers, each as its own card */}
      <div className="mx-auto mt-16 max-w-6xl">
        <Reveal>
          <h2 className="font-display text-[clamp(2.8rem,7vw,4.5rem)] leading-[0.9] text-white">
            <span className="relative inline-block">
              Your <span className="text-gold">{PARTNER_US.name}</span> welcome
              <HeadingGifts side="right" variant={1} />
            </span>
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
            All three come with code {CODE}, on top of {PARTNER_US.name}&apos;s own bonuses.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {US_OFFERS.map((o, i) => (
            <Reveal key={o.title} delay={i * 80} className="h-full">
              <Panel tone={o.gold ? 'gold' : 'default'} className="h-full" innerClassName="flex h-full flex-col p-7 sm:p-8">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{ background: `radial-gradient(90% 55% at 30% 0%, ${o.gold ? 'rgba(255,200,61,0.10)' : 'rgba(0,255,135,0.09)'}, transparent 70%)` }}
                />
                <div className="relative flex h-full flex-col">
                  <span
                    className={`self-start px-3 py-1 text-[12px] font-bold ${o.gold ? 'bg-gold/[0.12] text-gold' : 'bg-accent/[0.12] text-accent-bright'}`}
                    style={{ clipPath: smallCut }}
                  >
                    With code {CODE}
                  </span>
                  <span className={`font-display mt-6 text-[4.2rem] leading-none ${o.gold ? 'text-gold' : 'text-accent-bright'}`}>{o.lead}</span>
                  <h3 className="font-display mt-2 text-[2rem] leading-none text-white">{o.title}</h3>
                  <p className="mt-4 text-[15px] leading-relaxed text-muted">{o.desc}</p>
                  <div className="mt-auto pt-8">
                    <Button href={SIGNUP_URL_US} external sponsored variant={o.gold ? 'gold' : 'primary'} className="w-full">
                      Claim on {PARTNER_US.name}
                    </Button>
                  </div>
                </div>
              </Panel>
            </Reveal>
          ))}
        </div>
      </div>

      <PerkGrid perks={US_PERKS} site={PARTNER_US.name} signupUrl={SIGNUP_URL_US} />

      <AccountHelp site={PARTNER_US.name} />

      <Reveal>
        <p className="mx-auto mt-14 max-w-md text-center text-[12px] leading-relaxed text-faint">
          Offers apply to {PARTNER_US.name} accounts registered under code {CODE}. {PARTNER_US.name} is a social casino. No
          purchase necessary; void where prohibited. 18+ · Play responsibly.
        </p>
      </Reveal>
    </>
  )
}

export default function RewardsPage() {
  return (
    <div className="px-6 pb-24 pt-[72px]">
      <PageHeader eyebrow={`FinBuck × ${PARTNER.name}`} title={<>Rewards <span className="text-accent-bright">&amp; perks</span></>}>
        Everything you unlock playing under code {CODE}. Pick your Stake below.
      </PageHeader>

      <PlatformSwitch
        us={<StakeUsRewards />}
        com={
          <>

      {/* The two calls to action share a row: the headline prize and the
          sign-up. Everything below depends on one of these two. */}
      <Reveal>
        <div className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-2">
          <Panel tone="gold" innerClassName="flex flex-col items-center p-8 text-center sm:p-10">
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-gold">Headline prize</p>
            <p className="font-display mt-3 text-[clamp(3.5rem,9vw,5.5rem)] leading-none text-gold [text-shadow:0_0_36px_rgba(255,200,61,0.3)]">
              <CountUp value={RACE.prizePool} />
            </p>
            <h2 className="font-display mt-3 text-[2rem] leading-none text-white">Monthly leaderboard</h2>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              Wager under code {CODE} and climb the board. Top {RACE.prizes.length} paid, every month.
            </p>
            <Button href="/leaderboard" variant="ghost" className="mt-7">
              View leaderboard
            </Button>
          </Panel>

          <Panel tone="accent" innerClassName="flex flex-col justify-between gap-7 p-8 sm:p-10">
            <div>
              <PartnerWordmark className="h-10" />
              <h2 className="font-display mt-5 text-[2.4rem] leading-[0.9] text-white">
                Ready to <span className="text-accent-bright">start?</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Sign up under code {CODE} on {PARTNER.name} to unlock all of it.
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 bg-[#0B0E2A] px-5 py-4" style={{ clipPath: smallCut }}>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-faint">Use code</p>
                <p className="font-display text-[2.4rem] leading-none text-accent-bright">{CODE}</p>
              </div>
              <CopyButton code={CODE} />
            </div>

            <Button href={SIGNUP_URL} external sponsored className="w-full">
              Sign up on {PARTNER.name}
            </Button>
          </Panel>
        </div>
      </Reveal>

      {/* Wager milestones: a teaser that links to the full page */}
      <Reveal>
        <div className="mx-auto mt-5 max-w-5xl">
          <Link href="/milestones" className="group block">
            <Panel tone="accent" innerClassName="flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center sm:p-7">
              <span className="flex shrink-0 -space-x-3" aria-hidden>
                {['/coin-bronze.webp', '/coin-silver.webp', '/coin-gold.webp'].map((c) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={c} src={c} alt="" className="h-11 w-11 drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)]" />
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent-bright">New · Wager milestones</span>
                <span className="font-display mt-1 block text-[1.9rem] leading-none text-white">
                  Over <span className="text-accent-bright">${MILESTONES_OVER.toLocaleString('en-US')}</span> to be claimed in wager milestones
                </span>
                <span className="mt-1.5 block text-sm text-muted">
                  {MILESTONES.length} cash rewards from $10K to $2.5M wagered. Resets every leaderboard month.
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-accent-bright transition-colors group-hover:text-white">
                View milestones
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Panel>
          </Link>
        </div>
      </Reveal>

      <PerkGrid perks={PERKS} site={PARTNER.name} signupUrl={SIGNUP_URL} showLeaderboard />

      <AccountHelp site={PARTNER.name} />

      {/* Closing line */}
      <Reveal>
        <p className="mx-auto mt-14 max-w-md text-center text-[12px] leading-relaxed text-faint">
          Perks apply to accounts registered under code {CODE}. The {usd(RACE.prizePool)} leaderboard resets on the{' '}
          {RACE.dayOfMonth}th of every month. 18+ · Gamble responsibly.
        </p>
      </Reveal>
          </>
        }
      />
    </div>
  )
}
