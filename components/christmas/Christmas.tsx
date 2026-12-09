'use client'

import { useEffect, useState } from 'react'
import Greeting from './Greeting'
import RoofLights from './RoofLights'
import Snowfall from './Snowfall'
import { useFestive } from './season'

/**
 * The site-wide Christmas layer, mounted once in app/layout.tsx: snow over
 * every page and the navbar dressed in snow, icicles and lights. A snowflake
 * button in the corner lets a visitor turn the snow off (remembered in this
 * browser); the
 * lights stay up. It also sets html.xmas, which dresses the big headings
 * (see globals.css). Out of season it renders nothing (see season.ts).
 */

const KEY = 'fb-snow'

export default function Christmas() {
  const on = useFestive()
  const [snow, setSnow] = useState(true)

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === 'off') setSnow(false)
    } catch {
      /* storage blocked: snow stays on */
    }
  }, [])

  // Festive headings (globals.css, html.xmas).
  useEffect(() => {
    document.documentElement.classList.toggle('xmas', on)
    return () => document.documentElement.classList.remove('xmas')
  }, [on])

  if (!on) return null

  const toggle = () => {
    setSnow((s) => {
      try {
        localStorage.setItem(KEY, s ? 'off' : 'on')
      } catch {
        /* not remembered, still toggles */
      }
      return !s
    })
  }

  return (
    <>
      <RoofLights />
      <Greeting />
      {snow && <Snowfall />}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={snow}
        aria-label={snow ? 'Turn snow off' : 'Turn snow on'}
        title={snow ? 'Turn snow off' : 'Let it snow'}
        className={`fixed bottom-4 left-4 z-[46] flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-ink-deep/80 shadow-[0_6px_20px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors hover:text-white ${
          snow ? 'text-[#BFE0FF]' : 'text-faint'
        }`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className="h-5 w-5">
          <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3.6 10.4L6.3 9.5 5.6 6.7M18.4 17.3l-.7-2.8 2.7-.9M3.6 13.6l2.7.9-.7 2.8M18.4 6.7l-.7 2.8 2.7.9" />
          {!snow && <path d="M4 4l16 16" stroke="#FF6B6B" />}
        </svg>
      </button>
    </>
  )
}
