import { useEffect, useRef } from 'react'
import { styled } from 'styled-system/jsx'

const Canvas = styled.canvas

const STREAKS = 9
const LEAVES = 16
const LEAF_COLORS = ['223,138,66', '245,200,161', '190,96,40']

type Streak = { y: number; speed: number; length: number; amp: number; freq: number; phase: number; offset: number; alpha: number }
type Leaf = { x: number; y: number; size: number; fall: number; drift: number; spin: number; angle: number; flip: number; color: string; alpha: number }

// The name, drawn: a cool breeze (涼風) carrying autumn leaves (千秋) across the section
const ProducerBreeze = ({ className }: { className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const observer = new ResizeObserver(() => {
      resize()
      if (reduce) draw(0, 0)
    })
    observer.observe(canvas)

    const streaks: Streak[] = Array.from({ length: STREAKS }, () => ({
      y: 0.08 + Math.random() * 0.84,
      speed: 70 + Math.random() * 90,
      length: 180 + Math.random() * 320,
      amp: 6 + Math.random() * 22,
      freq: 0.004 + Math.random() * 0.006,
      phase: Math.random() * Math.PI * 2,
      offset: Math.random() * 3000,
      alpha: 0.12 + Math.random() * 0.2,
    }))

    const spawn = (leaf: Partial<Leaf>, anywhere: boolean): Leaf => {
      const fromTop = Math.random() < 0.45
      return Object.assign(leaf, {
        x: anywhere ? Math.random() * width : fromTop ? Math.random() * width * 0.8 : -20,
        y: anywhere ? Math.random() * height : fromTop ? -20 : Math.random() * height * 0.7,
        size: 5 + Math.random() * 6,
        fall: 14 + Math.random() * 22,
        drift: 28 + Math.random() * 40,
        spin: (Math.random() - 0.5) * 2.4,
        angle: Math.random() * Math.PI * 2,
        flip: Math.random() * Math.PI * 2,
        color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
        alpha: 0.35 + Math.random() * 0.4,
      })
    }
    const leaves = Array.from({ length: LEAVES }, () => spawn({}, true))

    const drawLeaf = (leaf: Leaf) => {
      const s = leaf.size
      ctx.save()
      ctx.translate(leaf.x, leaf.y)
      ctx.rotate(leaf.angle)
      // Squash one axis with the flip phase so the leaf seems to tumble in 3D
      ctx.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(leaf.flip)))
      ctx.fillStyle = `rgba(${leaf.color},${leaf.alpha})`
      ctx.beginPath()
      ctx.moveTo(-s, 0)
      ctx.quadraticCurveTo(0, -s * 0.75, s, 0)
      ctx.quadraticCurveTo(0, s * 0.75, -s, 0)
      ctx.fill()
      ctx.restore()
    }

    const draw = (t: number, dt: number) => {
      ctx.clearRect(0, 0, width, height)
      // Shared gust so the streaks and leaves surge together
      const gust = 0.75 + 0.5 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.45), 3)

      ctx.lineWidth = 1
      ctx.lineCap = 'round'
      for (const streak of streaks) {
        const span = width + streak.length * 2
        const head = ((t * streak.speed * gust + streak.offset) % span) - streak.length
        const tail = head - streak.length
        const base = streak.y * height
        const gradient = ctx.createLinearGradient(tail, 0, head, 0)
        gradient.addColorStop(0, 'rgba(179,191,203,0)')
        gradient.addColorStop(0.7, `rgba(179,191,203,${streak.alpha})`)
        gradient.addColorStop(1, 'rgba(179,191,203,0)')
        ctx.strokeStyle = gradient
        ctx.beginPath()
        for (let x = Math.max(tail, -10); x <= Math.min(head, width + 10); x += 8) {
          const y = base + streak.amp * Math.sin(x * streak.freq + streak.phase + t * 0.5)
          if (x === Math.max(tail, -10)) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }

      for (const leaf of leaves) {
        leaf.x += (leaf.drift * gust + Math.sin(t * 0.8 + leaf.flip) * 10) * dt
        leaf.y += (leaf.fall + Math.sin(t * 1.3 + leaf.angle) * 8) * dt
        leaf.angle += leaf.spin * dt
        leaf.flip += 1.6 * dt
        if (leaf.x > width + 30 || leaf.y > height + 30) spawn(leaf, false)
        drawLeaf(leaf)
      }
    }

    let frame = 0
    let visible = true
    let clock = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      clock += dt
      last = now
      draw(clock, dt)
      if (visible) frame = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !reduce) {
        last = performance.now()
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(tick)
      }
    })
    if (reduce) draw(0, 0)
    else io.observe(canvas)

    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      observer.disconnect()
    }
  }, [])

  return <Canvas ref={ref} aria-hidden className={className} width="100%" height="100%" display="block" pointerEvents="none" />
}

export default ProducerBreeze
