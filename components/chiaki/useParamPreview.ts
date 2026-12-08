import { useCallback, useEffect, useRef, useState } from 'react'

const BASE = '/assets/works/voicebank/params'
export const PREVIEW_STEPS = 5
// Index of the render that matches the voicebank's default for each curve
export const PREVIEW_DEFAULT: Record<string, number> = { TENC: 2, GENC: 2, VELC: 2, PEXP: 4, BREC: 2 }

const src = (code: string, step: number) => `${step === PREVIEW_DEFAULT[code] ? `${BASE}/default` : `${BASE}/${code.toLowerCase()}-${step}`}.m4a?v=1.8.1`

type Voice = { sources: AudioBufferSourceNode[]; gains: GainNode[] }

// Every step of one parameter plays in sync; the fader only crossfades between neighbours, so a drag sounds continuous
export const useParamPreview = () => {
  const ctxRef = useRef<AudioContext | null>(null)
  const buffers = useRef(new Map<string, Promise<AudioBuffer>>())
  const voice = useRef<Voice | null>(null)
  const request = useRef(0)
  // Latest fader value, so a drag made while the clips load still lands
  const target = useRef(0)
  const current = useRef<string | null>(null)
  const [playing, setPlaying] = useState<string | null>(null)
  const [loading, setLoading] = useState<string | null>(null)

  const load = (ctx: AudioContext, url: string) => {
    let buffer = buffers.current.get(url)
    if (!buffer) {
      buffer = fetch(url).then((res) => res.arrayBuffer()).then((data) => ctx.decodeAudioData(data))
      buffers.current.set(url, buffer)
    }
    return buffer
  }

  const applyGains = (gains: GainNode[], position: number, ctx: AudioContext) => {
    const low = Math.min(PREVIEW_STEPS - 2, Math.floor(position))
    const mix = position - low
    gains.forEach((gain, step) => {
      // Equal-power crossfade keeps the loudness steady mid-drag
      const level = step === low ? Math.cos((mix * Math.PI) / 2) : step === low + 1 ? Math.sin((mix * Math.PI) / 2) : 0
      gain.gain.setTargetAtTime(level, ctx.currentTime, 0.03)
    })
  }

  const stop = useCallback(() => {
    request.current++
    const ctx = ctxRef.current
    // A short fade, so cutting the phrase off never clicks
    if (voice.current && ctx) {
      voice.current.gains.forEach((gain) => gain.gain.setTargetAtTime(0, ctx.currentTime, 0.04))
      voice.current.sources.forEach((source) => source.stop(ctx.currentTime + 0.25))
    }
    voice.current = null
    current.current = null
    setPlaying(null)
    setLoading(null)
  }, [])

  const play = useCallback(async (code: string, position: number) => {
    const id = ++request.current
    target.current = position
    current.current = code
    voice.current?.sources.forEach((source) => source.stop())
    voice.current = null
    const ctx = (ctxRef.current ??= new AudioContext())
    await ctx.resume()
    setLoading(code)
    setPlaying(code)
    const decoded = await Promise.all(Array.from({ length: PREVIEW_STEPS }, (_, step) => load(ctx, src(code, step)))).catch(() => null)
    if (id !== request.current) return
    setLoading(null)
    if (!decoded) {
      setPlaying(null)
      return
    }
    const at = ctx.currentTime + 0.05
    const gains = decoded.map(() => {
      const gain = ctx.createGain()
      gain.gain.value = 0
      gain.connect(ctx.destination)
      return gain
    })
    const sources = decoded.map((buffer, step) => {
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(gains[step])
      source.start(at)
      return source
    })
    const playback = { sources, gains }
    sources[0].onended = () => {
      if (voice.current !== playback) return
      voice.current = null
      current.current = null
      setPlaying(null)
    }
    voice.current = playback
    applyGains(gains, target.current, ctx)
  }, [])

  // Pressing a fader starts its phrase, unless that phrase is already singing
  const hold = useCallback((code: string, position: number) => {
    if (current.current === code) return
    play(code, position)
  }, [play])

  const move = useCallback((position: number) => {
    target.current = position
    if (voice.current && ctxRef.current) applyGains(voice.current.gains, position, ctxRef.current)
  }, [])

  useEffect(() => () => {
    voice.current?.sources.forEach((source) => source.stop())
    ctxRef.current?.close()
  }, [])

  return { playing, loading, hold, stop, move }
}
