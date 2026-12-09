'use client'

import { useEffect, useState } from 'react'

// The Christmas dressing (snow, lights, icicles, the sleigh, Santa's hat on
// the logo, the snowman on the footer) switches itself on from 1 December to
// 6 January, by the visitor's own clock, and off again after. Nothing has to
// be deployed either side.
//
// ?xmas=1 or ?xmas=0 on any URL forces it on or off for that page view, for
// checking it out of season.

export function inSeason(d = new Date()) {
  const month = d.getMonth() + 1
  return month === 12 || (month === 1 && d.getDate() <= 6)
}

/** False on the server and the first render (no hydration mismatch), then the real answer. */
export function useFestive() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('xmas')
    setOn(q === '1' ? true : q === '0' ? false : inSeason())
  }, [])
  return on
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Small seeded random, so icicles come out the same on every render. */
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
