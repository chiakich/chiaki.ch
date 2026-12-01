import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'
import { Box, Flex, styled } from 'styled-system/jsx'
import { useI18n } from 'i18n'
import { RENDER_STEPS } from './voicebankData'
import { INK, JOST, LINE, ORANGE, ORANGE_TEXT, PAPER, PARAMS, STEEL, TITLE_ORANGE } from './chiakiData'
import { Container, Reveal } from './parts'
import SectionTitle from './SectionTitle'
import { useNotePreview } from './useNotePreview'
import { PREVIEW_DEFAULT, PREVIEW_STEPS, useParamPreview } from './useParamPreview'

const Text = styled.p
const Span = styled.span

const border = (index: number, last: number) => ({ borderTop: index === 0 ? `2px solid ${INK}` : `1px solid ${LINE}`, borderBottom: index === last ? `1px solid ${LINE}` : undefined })

const Row = ({ label, index, children }: { label: string; index: number; children: ReactNode }) => (
  <Flex flexWrap="wrap" alignItems="baseline" columnGap={6} rowGap="2px" py="22px" style={border(index, 4)}>
    <Box as="dt" flex="0 0 140px" fontSize="sm" fontWeight="bold" letterSpacing={{ base: '.08em', _en: '.01em' }} style={{ color: STEEL }}>{label}</Box>
    <Box as="dd" minW="0">{children}</Box>
  </Flex>
)

const Value = ({ children }: { children: ReactNode }) => (
  <Span display="block" fontWeight="medium" fontSize="28px" lineHeight="1.3" style={{ fontFamily: JOST }}>{children}</Span>
)

const RANGE = { usable: [44, 80], recommended: [48, 79] }
const KEYBOARD = [43, 81]
const BLACK = new Set([1, 3, 6, 8, 10])
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const noteName = (midi: number) => `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`
const within = (midi: number, [low, high]: number[]) => midi >= low && midi <= high
const INK_ORANGE = '#9c5420'
// Black keys take a darker shade so they still read as keys inside the lit range
const keyColor = (midi: number, black: boolean, active: boolean) => {
  if (active) return INK_ORANGE
  if (within(midi, RANGE.recommended)) return black ? TITLE_ORANGE : ORANGE
  if (within(midi, RANGE.usable)) return black ? '#d39a6a' : '#f5c8a1'
  return black ? INK : PAPER
}

type KeyProps = { midi: number; black: boolean; active: boolean; onPlay: (midi: number) => void; style: CSSProperties }

const Key = ({ midi, black, active, onPlay, style }: KeyProps) => {
  if (!within(midi, RANGE.usable)) return <Box style={style} />
  return (
    <styled.button
      type="button"
      aria-label={noteName(midi)}
      title={noteName(midi)}
      cursor="pointer"
      p="0"
      transition="background-color .12s"
      onPointerDown={(event) => {
        // Touch captures the pointer by default; release it so sliding across keys keeps playing
        event.currentTarget.releasePointerCapture(event.pointerId)
        onPlay(midi)
      }}
      onPointerEnter={(event) => event.buttons & 1 && onPlay(midi)}
      onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && (event.preventDefault(), onPlay(midi))}
      style={{ ...style, backgroundColor: keyColor(midi, black, active) }}
    />
  )
}

const Keyboard = ({ active, onPlay }: { active: number | null; onPlay: (midi: number) => void }) => {
  const whites: number[] = []
  for (let midi = KEYBOARD[0]; midi <= KEYBOARD[1]; midi++) if (!BLACK.has(midi % 12)) whites.push(midi)
  const width = 100 / whites.length
  return (
    <Box position="relative" height="48px" mt={3} maxW="460px" display="flex" touchAction="pan-y" userSelect="none" style={{ border: `1px solid ${INK}` }}>
      {whites.map((midi, index) => (
        <Key key={midi} midi={midi} black={false} active={active === midi} onPlay={onPlay} style={{ flex: 1, borderLeft: index ? `1px solid ${LINE}` : undefined, backgroundColor: keyColor(midi, false, false) }} />
      ))}
      {whites.map((midi, index) => BLACK.has((midi + 1) % 12) && midi < KEYBOARD[1] && (
        <Key key={midi + 1} midi={midi + 1} black active={active === midi + 1} onPlay={onPlay} style={{ position: 'absolute', top: 0, height: '58%', left: `${width * (index + 0.7)}%`, width: `${width * 0.6}%`, border: `1px solid ${INK}`, backgroundColor: keyColor(midi + 1, true, false) }} />
      ))}
    </Box>
  )
}

