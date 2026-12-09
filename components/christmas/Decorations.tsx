'use client'

import { useId, type CSSProperties } from 'react'
import { useFestive } from './season'

/**
 * Small Christmas touches that live inside existing components: Santa's hat
 * on the FinBuck wordmark and on the last letter of each big heading, and a
 * snow drift with a snowman along the top of
 * the footer. Each renders nothing out of season (see season.ts).
 */

/** Santa's hat: red cone flopping to the right, fur band, bobble. 40×32. */
function Hat({ className = '', style }: { className?: string; style?: CSSProperties }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg aria-hidden viewBox="0 0 40 32" className={`pointer-events-none ${className}`} style={style}>
      <defs>
        <linearGradient id={`${id}-red`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF4D4D" />
          <stop offset="1" stopColor="#B3121F" />
        </linearGradient>
      </defs>
      {/* Cone, flopping over to the right */}
      <path d="M5 25 C7 14 13 5 23 3 C30 1.6 35 5 36.5 12 C34 9 30 8.4 27.6 10.6 C30 15 31.5 20 32 25 Z" fill={`url(#${id}-red)`} />
      {/* Fur band */}
      <rect x="2" y="22.5" width="33" height="8" rx="4" fill="#F4F7FF" />
      <path d="M5 26.5 Q9 24.5 13 26.5 T21 26.5 T29 26.5" stroke="#D2DCF0" strokeWidth="1" fill="none" />
      {/* Bobble */}
      <circle cx="36" cy="13.5" r="4" fill="#FFFFFF" />
    </svg>
  )
}

export function SantaHat({ size = 'md' }: { size?: 'md' | 'sm' }) {
  const on = useFestive()
  if (!on) return null
  const w = size === 'md' ? 30 : 24
  return (
    <Hat
      className="xmas-hat absolute z-10"
      style={{ width: w, height: w * 0.8, left: size === 'md' ? -11 : -9, top: size === 'md' ? -13 : -11 }}
    />
  )
}

/**
 * Santa's hat on the last letter of a heading. Put it straight after the
 * heading's text: it's a zero-width marker that follows the last letter
 * wherever the line wraps, and the hat sits on that letter's top-right
 * corner. Sized in em, so it scales with the heading.
 */
export function HeadingHat() {
  const on = useFestive()
  if (!on) return null
  return (
    // The marker is exactly cap height (Big Shoulders' capitals are 0.8em),
    // so its top is the top of the last letter. The brim rests there, over the
    // letter's right two-thirds, tipped to the right onto the corner.
    <span aria-hidden className="pointer-events-none relative inline-block h-[0.8em] w-0 align-baseline">
      <Hat
        className="absolute"
        style={{ width: '0.46em', height: '0.368em', left: '-0.33em', bottom: 'calc(100% - 0.05em)', transform: 'rotate(14deg)', transformOrigin: '45% 90%' }}
      />
    </span>
  )
}

export function SnowDrift() {
  const on = useFestive()
  if (!on) return null
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-full -mb-[2px] h-[26px]">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1200 26" preserveAspectRatio="none">
        <defs>
          <linearGradient id="xmas-drift" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#C9DAF8" />
          </linearGradient>
        </defs>
        <path
          d="M0 26 L0 18 C40 12 70 16 110 13 C160 9 190 17 240 15 C300 12 330 6 390 10 C440 14 470 18 530 14 C580 10 620 8 680 12 C730 16 770 19 830 14 C880 10 920 6 980 11 C1030 15 1080 17 1130 12 C1160 9 1185 13 1200 14 L1200 26 Z"
          fill="url(#xmas-drift)"
        />
      </svg>
      <Snowman />
    </div>
  )
}

/** A snowman in a FinBuck-green scarf, standing on the drift. */
function Snowman() {
  return (
    <svg width="58" height="78" viewBox="0 0 58 78" className="absolute bottom-[6px] right-[7%]" style={{ filter: 'drop-shadow(0 4px 6px rgba(4,6,30,0.5))' }}>
      <defs>
        <radialGradient id="xmas-snowball" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#C4D5F5" />
        </radialGradient>
      </defs>
      {/* Twig arms */}
      <path d="M14 44 L3 36 M7 39 L4 33 M44 44 L55 37 M51 40 L54 34" stroke="#6B4A2E" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="29" cy="62" r="15" fill="url(#xmas-snowball)" />
      <circle cx="29" cy="40" r="11.5" fill="url(#xmas-snowball)" />
      <circle cx="29" cy="22" r="9" fill="url(#xmas-snowball)" />
      {/* Buttons */}
      <circle cx="29" cy="37" r="1.4" fill="#1B1E3D" />
      <circle cx="29" cy="43" r="1.4" fill="#1B1E3D" />
      <circle cx="29" cy="58" r="1.6" fill="#1B1E3D" />
      {/* Face */}
      <circle cx="25.8" cy="20" r="1.2" fill="#1B1E3D" />
      <circle cx="32.2" cy="20" r="1.2" fill="#1B1E3D" />
      <path d="M29 23 L38 25 L29 25.4 Z" fill="#FF8A2B" />
      <path d="M25 27 Q29 29.5 33 27" stroke="#1B1E3D" strokeWidth="1.1" strokeLinecap="round" fill="none" strokeDasharray="0.1 2.2" />
      {/* Scarf in FinBuck green */}
      <path d="M19.5 29.5 Q29 34 38.5 29.5 L38.5 33 Q29 37.5 19.5 33 Z" fill="#00C96A" />
      <path d="M33 32 L35 42 L39.5 41 L36.5 31.5 Z" fill="#00FF87" />
      {/* Top hat */}
      <rect x="20" y="12.5" width="18" height="2.6" rx="1.2" fill="#14172F" />
      <rect x="23" y="3" width="12" height="10" rx="1" fill="#14172F" />
      <rect x="23" y="9.6" width="12" height="2" fill="#FF3B3B" />
    </svg>
  )
}
