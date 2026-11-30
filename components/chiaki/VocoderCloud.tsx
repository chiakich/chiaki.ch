import { useEffect, useRef } from 'react'
import { Box, styled } from 'styled-system/jsx'

const Canvas = styled.canvas

const COLS = 40
const BINS = 32
const SR = 44100

// Mel scale so the harmonics bunch up towards the top, like a real mel-spectrogram
const mel = (hz: number) => 2595 * Math.log10(1 + hz / 700)
const MEL_MAX = mel(SR / 4)
const BIN_HZ = Array.from({ length: BINS }, (_, b) => 700 * (10 ** (((b + 0.5) / BINS) * MEL_MAX / 2595) - 1))

// A short sung phrase: note steps plus light vibrato, so the input reads as singing rather than noise
const NOTES = [262, 294, 330, 294, 392, 349, 330, 262]
const f0At = (t: number) => {
  const step = Math.floor(t / 1.1)
  const note = NOTES[step % NOTES.length]
  const next = NOTES[(step + 1) % NOTES.length]
  const k = (t % 1.1) / 1.1
  const glide = k > 0.85 ? (k - 0.85) / 0.15 : 0
  return (note + (next - note) * glide * glide) * (1 + 0.006 * Math.sin(t * 2 * Math.PI * 5.5) * Math.min(1, k * 3))
}
const envAt = (t: number) => {
  const k = (t % 1.1) / 1.1
  return Math.min(1, k * 8) * (k > 0.9 ? 1 - (k - 0.9) * 6 : 1)
}

const FORMANTS = [[700, 130], [1200, 160], [2600, 260], [3400, 320]]
const column = (t: number) => {
  const f0 = f0At(t)
  const env = envAt(t)
  return BIN_HZ.map((hz) => {
    const h = hz / f0
    const harmonic = Math.exp(-((h - Math.round(h)) ** 2) / 0.02) * (Math.round(h) >= 1 ? 1 : 0)
    const formant = FORMANTS.reduce((sum, [c, w]) => sum + Math.exp(-((hz - c) ** 2) / (2 * w * w)), 0.15)
    // Log-compressed like a real log-mel, so the quiet floor still shows
    const power = harmonic * formant * (1 / (1 + hz / 2500)) * env + 0.002
    return Math.max(0, Math.min(1, (Math.log10(power) + 3.2) / 3.2))
  })
}

const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k))
const DIM = [179, 191, 203]
const HOT = [223, 138, 66]
const WHITE = [255, 240, 225]
// Quantised so every colour is a shared array the renderer can batch by
const TONES = Array.from({ length: 17 }, (_, i) => (i < 8 ? mix(DIM, HOT, i / 8) : mix(HOT, WHITE, (i - 8) / 8)))
const tone = (v: number) => TONES[Math.round(Math.max(0, Math.min(1, v)) * 16)]
const rgba = ([r, g, b]: number[], a: number) => `rgba(${r},${g},${b},${a})`
const SNOW_RGB = [238, 242, 245]
const PURE = [255, 255, 255]
const ALPHA_STEPS = 20

// Fixed per-index jitter: gives surfaces a scanned point-cloud grain without shimmering between frames
const grain = (i: number) => {
  const v = Math.sin(i * 12.9898) * 43758.5453
  return v - Math.floor(v) - 0.5
}
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

// Scene, along x: mel + f0 slab on the left, the engine in the middle, the waveform it emits on the right
const STAGE = { y: -0.78, radius: 2 }
const PLANE = { from: -1.9, to: -1.12, half: 0.5 }
const ENGINE = { from: -0.78, to: 0.75 }
const WAVE = { from: 0.8, to: 1.95, points: 240, layers: 5 }
const PARTICLES = 200