const RangeValue = ({ label, children }: { label: string; children: ReactNode }) => (
  <Span fontFamily="mono" fontSize="xs" letterSpacing=".14em">
    {label} <Span fontWeight="medium" fontSize="26px" letterSpacing="0" style={{ fontFamily: JOST }}>{children}</Span>
  </Span>
)

type FaderProps = { label: string; value: number; active: boolean; loading: boolean; onChange: (value: number) => void; onHold: () => void }

const HOLD_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'])

// Touching it sings the whole phrase; a transparent range input on top does the dragging
const Fader = ({ label, value, active, loading, onChange, onHold }: FaderProps) => (
  <Span flex="1 1 0" position="relative" height="28px">
    <Span aria-hidden position="absolute" left="0" right="0" top="8px" height="12px" backgroundImage="repeating-linear-gradient(90deg, rgba(22,28,38,.5) 0 1px, transparent 1px 10%)" borderRight="1px solid rgba(22,28,38,.5)" />
    <Span aria-hidden position="absolute" left="0" right="0" top="13.5px" height="1px" style={{ backgroundColor: INK }} />
    <Span
      aria-hidden
      position="absolute"
      top="7px"
      width="14px"
      height="14px"
      ml="-7px"
      pointerEvents="none"
      transition="transform .15s, box-shadow .15s"
      animation={loading ? 'chiakiFlicker 1.2s linear infinite' : undefined}
      style={{
        left: `${(value / (PREVIEW_STEPS - 1)) * 100}%`,
        backgroundColor: ORANGE,
        transform: `rotate(45deg) scale(${active ? 1.35 : 1})`,
        boxShadow: active ? '0 0 0 6px rgba(223,138,66,.25)' : undefined,
      }}
    />
    <styled.input
      type="range"
      aria-label={label}
      min={0}
      max={PREVIEW_STEPS - 1}
      step={0.01}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
      onPointerDown={onHold}
      onKeyDown={(event) => {
        if (HOLD_KEYS.has(event.key)) onHold()
      }}
      position="absolute"
      left="-7px"
      right="-7px"
      top="0"
      height="100%"
      width="calc(100% + 14px)"
      m="0"
      opacity={0}
      cursor="ew-resize"
      touchAction="none"
    />
  </Span>
)

const MuteButton = ({ muted, label, onClick }: { muted: boolean; label: string; onClick: () => void }) => (
  <styled.button
    type="button"
    aria-label={label}
    aria-pressed={muted}
    title={label}
    onClick={onClick}
    flexShrink={0}
    display="grid"
    placeItems="center"
    width="34px"
    height="34px"
    mr="-6px"
    borderRadius="50%"
    cursor="pointer"
    transition="background-color .2s"
    _hover={{ backgroundColor: 'rgba(22,28,38,.08)' }}
    style={{ color: muted ? STEEL : INK }}
  >
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
      {muted ? (
        <path d="M16 9.5l5 5M21 9.5l-5 5" />
      ) : (
        <>
          <path d="M15.5 9a4.2 4.2 0 0 1 0 6" />
          <path d="M18.3 6.5a8 8 0 0 1 0 11" />
        </>
      )}
    </svg>
  </styled.button>
)

