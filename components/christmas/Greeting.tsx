'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react'
import Panel from '../Panel'

/**
 * FinBuck's Christmas greeting: a card that slides up in the bottom-right
 * corner shortly after someone opens the site, with FinBuck in a Santa hat
 * leaning out over its top edge. Once per visit (sessionStorage), so moving
 * between pages doesn't bring it back; closing it puts it away for the rest
 * of the visit. Mounted from Christmas.tsx, so it only shows in season.
 *
 * public/finbuck-santa.webp is cut out of "Festive Santa Portrait Pointing
 * Up.png", which had a checkerboard baked in where its transparency should be.
 */

const KEY = 'fb-xmas-greeting'

export default function Greeting() {
  const [state, setState] = useState<'hidden' | 'in' | 'out'>('hidden')

  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY)) return
    } catch {
      /* storage blocked: show it anyway */
    }
    const t = setTimeout(() => setState('in'), 1200)
    return () => clearTimeout(t)
  }, [])

  const close = () => {
    setState('out')
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* not remembered */
    }
  }

  if (state === 'hidden') return null

  return (
    <aside
      aria-label="Merry Christmas from FinBuck"
      className={`xmas-greeting fixed bottom-4 right-4 z-[47] w-[min(390px,calc(100vw-32px))] pt-16 ${state === 'out' ? 'xmas-greeting-out' : ''}`}
      onAnimationEnd={() => state === 'out' && setState('hidden')}
    >
      {/* FinBuck, leaning out over the top of the card */}
      <img
        src="/finbuck-santa.webp"
        alt="FinBuck in a Santa hat"
        width={420}
        height={638}
        className="pointer-events-none absolute bottom-[1px] right-0 z-10 w-[150px] drop-shadow-[0_10px_18px_rgba(0,0,0,0.5)] sm:w-[170px]"
        // Same cut as the card's bottom-right corner, so the photo doesn't poke past it.
        style={{ clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 17px), calc(100% - 17px) 100%, 0 100%)' }}
      />
      <Panel tone="accent" santa={false} innerClassName="relative px-6 pb-5 pt-11">
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute left-2 top-2 z-20 flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <div className="pr-[128px] sm:pr-[150px]">
          <p className="text-base font-semibold leading-snug text-white">
            &ldquo;Merry Christmas to all my <span className="whitespace-nowrap">bucks <span aria-label="love">❤️</span>&rdquo;</span>
          </p>
          <p className="mt-2 text-base font-semibold text-white">— FinBuck</p>
        </div>
      </Panel>
    </aside>
  )
}
