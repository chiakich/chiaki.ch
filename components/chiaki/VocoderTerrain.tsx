import { useEffect, useRef } from 'react'
import { styled } from 'styled-system/jsx'

const Canvas = styled.canvas

const ROWS = 40
const ROW_SPACING = 0.16
const COL_SPACING = 0.1
const CAMERA_HEIGHT = 1.6
const NEAR = 1.6
const SPEED = 0.3
const BPM = 112
const ALPHA_STEPS = 12
const MIST = [179, 191, 203]
const ORANGE = [223, 138, 66]

// Grid of points scrolling towards the viewer, its heights moving like a mirrored spectrum analyser
const VocoderTerrain = ({ className }: { className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    const resize = () => {
      // A soft backdrop; full DPR buys nothing but fill cost here
      const dpr = Math.min(1.25, window.devicePixelRatio || 1)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const observer = new ResizeObserver(() => {
      resize()
      if (reduce) draw(0)
    })
    observer.observe(canvas)

    const styles = [MIST, ORANGE].flatMap(([r, g, b]) => Array.from({ length: ALPHA_STEPS }, (_, a) => `rgba(${r},${g},${b},${(a + 1) / ALPHA_STEPS})`))
    const buckets: number[][] = styles.map(() => [])

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height)
      const beat = (t * BPM) / 60
      // Smooth swell on the beat rather than a sharp attack, which read as jitter
      const kick = Math.pow(0.5 - 0.5 * Math.cos(beat * Math.PI * 2), 2)
      const scroll = (t * SPEED) % ROW_SPACING
      const horizon = height * 0.3
      const focal = width * 0.55

      for (let row = 0; row < ROWS; row++) {
        const z = NEAR + row * ROW_SPACING - scroll
        const fade = Math.min(1, (ROWS - row) / 10) * Math.min(1, (z - NEAR + ROW_SPACING) / ROW_SPACING)
        const near = 1 - row / ROWS
        // Deeper rows lag slightly, so each change rolls away towards the horizon
        const time = t - (z - NEAR) * 0.35
        const half = Math.ceil((width / 2 / focal) * z / COL_SPACING) + 1
        for (let col = -half; col <= half; col++) {
          const x = col * COL_SPACING
          // Mirrored spectrum: bass in the middle, highs towards the edges
          const u = Math.min(1, Math.abs(x) / 4)
          const band = 0.5 + 0.5 * Math.sin(u * 9 + time * 2.3) * Math.sin(u * 4.3 - time * 1.7 + 1.3)
          const shimmer = 0.5 + 0.5 * Math.sin(u * 23 + time * 2.6)
          const level = (band * 0.75 + shimmer * 0.25) * (1 - u * 0.65) + kick * 0.25 * Math.max(0, 1 - u * 3)
          const h = level * level * 0.55
          const sx = width / 2 + (x * focal) / z
          if (sx < -4 || sx > width + 4) continue
          const sy = horizon + ((CAMERA_HEIGHT - h) * focal) / z
          if (sy > height + 4) continue
          const hot = h > 0.26
          const alpha = Math.min(1, (0.3 + h * 2.4) * fade * (0.4 + 0.6 * near))
          const step = Math.min(ALPHA_STEPS, Math.round(alpha * ALPHA_STEPS))
          if (step <= 0) continue
          buckets[(hot ? ALPHA_STEPS : 0) + step - 1].push(sx, sy, 1.4 + near * 1.6)
        }
      }

      for (let i = 0; i < buckets.length; i++) {
        const bucket = buckets[i]
        if (!bucket.length) continue
        ctx.fillStyle = styles[i]
        for (let j = 0; j < bucket.length; j += 3) {
          const s = bucket[j + 2]
          ctx.fillRect(bucket[j] - s / 2, bucket[j + 1] - s / 2, s, s)
        }
        bucket.length = 0
      }
    }

    let frame = 0
    let visible = true
    let clock = 0
    let last = performance.now()
    const tick = (now: number) => {
      clock += Math.min(0.05, (now - last) / 1000)
      last = now
      draw(clock)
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
    if (reduce) draw(0)
    else io.observe(canvas)

    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      observer.disconnect()
    }
  }, [])

  return <Canvas ref={ref} aria-hidden className={className} width="100%" height="100%" display="block" pointerEvents="none" />
}

export default VocoderTerrain