// Casing radius along the engine: intake lip, compressor taper, combustor bulge, turbine, nozzle
const PROFILE: [number, number][] = [[-0.78, 0.5], [-0.65, 0.47], [-0.13, 0.38], [-0.07, 0.43], [0.26, 0.43], [0.52, 0.34], [0.75, 0.27]]
const radiusAt = (x: number) => {
  for (let i = 1; i < PROFILE.length; i++) {
    const [x1, r1] = PROFILE[i]
    const [x0, r0] = PROFILE[i - 1]
    if (x <= x1) return lerp(r0, r1, (x - x0) / (x1 - x0)) * 1.05
  }
  return PROFILE[PROFILE.length - 1][1] * 1.05
}
const FLANGES = [-0.65, -0.13, 0.26, 0.52]
const COMPRESSOR = [-0.57, -0.48, -0.39, -0.3, -0.21]
const TURBINE = [0.34, 0.43]
// Near-top quarter of the casing is cut away so the spinning stages show through
const cutaway = (x: number, a: number) => x > -0.6 && x < 0.5 && a > 0.12 * Math.PI && a < 0.62 * Math.PI

const VocoderCloud = () => {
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
    // Resizing clears the canvas, and with reduced motion no frame loop would repaint it
    const observer = new ResizeObserver(() => {
      resize()
      if (reduce) draw()
    })
    observer.observe(canvas)

    const STEP = 0.05
    const cols = Array.from({ length: COLS }, (_, i) => column(i * STEP))
    const pitches = Array.from({ length: COLS }, (_, i) => f0At(i * STEP))
    // Loudness history, so the emitted waveform carries the phrase's swells outwards
    const levels = Array.from({ length: WAVE.points }, () => 0)
    let clock = (COLS - 1) * STEP
    let spin = 0
    let phase = 0
    let level = envAt(clock)
    let dial = 0
    let shift = 0
    let yaw = -0.3
    const particles = Array.from({ length: PARTICLES }, (_, i) => ({ s: (i / PARTICLES) % 1, bin: Math.floor(Math.random() * BINS), angle: Math.random() * Math.PI * 2 }))

    // 30° from above, so even end-on the axis reads as a line on the stage rather than pointing at the viewer
    const cp = Math.cos(Math.PI / 6)
    const sp = Math.sin(Math.PI / 6)
    let cy = 1
    let sy = 0
    // Fit the stage's bounding cylinder, which projects the same from every yaw, so the scale never pumps while turning
    const rim = Array.from({ length: 72 }, (_, i) => (i / 72) * Math.PI * 2).flatMap((a) =>
      [STAGE.y, 0.62].map((y) => {
        const z = Math.sin(a) * STAGE.radius
        const p = 4.5 / (4.5 + y * sp + z * cp)
        return { u: Math.cos(a) * STAGE.radius * p, v: (y * cp - z * sp) * p }
      }),
    )
    const box = {
      left: Math.min(...rim.map((c) => c.u)),
      right: Math.max(...rim.map((c) => c.u)),
      bottom: Math.min(...rim.map((c) => c.v)),
      top: Math.max(...rim.map((c) => c.v)),
    }
    let scale = 1
    let ox = 0
    let oy = 0

    // Points are bucketed by colour and alpha and flushed once a frame: ~15k dots with a fillStyle string each
    // allocated per call is what made the motion stutter
    const palette = new Map<number[], number>()
    const styles: string[] = []
    const buckets: number[][] = []
    const colourId = (rgb: number[]) => {
      let id = palette.get(rgb)
      if (id === undefined) {
        id = palette.size
        palette.set(rgb, id)
        for (let a = 1; a <= ALPHA_STEPS; a++) {
          styles.push(rgba(rgb, a / ALPHA_STEPS))
          buckets.push([])
        }
      }
      return id
    }
    const dot = (x: number, y: number, z: number, rgb: number[], alpha: number, size = 1) => {
      const x1 = x * cy - z * sy
      const z1 = x * sy + z * cy
      const d = y * sp + z1 * cp
      const p = 4.5 / (4.5 + d)
      // Depth fade is what makes the cloud read as a volume rather than a flat drawing
      const near = Math.max(0, Math.min(1, 0.5 - d / (STAGE.radius * 2)))
      const level = Math.min(ALPHA_STEPS, Math.round(alpha * (0.35 + 0.65 * near) * ALPHA_STEPS))
      if (level <= 0) return
      buckets[colourId(rgb) * ALPHA_STEPS + level - 1].push(ox + x1 * p * scale, oy - (y * cp - z1 * sp) * p * scale, (p * scale * size) / 150)
    }
    const flush = () => {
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
    const line = (a: number[], b: number[], n: number, rgb: number[], alpha: number, size = 1, seed = 0) => {
      for (let i = 0; i <= n; i++) {
        const k = i / n
        dot(lerp(a[0], b[0], k) + grain(seed + i) * 0.012, lerp(a[1], b[1], k) + grain(seed + i + 7) * 0.012, lerp(a[2], b[2], k), rgb, alpha, size)
      }
    }
    const ring = (x: number, r: number, count: number, rgb: number[], alpha: number, size = 1, skip = false) => {
      for (let k = 0; k < count; k++) {
        const a = (k / count) * Math.PI * 2
        if (skip && cutaway(x, a)) continue
        dot(x, Math.cos(a) * r, Math.sin(a) * r, rgb, alpha, size)
      }
    }
    const stage = (x: number, r: number, blades: number, turn: number, alpha: number, hub = 0.07) => {
      for (let b = 0; b < blades; b++) {
        for (let j = 0; j <= 10; j++) {
          const rr = lerp(hub, r, j / 10)
          const a = turn + (b / blades) * Math.PI * 2 + j * 0.04
          dot(x + (j / 10) * 0.012, Math.cos(a) * rr, Math.sin(a) * rr, HOT, alpha * (0.4 + 0.6 * (j / 10)), 1.15)
        }
      }
      ring(x, hub, 18, WHITE, alpha, 1.2)
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      cy = Math.cos(yaw)
      sy = Math.sin(yaw)
      // Pin the engine axis to the canvas centre so it lines up with the copy beside it
      scale = Math.min(width / 2 / Math.max(-box.left, box.right), height / 2 / Math.max(-box.bottom, box.top))
      ox = width / 2
      oy = height / 2
      ctx.globalCompositeOperation = 'lighter'
      const frac = clock / STEP - Math.floor(clock / STEP)

      // Dial behind the engine: slow tick ring and sweeping arcs
      const centre = { sx: ox, sy: oy }
      const radius = Math.min(height * 0.47, width * 0.34)
      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(179,191,203,.2)'
      ctx.beginPath()
      ctx.arc(centre.sx, centre.sy, radius * 0.8, 0, Math.PI * 2)
      ctx.stroke()
      for (let i = 0; i < 90; i++) {
        if (i % 30 > 24) continue
        const a = (i / 90) * Math.PI * 2 + dial * 0.3
        ctx.beginPath()
        ctx.moveTo(centre.sx + Math.cos(a) * radius * 0.93, centre.sy + Math.sin(a) * radius * 0.93)
        ctx.lineTo(centre.sx + Math.cos(a) * radius * 0.97, centre.sy + Math.sin(a) * radius * 0.97)
        ctx.stroke()
      }
      ctx.lineWidth = 3
      ctx.strokeStyle = 'rgba(179,191,203,.32)'
      for (const start of [0.2, 2.6, 4.3]) {
        ctx.beginPath()
        ctx.arc(centre.sx, centre.sy, radius * 0.87, start - dial, start - dial + 0.9)
        ctx.stroke()
      }

      // Round stage the machinery stands on, thinning out towards its rim
      let n = 0
      for (let r = 0.08; r <= STAGE.radius; r += 0.07) {
        const count = Math.round((r * Math.PI * 2) / 0.07)
        for (let k = 0; k < count; k++) {
          n++
          const edge = r / STAGE.radius
          if (grain(n) + 0.5 < edge * edge * 1.1) continue
          const a = (k / count) * Math.PI * 2 + grain(n + 3) * 0.05
          dot(Math.cos(a) * r, STAGE.y, Math.sin(a) * r, DIM, 0.2 + 0.25 * (1 - edge), 1.3)
        }
      }

      // Input: a mel slab whose energy is extruded towards the viewer, scrolling into the engine; oldest frame meets the intake
      const span = PLANE.to - PLANE.from
      for (let c = 0; c < COLS; c++) {
        const u = (COLS - 1 - c + frac) / COLS
        const x = PLANE.from + u * span
        const fade = Math.min(1, (1 - u) * 6, u * 8)
        for (let b = 0; b < BINS; b++) {
          const v = cols[c][b]
          const y = -PLANE.half + (b / (BINS - 1)) * PLANE.half * 2
          const depth = Math.round(v * 5)
          for (let d = 0; d < depth; d++) dot(x, y, d * 0.045, DIM, 0.22 * fade, 1.1)
          dot(x, y, depth * 0.045, tone(v), (0.2 + v * 0.75) * fade, 1.1 + v * 1.4)
        }
        const fy = -PLANE.half + (mel(pitches[c]) / MEL_MAX) * PLANE.half * 2
        dot(x, fy, 0.26, PURE, 0.9 * fade, 2.2)
      }
      // Back panel and legs anchor the slab to the stage
      for (let i = 0; i <= 2; i++) {
        const x = PLANE.from + (i / 2) * span
        line([x, STAGE.y, -0.04], [x, PLANE.half + 0.06, -0.04], 34, SNOW_RGB, 0.3, 1, i * 100)
      }
      line([PLANE.from, PLANE.half + 0.06, -0.04], [PLANE.to, PLANE.half + 0.06, -0.04], 40, SNOW_RGB, 0.3, 1, 400)
      line([PLANE.from, -PLANE.half - 0.06, -0.04], [PLANE.to, -PLANE.half - 0.06, -0.04], 40, SNOW_RGB, 0.3, 1, 500)

      // Intake stream: points leave the slab and funnel into the engine
      const oldest = cols[0]
      for (const pt of particles) {
        const e = pt.s * pt.s * (3 - 2 * pt.s)
        const x = lerp(PLANE.to + 0.04, ENGINE.from - 0.02, pt.s)
        const y0 = -PLANE.half + (pt.bin / (BINS - 1)) * PLANE.half * 2
        const r = e * 0.3
        dot(x, y0 * (1 - e) + Math.cos(pt.angle) * r, Math.sin(pt.angle) * r, tone(oldest[pt.bin]), 0.2 + 0.6 * oldest[pt.bin], 1.2)
      }

      // Pylons: two trestles carry the engine above the stage
      for (const x of [-0.42, 0.4]) {
        for (const z of [-0.26, 0.26]) line([x, STAGE.y, z * 1.6], [x, -radiusAt(x) * 0.85, z], 22, SNOW_RGB, 0.35, 1.1, Math.round(x * 1000 + z * 300))
        line([x, STAGE.y, -0.42], [x, STAGE.y, 0.42], 20, SNOW_RGB, 0.35, 1.1, Math.round(x * 900))
      }

      // Nose cone spinning ahead of the first stage
      for (let i = 0; i <= 6; i++) {
        const x = lerp(-0.82, -0.62, i / 6)
        const r = (i / 6) * 0.11
        for (let k = 0; k < 6 + i * 4; k++) {
          const a = spin * 2 + (k / (6 + i * 4)) * Math.PI * 2
          dot(x, Math.cos(a) * r, Math.sin(a) * r, WHITE, 0.5, 1.2)
        }
      }

      // Compressor stages shrink with the casing and alternate direction; turbine stages run faster behind the combustor
      COMPRESSOR.forEach((x, i) => stage(x, radiusAt(x) - 0.04, 16 - i, spin * (i % 2 ? -1 : 1) * (1 + i * 0.15), 0.55 + level * 0.3))
      TURBINE.forEach((x, i) => stage(x, radiusAt(x) - 0.04, 22, spin * 2.4 * (i % 2 ? -1 : 1), 0.6 + level * 0.35, 0.09))

      // Combustor liner glows with the voice
      for (let i = 0; i <= 8; i++) {
        const x = lerp(-0.08, 0.24, i / 8)
        for (let k = 0; k < 40; k++) {
          const a = (k / 40) * Math.PI * 2
          const flicker = 0.5 + 0.5 * Math.sin(phase * 1.7 + k * 1.3 + i)
          dot(x, Math.cos(a) * 0.24, Math.sin(a) * 0.24, flicker > 0.5 ? HOT : WHITE, (0.15 + 0.5 * level) * (0.4 + 0.6 * flicker), 1.2)
        }
      }

      // Shaft along the axis
      for (let i = 0; i <= 60; i++) dot(lerp(-0.66, 0.74, i / 60), 0, 0, WHITE, 0.35 + 0.5 * level, 2.2)

      // Casing: dense rings plus stringers, with the cut edges picked out in orange
      for (let x = ENGINE.from; x <= ENGINE.to + 1e-6; x += 0.04) {
        const r = radiusAt(x)
        for (let k = 0; k < 88; k++) {
          const a = (k / 88) * Math.PI * 2
          if (cutaway(x, a)) continue
          const edge = cutaway(x, a + 0.12) || cutaway(x, a - 0.12) || cutaway(x + 0.04, a) || cutaway(x - 0.04, a)
          const rr = r + grain(k * 131 + Math.round(x * 1000)) * 0.012
          dot(x, Math.cos(a) * rr, Math.sin(a) * rr, edge ? HOT : SNOW_RGB, edge ? 0.7 : 0.26, edge ? 1.4 : 1.1)
        }
      }
      for (let s = 0; s < 20; s++) {
        const a = (s / 20) * Math.PI * 2
        for (let x = ENGINE.from; x <= ENGINE.to; x += 0.02) {
          if (cutaway(x, a)) continue
          const r = radiusAt(x) + 0.006
          dot(x, Math.cos(a) * r, Math.sin(a) * r, SNOW_RGB, 0.2, 1)
        }
      }

      // Flanges with bolt heads between the sections
      for (const x of FLANGES) {
        const r = radiusAt(x)
        ring(x, r + 0.025, 120, HOT, 0.6, 1.3)
        ring(x, r + 0.05, 28, WHITE, 0.85, 2)
      }
      // Fuel lines wrap the combustor and turbine
      for (const offset of [0, Math.PI]) {
        for (let x = -0.1; x <= 0.52; x += 0.006) {
          const a = offset + x * 7
          const r = radiusAt(x) + 0.07
          dot(x, Math.cos(a) * r, Math.sin(a) * r, SNOW_RGB, 0.45, 1.4)
        }
      }

      // Output: a waveform ribbon leaves the nozzle, bright orange crest over a faint body
      for (let i = 0; i < WAVE.points; i++) {
        const u = i / (WAVE.points - 1)
        const x = lerp(WAVE.from, WAVE.to, u)
        const ph = u * Math.PI * 2 * 8 - phase
        const s = Math.sin(ph) * 0.6 + Math.sin(ph * 2 + 0.6) * 0.28 + Math.sin(ph * 3 + 1.4) * 0.14
        const shape = Math.min(1, u * 6) * (1 - u) ** 0.6
        const y = s * 0.55 * shape * (0.25 + levels[i] * 0.75)
        for (let l = 0; l < WAVE.layers; l++) {
          const z = (l / (WAVE.layers - 1) - 0.5) * 0.16
          const mid = l === (WAVE.layers - 1) / 2
          dot(x, y, z, mid ? HOT : SNOW_RGB, mid ? 0.45 + 0.55 * shape : 0.1 + 0.2 * shape, mid ? 2 : 1)
        }
      }

      flush()
      ctx.globalCompositeOperation = 'source-over'
    }

    let frame = 0
    let visible = true
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const before = Math.floor(clock / STEP)
      clock += dt
      for (let i = before; i < Math.floor(clock / STEP); i++) {
        cols.shift()
        cols.push(column((i + 1) * STEP))
        pitches.shift()
        pitches.push(f0At((i + 1) * STEP))
      }
      for (const pt of particles) {
        pt.s += dt * 0.7
        if (pt.s >= 1) {
          pt.s -= 1
          pt.bin = Math.floor(Math.random() * BINS)
          pt.angle = Math.random() * Math.PI * 2
        }
      }
      // Eased, so the engine and waveform breathe with the phrase instead of flickering per frame
      level += (envAt(clock) - level) * Math.min(1, dt * 5)
      // Fixed-rate history so the swells travel at the same speed on 60 Hz and 120 Hz screens
      for (shift += dt; shift >= 1 / 60; shift -= 1 / 60) {
        levels.pop()
        levels.unshift(level)
      }
      spin += dt * 1.1
      phase += dt * 4
      dial += dt * 0.08
      yaw -= dt * 0.32
      draw()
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
    if (reduce) draw()
    else io.observe(canvas)

    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      observer.disconnect()
    }
  }, [])

  return (
    <Box position="relative" width="100%" aspectRatio={{ base: '1 / 1', lg: '4 / 3' }}>
      <Canvas ref={ref} aria-hidden width="100%" height="100%" display="block" pointerEvents="none" />
    </Box>
  )
}

export default VocoderCloud