const ChiakiSpec = () => {
  const { t } = useI18n()
  const { playing, loading, hold, stop, move } = useParamPreview()
  const [positions, setPositions] = useState(PREVIEW_DEFAULT)
  const [muted, setMuted] = useState(false)
  const note = useNotePreview()
  const section = useRef<HTMLDivElement>(null)

  // Nobody should hear a loop from a section they've scrolled past
  useEffect(() => {
    const node = section.current
    if (!node) return
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop()
    })
    io.observe(node)
    return () => io.disconnect()
  }, [stop])

  const drag = (code: string, value: number) => {
    setPositions((current) => ({ ...current, [code]: value }))
    move(value)
  }

  return (
    <Box as="section" ref={section} id="spec" scrollMarginTop="72px">
      <Container py={{ base: 20, md: '130px' }} pb={{ md: '140px' }}>
        <Reveal>
          <SectionTitle index="04" sub={t('chiakiPage.sections.spec')}>SPEC</SectionTitle>
        </Reveal>

        <Flex flexWrap="wrap" alignItems="flex-start" columnGap="96px" rowGap={14}>
          <Reveal as="dl" flex="1 1 400px" minW="0">
            <Row index={0} label={t('chiakiPage.spec.engine')}><Value>DiffSinger</Value></Row>
            <Row index={1} label={t('chiakiPage.spec.editor')}><Value>OpenUtau</Value></Row>
            <Row index={2} label={t('chiakiPage.spec.vocoder')}>
              <Value>Chiaki-Vocoder</Value>
              <Span display="block" mt={1} fontFamily="mono" fontSize="13px" style={{ color: STEEL }}>NSF-HiFiGAN · 44.1 kHz · hop 512</Span>
            </Row>
            <Row index={3} label={t('chiakiPage.spec.range')}>
              <Flex flexWrap="wrap" alignItems="baseline" columnGap="26px" rowGap={1}>
                <RangeValue label={t('chiakiPage.spec.rangeRecommended')}>{noteName(RANGE.recommended[0])}–{noteName(RANGE.recommended[1])}</RangeValue>
                <RangeValue label={t('chiakiPage.spec.rangeUsable')}>{noteName(RANGE.usable[0])}–{noteName(RANGE.recommended[0] - 1)} · {noteName(RANGE.usable[1])}</RangeValue>
              </Flex>
              <Keyboard active={note.active} onPlay={note.play} />
            </Row>
            <Row index={4} label={t('chiakiPage.spec.renderSteps')}>
              <Flex flexWrap="wrap" alignItems="baseline" columnGap="26px" rowGap={1} fontFamily="mono" fontSize="xs" letterSpacing=".14em">
                {RENDER_STEPS.map(([label, value]) => (
                  <Span key={label}>{label.replace(' STEPS', '')} <Span fontWeight="medium" fontSize="26px" letterSpacing="0" style={{ fontFamily: JOST }}>{value}</Span></Span>
                ))}
              </Flex>
            </Row>
          </Reveal>

          <Reveal flex="1.3 1 520px" minW="0" delay={0.15}>
            <Flex mb="14px" alignItems="center" justifyContent="space-between" gap={4}>
              <Flex flexWrap="wrap" alignItems="baseline" columnGap={4} rowGap={1}>
                <Text fontSize="sm" fontWeight="bold" letterSpacing={{ base: '.08em', _en: '.01em' }} style={{ color: STEEL }}>{t('chiakiPage.spec.params')}</Text>
                <Text fontSize="xs" style={{ color: STEEL }}>{t('chiakiPage.spec.previewHint')}</Text>
              </Flex>
              <MuteButton
                muted={muted}
                label={t(muted ? 'chiakiPage.spec.previewUnmute' : 'chiakiPage.spec.previewMute')}
                onClick={() => {
                  if (!muted) stop()
                  setMuted(!muted)
                }}
              />
            </Flex>
            {PARAMS.map((code, index) => (
              <Flex key={code} flexWrap="wrap" alignItems="center" columnGap={6} rowGap="6px" py="17px" style={border(index, PARAMS.length - 1)}>
                <Box flex={{ base: '0 0 140px', _en: '0 0 180px' }}>
                  <Span display="block" fontFamily="mono" fontSize="11px" letterSpacing=".2em" style={{ color: ORANGE_TEXT }}>{code}</Span>
                  <Span display="block" fontSize="xl" fontWeight="black" letterSpacing={{ base: '.1em', _en: '0' }} lineHeight="1.4">{t(`chiakiPage.params.${code}.name`)}</Span>
                </Box>
                {/* Labels either side are equal width, so centring the note centres it on the fader */}
                <Box flex="1 1 320px" minW="0">
                  <Flex alignItems="center" gap={{ base: 3, md: 4 }} fontSize="sm">
                    <Span flex={{ base: '0 0 4.5em', md: '0 0 5.5em', _en: '0 0 5.5em' }} textAlign="right">{t(`chiakiPage.params.${code}.low`)}</Span>
                    <Fader
                      label={t(`chiakiPage.params.${code}.name`)}
                      value={positions[code]}
                      active={playing === code}
                      loading={loading === code}
                      onChange={(value) => drag(code, value)}
                      onHold={() => muted || hold(code, positions[code])}
                    />
                    <Span flex={{ base: '0 0 4.5em', md: '0 0 5.5em', _en: '0 0 5.5em' }}>{t(`chiakiPage.params.${code}.high`)}</Span>
                  </Flex>
                  <Text mt="6px" textAlign="center" fontSize="sm" lineHeight="1.8" style={{ color: STEEL }}>{t(`chiakiPage.params.${code}.desc`)}</Text>
                </Box>
              </Flex>
            ))}
          </Reveal>
        </Flex>
      </Container>
    </Box>
  )
}

export default ChiakiSpec
