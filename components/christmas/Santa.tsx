'use client'

import { useId, useMemo, type CSSProperties } from 'react'
import { useFestive } from './season'

/**
 * Santa peeking over an edge: hat, rosy cheeks and beard above the edge, a
 * red and a green mitten gripping it. Every few seconds he ducks down behind
 * the edge and pops back up (the head is clipped at the edge line, so he
 * really goes behind it). Each one picks its own timing, so a page of them
 * doesn't bob in unison.
 *
 * The SVG's edge line is 8/54 of its height up from the bottom. Place it so
 * that line sits on the top edge of whatever he's peeking over:
 *   card:    <Santa className="absolute right-6" style={{ top: -46 }} />  (64px wide, 54 tall)
 *   heading: <Santa size="0.62em" ... />  (sizes in em, to follow the text)
 *
 * Renders nothing out of season (see season.ts).
 */
export default function Santa({
  className = '',
  style,
  size = 64,
}: {
  className?: string
  style?: CSSProperties
  /** Width: px number, or any CSS length (e.g. "0.62em" to scale with a heading). */
  size?: number | string
}) {
  const on = useFestive()
  const id = useId().replace(/:/g, '')
  // Each Santa ducks on his own rhythm.
  const timing = useMemo(() => ({ delay: -Math.random() * 7, dur: 6 + Math.random() * 3 }), [])
  if (!on) return null

  return (
    <svg
      aria-hidden
      viewBox="0 0 64 54"
      className={`pointer-events-none z-20 ${className}`}
      style={{ width: size, height: 'auto', overflow: 'visible', filter: 'drop-shadow(0 3px 4px rgba(4,6,30,0.45))', ...style }}
    >
      <defs>
        <clipPath id={`${id}-above`}>
          <rect x="-20" y="-40" width="104" height="86" />
        </clipPath>
        <linearGradient id={`${id}-hat`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF4D4D" />
          <stop offset="1" stopColor="#B3121F" />
        </linearGradient>
      </defs>

      {/* Everything above the edge (y = 46), ducking now and then */}
      <g clipPath={`url(#${id}-above)`}>
        <g
          className="xmas-santa-head"
          style={{ animationDelay: `${timing.delay}s`, animationDuration: `${timing.dur}s` } as CSSProperties}
        >
          {/* Beard, behind the face */}
          <path d="M18 31 C15 38 17 46 22 50 L42 50 C47 46 49 38 46 31 C41 37 23 37 18 31 Z" fill="#FFFFFF" />
          <path d="M19 40 C21 42 23 41 24 43 M40 43 C41 41 43 42 45 40 M28 46 C30 44 34 44 36 46" stroke="#D9E3F5" strokeWidth="1.1" fill="none" strokeLinecap="round" />
          {/* Face */}
          <ellipse cx="32" cy="29" rx="10.5" ry="9.5" fill="#F8CBA6" />
          <circle cx="25.2" cy="31.5" r="2.4" fill="#FF8C8C" opacity="0.55" />
          <circle cx="38.8" cy="31.5" r="2.4" fill="#FF8C8C" opacity="0.55" />
          {/* Happy closed eyes */}
          <path d="M26.2 27.6 q1.8 -2.2 3.6 0 M34.2 27.6 q1.8 -2.2 3.6 0" stroke="#3A2320" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          {/* Moustache and nose */}
          <path d="M32 34 C29 31.8 24.2 32.6 23.4 36 C26.6 37.4 29.6 36.8 32 35.2 C34.4 36.8 37.4 37.4 40.6 36 C39.8 32.6 35 31.8 32 34 Z" fill="#FFFFFF" />
          <circle cx="32" cy="31.6" r="2.3" fill="#F2917F" />
          {/* Hat, flopping to the right */}
          <path d="M15 21 C16.5 9 27 2.5 37.5 3.4 C45.5 4 51 8.6 53.6 15.2 C50 13 45.6 13.4 43.4 16.4 C45.4 17.8 47 19.6 47.6 21 Z" fill={`url(#${id}-hat)`} />
          <rect x="12.5" y="17.5" width="39" height="7.5" rx="3.75" fill="#F4F7FF" />
          <circle cx="54.2" cy="15.6" r="3.9" fill="#FFFFFF" />
        </g>
      </g>

      {/* Mittens over the edge, in front of it */}
      <g>
        <rect x="5" y="39" width="12" height="3.6" rx="1.5" fill="#F4F7FF" />
        <path d="M5.5 42 L16.5 42 L16.5 50 C16.5 53 14 54 11 54 C8 54 5.5 53 5.5 50 Z" fill="#D71F2E" />
        <path d="M5.5 45 C3 45 2.5 49 5.5 49.5" fill="#D71F2E" />
        <rect x="47" y="39" width="12" height="3.6" rx="1.5" fill="#F4F7FF" />
        <path d="M47.5 42 L58.5 42 L58.5 50 C58.5 53 56 54 53 54 C50 54 47.5 53 47.5 50 Z" fill="#0FA35A" />
        <path d="M58.5 45 C61 45 61.5 49 58.5 49.5" fill="#0FA35A" />
      </g>
    </svg>
  )
}
