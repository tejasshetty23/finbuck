'use client'

import { useEffect, useRef } from 'react'

/**
 * Snow over the whole site, on one canvas that ignores the pointer.
 *
 * Flakes come in depths: far ones are small, faint and slow, near ones big,
 * bright and quick, so the snow has parallax. About one in seven near flakes
 * is a six-armed crystal that turns as it falls. A slow wind leans the lot one
 * way then the other, and the cursor brushes flakes aside as it moves through
 * them. Both flake shapes are drawn once to small sprite canvases and stamped
 * from there, which keeps a full screen of snow cheap.
 *
 * Off entirely for anyone who has asked for reduced motion.
 */

type Flake = {
  x: number
  y: number
  z: number // depth, 0.25 (far) to 1 (near)
  size: number
  vy: number
  vx: number // push from the cursor, decays
  phase: number
  sway: number
  crystal: boolean
  angle: number
  spin: number
}

function sprite(draw: (c: CanvasRenderingContext2D, s: number) => void, s = 64) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = s
  draw(canvas.getContext('2d')!, s)
  return canvas
}

const dotSprite = () =>
  sprite((c, s) => {
    const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.35, 'rgba(255,255,255,0.85)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, s, s)
  })

const crystalSprite = () =>
  sprite((c, s) => {
    const r = s * 0.42
    c.translate(s / 2, s / 2)
    c.strokeStyle = 'rgba(235,245,255,0.95)'
    c.lineCap = 'round'
    c.shadowColor = 'rgba(190,220,255,0.9)'
    c.shadowBlur = 4
    for (let i = 0; i < 6; i++) {
      c.lineWidth = 2.6
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, -r)
      c.stroke()
      // Two pairs of side branches per arm.
      c.lineWidth = 1.8
      for (const [at, len] of [
        [0.45, 0.28],
        [0.72, 0.2],
      ]) {
        c.beginPath()
        c.moveTo(-r * len, -r * at - r * len * 0.8)
        c.lineTo(0, -r * at)
        c.lineTo(r * len, -r * at - r * len * 0.8)
        c.stroke()
      }
      c.rotate(Math.PI / 3)
    }
  })

export default function Snowfall() {
  const ref = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dot = dotSprite()
    const crystal = crystalSprite()
    let w = 0
    let h = 0
    let flakes: Flake[] = []
    const pointer = { x: -9999, y: -9999, vx: 0 }

    const make = (anywhere: boolean): Flake => {
      const z = 0.25 + Math.random() * 0.75
      const isCrystal = z > 0.7 && Math.random() < 0.15
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -20 - Math.random() * 40,
        z,
        size: isCrystal ? 9 + z * 11 : 3 + z * 7,
        vy: 0.35 + z * 1.05,
        vx: 0,
        phase: Math.random() * Math.PI * 2,
        sway: 0.3 + z * 0.9,
        crystal: isCrystal,
        angle: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.02,
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const want = Math.min(190, Math.round((w * h) / 8500))
      if (flakes.length > want) flakes.length = want
      while (flakes.length < want) flakes.push(make(true))
    }
    resize()
    window.addEventListener('resize', resize)

    const onMove = (e: PointerEvent) => {
      pointer.vx = e.clientX - pointer.x
      pointer.x = e.clientX
      pointer.y = e.clientY
    }
    const onLeave = () => {
      pointer.x = pointer.y = -9999
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(50, now - last) / 16.67
      last = now
      // A slow breeze that leans one way, then the other.
      const wind = Math.sin(now / 5200) * 0.45 + Math.sin(now / 1900) * 0.15

      ctx.clearRect(0, 0, w, h)
      for (const f of flakes) {
        f.phase += 0.018 * dt
        f.y += f.vy * dt
        f.x += (Math.sin(f.phase) * f.sway * 0.6 + wind * f.z + f.vx) * dt
        f.vx *= 0.94

        // The cursor brushes nearby flakes aside.
        const dx = f.x - pointer.x
        const dy = f.y - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < 90 * 90 && d2 > 1) {
          const d = Math.sqrt(d2)
          const push = (1 - d / 90) * 1.6 * f.z
          f.vx += (dx / d) * push + pointer.vx * 0.01
          f.y += (dy / d) * push * 0.6
        }

        if (f.y > h + 20 || f.x < -40 || f.x > w + 40) {
          Object.assign(f, make(false))
          if (f.x < 0 || f.x > w) f.x = Math.random() * w
        }

        ctx.globalAlpha = 0.25 + f.z * 0.6
        if (f.crystal) {
          f.angle += f.spin * dt
          ctx.save()
          ctx.translate(f.x, f.y)
          ctx.rotate(f.angle)
          ctx.drawImage(crystal, -f.size / 2, -f.size / 2, f.size, f.size)
          ctx.restore()
        } else {
          ctx.drawImage(dot, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size)
        }
      }
      pointer.vx *= 0.8
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[45] h-full w-full" />
}
