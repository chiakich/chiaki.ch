import { useCallback, useEffect, useRef, useState } from 'react'

const BASE = '/assets/works/voicebank/notes'

export const useNotePreview = () => {
  const ctxRef = useRef<AudioContext | null>(null)
  const buffers = useRef(new Map<number, Promise<AudioBuffer>>())
  const voice = useRef<{ source: AudioBufferSourceNode; gain: GainNode } | null>(null)
  const request = useRef(0)
  const [active, setActive] = useState<number | null>(null)

  const load = (ctx: AudioContext, midi: number) => {
    let buffer = buffers.current.get(midi)
    if (!buffer) {
      buffer = fetch(`${BASE}/la-${midi}.m4a`).then((res) => res.arrayBuffer()).then((data) => ctx.decodeAudioData(data))
      buffers.current.set(midi, buffer)
    }
    return buffer
  }

  const fadeOut = (ctx: AudioContext) => {
    if (!voice.current) return
    voice.current.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.03)
    voice.current.source.stop(ctx.currentTime + 0.2)
    voice.current = null
  }

  const play = useCallback(async (midi: number) => {
    const id = ++request.current
    const ctx = (ctxRef.current ??= new AudioContext())
    await ctx.resume()
    fadeOut(ctx)
    setActive(midi)
    const buffer = await load(ctx, midi).catch(() => null)
    if (id !== request.current) return
    if (!buffer) {
      setActive(null)
      return
    }
    fadeOut(ctx)
    const gain = ctx.createGain()
    gain.connect(ctx.destination)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(gain)
    source.start()
    const playback = { source, gain }
    source.onended = () => {
      if (voice.current !== playback) return
      voice.current = null
      setActive(null)
    }
    voice.current = playback
  }, [])

  useEffect(() => () => {
    voice.current?.source.stop()
    ctxRef.current?.close()
  }, [])

  return { active, play }
}
