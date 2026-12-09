'use client'

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { seeded } from './season'

/**
 * Dresses the floating navbar pill like a snowy roofline: a lumpy cap of snow
 * along its top edge, icicles hanging from its underside (a few of them
 * dripping), and a string of big old-fashioned bulbs swagged beneath, glowing
 * and chasing in turn.
 *
 * It's a separate fixed layer that mirrors the navbar's own box (same
 * padding, same max width), so the navbar itself is untouched. The snow cap
 * sits just above the navbar; the icicles and lights just below it, so the
 * navbar's dropdowns and the mobile menu still cover them.
 */

const BULB_COLORS = ['#FF3B3B', '#00FF87', '#FFC83D', '#3FA9FF', '#FF5FD2']

/** Where the pill's rounded ends stop and its flat edges begin. */
const END = 30
/** The pill's height. */
const PILL_H = 60

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T | null>(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

/** Snow piled along the top edge, lumpy, tapering off at both ends. */
function capPath(w: number) {
  const rnd = seeded(11)
  const base = 9 // the pill's top edge, in this SVG
  const x0 = END - 12
  const x1 = w - END + 12
  let top = `M${x0},${base + 2}`
  let x = x0
  while (x < x1) {
    const step = 26 + rnd() * 34
    const nx = Math.min(x1, x + step)
    const taper = Math.min(1, (x - x0) / 60, (x1 - nx) / 60)
    const lift = (4 + rnd() * 6) * Math.max(0.15, taper)
    top += ` Q${(x + nx) / 2},${base - lift * 2} ${nx},${base - lift * 0.3}`
    x = nx
  }
  // Back along the underside: the snow overhangs the edge in soft scallops.
  let under = ` L${x1},${base + 2}`
  x = x1
  while (x > x0) {
    const step = 14 + rnd() * 22
    const nx = Math.max(x0, x - step)
    under += ` Q${(x + nx) / 2},${base + 5 + rnd() * 5} ${nx},${base + 3}`
    x = nx
  }
  return top + under + ' Z'
}

type Icicle = { x: number; hw: number; len: number }

function makeIcicles(w: number) {
  const rnd = seeded(29)
  const out: Icicle[] = []
  let x = END + 4
  while (x < w - END - 4) {
    const hw = 2 + rnd() * 2.8
    // Mostly short, now and then a long one.
    const len = rnd() < 0.16 ? 18 + rnd() * 18 : 4 + rnd() * 11
    out.push({ x, hw, len })
    x += hw * 1.6 + rnd() * 12
  }
  return out
}

export default function RoofLights() {
  const [ref, w] = useWidth<HTMLDivElement>()

  const cap = useMemo(() => (w ? capPath(w) : ''), [w])
  const icicles = useMemo(() => (w ? makeIcicles(w) : []), [w])
  const iciclePath = icicles
    .map(({ x, hw, len }) => `M${x - hw},0 C${x - hw * 0.6},${len * 0.5} ${x - 0.8},${len * 0.85} ${x},${len} C${x + 0.8},${len * 0.85} ${x + hw * 0.6},${len * 0.5} ${x + hw},0 Z`)
    .join(' ')
  const shinePath = icicles
    .filter((i) => i.len > 8)
    .map(({ x, hw, len }) => `M${x - hw * 0.45},1.5 Q${x - hw * 0.35},${len * 0.45} ${x - 0.4},${len * 0.75}`)
    .join(' ')
  // Drips from the longest icicles.
  const drips = icicles
    .filter((i) => i.len > 22)
    .slice(0, 8)
    .map((i, n) => ({ ...i, delay: (n * 1.7) % 6, dur: 4.5 + ((n * 1.3) % 3) }))

  // The light string: hooks along the flat underside, the wire sagging between
  // them, three bulbs on each swag.
  const lights = useMemo(() => {
    if (!w) return { wire: '', hooks: [] as number[], bulbs: [] as { x: number; y: number; i: number }[] }
    const x0 = END + 10
    const x1 = w - END - 10
    const spans = Math.max(2, Math.round((x1 - x0) / (w < 640 ? 95 : 125)))
    const step = (x1 - x0) / spans
    const sag = w < 640 ? 13 : 17
    const hooks = Array.from({ length: spans + 1 }, (_, i) => x0 + i * step)
    let wire = `M${hooks[0]},2`
    const bulbs: { x: number; y: number; i: number }[] = []
    for (let s = 0; s < spans; s++) {
      const a = hooks[s]
      wire += ` Q${a + step / 2},${2 + sag * 2} ${a + step},2`
      for (const t of [0.22, 0.5, 0.78]) bulbs.push({ x: a + step * t, y: 2 + 4 * sag * t * (1 - t), i: bulbs.length })
    }
    return { wire, hooks, bulbs }
  }, [w])

  // Two fixed layers in the navbar's own box: one over the navbar (z 51) for
  // the snow cap, one under it (z 49) for everything hanging below.
  const frame = 'pointer-events-none fixed left-0 right-0 top-0 px-3 pt-3 sm:px-5'
  const box = 'relative mx-auto max-w-[1400px]'

  return (
    <>
      <div aria-hidden className={`${frame} z-[49]`}>
        <div ref={ref} className={box} style={{ height: PILL_H }} />
      </div>
      {w > 0 && (
        <div aria-hidden className={`${frame} z-[51]`}>
          <div className={box} style={{ height: PILL_H }}>
            <svg className="absolute left-0 overflow-visible" style={{ top: -9 }} width={w} height={20}>
              <defs>
                <linearGradient id="xmas-cap" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#FFFFFF" />
                  <stop offset="1" stopColor="#D5E4FF" />
                </linearGradient>
              </defs>
              <path d={cap} fill="url(#xmas-cap)" style={{ filter: 'drop-shadow(0 2px 3px rgba(4,6,30,0.45))' }} />
            </svg>
          </div>
        </div>
      )}
      {w > 0 && (
        <div aria-hidden className={`${frame} z-[49]`}>
          <div className={box} style={{ height: PILL_H }}>
            {/* Below the navbar: icicles, then the lights over them */}
            <div className="absolute left-0" style={{ top: PILL_H - 2, width: w }}>
              <svg className="absolute left-0 top-0 overflow-visible" width={w} height={40}>
                <defs>
                  <linearGradient id="xmas-ice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="rgba(250,253,255,1)" />
                    <stop offset="0.5" stopColor="rgba(215,235,255,0.9)" />
                    <stop offset="1" stopColor="rgba(170,215,255,0.45)" />
                  </linearGradient>
                </defs>
                <path d={iciclePath} fill="url(#xmas-ice)" />
                <path d={shinePath} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={0.8} strokeLinecap="round" />
                <path d={lights.wire} fill="none" stroke="#0E3B24" strokeWidth={1.6} />
                {lights.hooks.map((x) => (
                  <circle key={x} cx={x} cy={2} r={1.8} fill="#0E3B24" />
                ))}
              </svg>

              {drips.map((d) => (
                <span
                  key={d.x}
                  className="xmas-drip absolute"
                  style={{ left: d.x - 1.5, top: d.len - 2, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` } as CSSProperties}
                />
              ))}

              {lights.bulbs.map(({ x, y, i }) => {
                const color = BULB_COLORS[i % BULB_COLORS.length]
                return (
                  <span
                    key={i}
                    className="xmas-bulb absolute"
                    style={
                      {
                        left: x,
                        top: y,
                        '--c': color,
                        // Three groups taking turns, so the string "chases".
                        '--delay': `${(i % 3) * 0.8}s`,
                        '--sway-delay': `${-(i * 0.37) % 3}s`,
                      } as CSSProperties
                    }
                  >
                    <span className="xmas-halo" />
                    <svg width="11" height="18" viewBox="0 0 11 18" className="relative">
                      <rect x="3.2" y="0" width="4.6" height="4.5" rx="1" fill="#14482D" />
                      <path className="xmas-glass" d="M5.5 4 C1.4 6 0.2 10.5 2.2 14.6 C3.4 17.4 7.6 17.4 8.8 14.6 C10.8 10.5 9.6 6 5.5 4 Z" fill={color} />
                      <ellipse className="xmas-glass" cx="5.5" cy="11.5" rx="2.4" ry="3.4" fill="rgba(255,255,255,0.35)" />
                      <ellipse cx="3.9" cy="9.6" rx="0.9" ry="2.4" fill="rgba(255,255,255,0.7)" />
                    </svg>
                  </span>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
