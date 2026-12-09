'use client'

import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from './season'

/**
 * Every minute or so Santa's sleigh crosses the sky behind the page, drawn in
 * glowing gold line art, with three reindeer (the lead one's red nose
 * blinking) and a trail of sparkle behind. Each pass takes a different
 * height. Skipped for reduced motion.
 */

function Reindeer({ x, lead = false }: { x: number; lead?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {/* Body, neck, head */}
      <ellipse cx="0" cy="40" rx="13" ry="5.5" />
      <path d="M10 37 L17 27" />
      <ellipse cx="19.5" cy="25.5" rx="4.2" ry="2.8" transform="rotate(-18 19.5 25.5)" />
      {/* Antlers */}
      <path d="M17 23 L14 15 M15.4 19 L11.5 17 M14.8 16.6 L16.8 12.5 M19 22.5 L21 14 M20.3 17.5 L24 15.5 M20.8 15.5 L19.6 11.6" />
      {/* Legs, mid-gallop */}
      <path d="M-9 44 L-15 50 M-5 45 L-8 52 M7 44 L13 50 M10 44 L17 47" />
      {/* Tail */}
      <path d="M-13 38 L-17 35" />
      {lead && <circle className="xmas-nose" cx="24.2" cy="24.4" r="2.1" fill="#FF3B3B" stroke="none" />}
    </g>
  )
}

export default function Sleigh() {
  const [pass, setPass] = useState<{ id: number; top: number } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const schedule = (ms: number) => {
    timer.current = setTimeout(() => setPass({ id: Date.now(), top: 12 + Math.random() * 30 }), ms)
  }

  useEffect(() => {
    if (prefersReducedMotion()) return
    schedule(4000)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  if (!pass) return null

  return (
    <div
      key={pass.id}
      aria-hidden
      className="xmas-sleigh pointer-events-none fixed left-0 z-[44]"
      style={{ top: `${pass.top}vh` }}
      onAnimationEnd={(e) => {
        if (e.target !== e.currentTarget) return
        setPass(null)
        schedule(45000 + Math.random() * 30000)
      }}
    >
      <div className="xmas-bob relative">
        {/* Sparkle trail */}
        <span className="xmas-trail absolute right-[78%] top-[44px] h-[3px] w-[260px]" />
        <svg
          width="270"
          height="64"
          viewBox="-6 6 276 54"
          fill="none"
          stroke="#FFD66B"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: 'drop-shadow(0 0 5px rgba(255,200,61,0.75))' }}
        >
          {/* Sleigh: runner with a curled front, body, Santa and his sack */}
          <path d="M4 52 L92 52 C102 52 106 44 100 40" />
          <path d="M18 52 L22 46 M76 52 L72 46" />
          <path d="M10 30 C8 40 12 46 22 46 L80 46 C88 46 92 40 92 34 L72 34 C66 34 62 30 62 24 L14 24 C10 24 9 27 10 30 Z" fill="rgba(255,59,59,0.35)" />
          <circle cx="30" cy="18" r="8" fill="rgba(255,200,61,0.25)" />
          <circle cx="51" cy="17" r="6.5" fill="rgba(255,59,59,0.45)" />
          <circle cx="54" cy="8.5" r="3.6" fill="rgba(255,230,200,0.35)" />
          <path d="M50.6 6.5 L55 0.5 L59.5 5.2" fill="rgba(255,59,59,0.6)" />
          <circle cx="59.8" cy="5.4" r="1.3" fill="#FFFFFF" stroke="none" />
          {/* Reins */}
          <path d="M57 20 C100 26 140 32 196 30" strokeWidth="0.9" opacity="0.8" />
          <Reindeer x={140} />
          <Reindeer x={182} />
          <Reindeer x={224} lead />
        </svg>
      </div>
    </div>
  )
}
