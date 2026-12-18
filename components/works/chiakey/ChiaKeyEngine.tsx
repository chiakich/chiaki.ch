import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { Box, Flex, Grid, styled } from 'styled-system/jsx'
import MotionSection from 'components/portfolio/MotionSection'
import { useI18n } from 'i18n'
import { CHIAKEY, LEXICON, fill } from './benchmark'
import { GRAPE, JOST, LILAC, LINE_DARK, Micro, MIST, PLUM, Section } from './parts'

const Text = styled.p
const Span = styled.span
const Heading = styled.h3
const Button = styled.button

// 每一格都是 V2 引擎（chiakey-commit，2.0.0-beta.4＋詞庫 2026.12.7）逐音節打出來的實際結果，不是編的。
// 換詞庫版本時要重跑一次，確認中間的猜測和最後的結果都還成立。
// 示範內容是中文輸入行為，不隨 locale 翻譯。
const examples = [
  { keys: ['ㄒㄧㄥˊ', 'ㄕˇ', 'ㄓㄨˇ', 'ㄑㄩㄢˊ'], frames: ['型', '行駛', '行駛主', '行使主權'] },
  { keys: ['ㄑㄧˊ', 'ㄓㄨㄥ', 'ㄅㄠˋ', 'ㄍㄠˋ'], frames: ['期', '其中', '其中爆', '期中報告'] },
  { keys: ['ㄐㄧㄢˇ', 'ㄔㄚˊ', 'ㄕˋ', 'ㄌㄧˋ'], frames: ['減', '檢查', '檢查是', '檢查視力'] },
  { keys: ['ㄊㄚ', 'ㄗㄞˋ', 'ㄗㄨㄛˋ', 'ㄨㄟˋ', 'ㄕㄤˋ'], frames: ['他', '他在', '他在做', '他在座位', '他在座位上'] },
]

const sameReading = [['數學', '公式'], ['處理', '公事'], ['發動', '攻勢']]

const SPEED: [string, string][] = [['store', 'MMAP'], ['reuse', 'REUSE'], ['lazy', 'LAZY LOAD']]

const HOLD = 500
const HOLD_END = 1800

const TypingDemo = () => {
  const { t } = useI18n()
  const [position, setPosition] = useState({ example: 0, frame: 0 })
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-80px' })
  const reduced = useReducedMotion()

  const { keys, frames } = examples[position.example]
  const last = frames.length - 1
  const frame = reduced ? last : position.frame

  useEffect(() => {
    if (!inView || reduced) return
    const timer = window.setTimeout(
      () => setPosition(({ example, frame: current }) => (
        current < examples[example].frames.length - 1
          ? { example, frame: current + 1 }
          : { example: (example + 1) % examples.length, frame: 0 }
      )),
      position.frame === last ? HOLD_END : HOLD,
    )
    return () => window.clearTimeout(timer)
  }, [inView, reduced, position, last])

  const text = frames[frame]
  const before = frame > 0 ? frames[frame - 1] : ''
  const revised = text.split('').map((char, index) => index < before.length && before[index] !== char)
  const note = revised.some(Boolean) ? 'revised' : frame === last ? 'done' : 'guess'

  return (
    <Box ref={ref} borderRadius="18px" overflow="hidden" style={{ backgroundColor: PLUM, border: `1px solid ${LINE_DARK}` }}>
      <Flex flexWrap="wrap" gap={2} px={{ base: 4, md: 6 }} py={4} style={{ borderBottom: `1px solid ${LINE_DARK}` }}>
        {examples.map((example, index) => {
          const selected = index === position.example
          return (
            <Button
              key={example.frames[0]}
              type="button"
              aria-pressed={selected}
              onClick={() => setPosition({ example: index, frame: 0 })}
              cursor="pointer"
              minH="36px"
              px={4}
              borderRadius="999px"
              fontSize="sm"
              transition="background-color .25s, color .25s"
              style={{ backgroundColor: selected ? LILAC : 'transparent', color: selected ? PLUM : MIST }}
            >
              {example.frames[example.frames.length - 1]}
            </Button>
          )
        })}
      </Flex>
      <Flex direction="column" alignItems="center" gap={{ base: 6, md: 8 }} px={4} py={{ base: 12, md: 16 }}>
        <Flex justifyContent="center" flexWrap="wrap" gap={{ base: 1.5, md: 2 }}>
          {keys.map((key, index) => (
            <Span
              key={`${key}-${index}`}
              px={{ base: 2, md: 3 }}
              py={1}
              borderRadius="7px"
              fontSize={{ base: 'xs', md: 'sm' }}
              whiteSpace="nowrap"
              transition="opacity .2s, background-color .2s"
              style={{
                border: `1px solid ${LINE_DARK}`,
                opacity: index <= frame ? 1 : 0.35,
                backgroundColor: index === frame ? 'rgba(199,125,255,.24)' : undefined,
              }}
            >
              {key}
            </Span>
          ))}
        </Flex>
        <Box minHeight={{ base: '3.6rem', md: '6rem' }} fontSize={{ base: '2.7rem', md: '4.8rem' }} fontWeight="bold" lineHeight="1.2" whiteSpace="nowrap">
          <Span display="inline-block" pb="4px" style={{ borderBottom: '4px solid #e8e8ec' }}>
          {text.split('').map((char, index) => (
            <Span
              key={index}
              display="inline-block"
              transition="background-color .3s"
              borderRadius="10px"
              style={{ backgroundColor: revised[index] ? GRAPE : 'transparent' }}
            >
              {char}
            </Span>
          ))}
          </Span>
        </Box>
        <Text fontSize="sm" minHeight="24px" textAlign="center" style={{ color: MIST }}>{t(`chiakeyPage.engine.notes.${note}`)}</Text>
      </Flex>
    </Box>
  )
}

const ChiaKeyEngine = () => {
  const { t, locale } = useI18n()
  // 中日文以「萬」為單位，英文用百萬
  const count = (value: number) => (
    locale === 'en' ? `${(value / 1e6).toFixed(value < 1e6 ? 2 : 1)}M` : `${Math.round(value / 1e4).toLocaleString('en-US')} ${locale === 'ja' ? '万' : '萬'}`
  )
  const layers: [string, number][] = [
    ['unigram', LEXICON.entries],
    ['bigram', LEXICON.bigrams],
    ['trigram', LEXICON.trigrams],
  ]

  return (
    <Section id="engine" index="02" title="N-GRAM" sub={t('chiakeyPage.engine.title')} lead={fill(t('chiakeyPage.engine.lead'), { latency: (CHIAKEY.latency / 1000).toFixed(3) })}>
      <Grid columns={{ base: 1, lg: 12 }} columnGap={12} rowGap={12} alignItems="center">
        <Box gridColumn={{ lg: 'span 7' }} minW="0">
          <MotionSection><TypingDemo /></MotionSection>
        </Box>
        <Box gridColumn={{ lg: 'span 5' }}>
          <MotionSection delay={0.1}>
            <Heading mb={4} fontWeight="bold" fontSize={{ base: 'xl', md: '2xl' }} lineHeight="1.5">{t('chiakeyPage.engine.revise.title')}</Heading>
            <Text fontSize="15px" lineHeight="2" style={{ color: MIST }}>{t('chiakeyPage.engine.revise.body')}</Text>
            <Box mt={8} pt={5} style={{ borderTop: `1px solid ${LINE_DARK}` }}>
              <Text mb={3} fontSize="sm" style={{ color: MIST }}>{t('chiakeyPage.engine.sameReading')}</Text>
              <Flex flexWrap="wrap" columnGap={6} rowGap={2} fontSize={{ base: 'xl', md: '2xl' }} fontWeight="bold">
                {sameReading.map(([previous, word]) => (
                  <Span key={word} whiteSpace="nowrap"><Span opacity={0.5}>{previous}</Span>{word}</Span>
                ))}
              </Flex>
            </Box>
          </MotionSection>
        </Box>
      </Grid>

      <Grid columns={{ base: 1, md: 3 }} columnGap={10} rowGap={10} mt={{ base: 16, md: 24 }}>
        {layers.map(([id, value], index) => (
          <MotionSection key={id} delay={index * 0.08}>
            <Box pt={5} height="100%" style={{ borderTop: `1px solid ${LINE_DARK}` }}>
              <Micro>{id.toUpperCase()}</Micro>
              <Text mt={2} mb={3} fontWeight="medium" fontSize={{ base: '2.6rem', md: '3.2rem' }} lineHeight="1.1" style={{ fontFamily: JOST }}>{count(value)}</Text>
              <Heading mb={2} fontWeight="bold" fontSize="md">{t(`chiakeyPage.engine.layers.${id}.title`)}</Heading>
              <Text fontSize="sm" lineHeight="1.95" style={{ color: MIST }}>{fill(t(`chiakeyPage.engine.layers.${id}.body`), { charPairs: count(LEXICON.charPairs) })}</Text>
            </Box>
          </MotionSection>
        ))}
      </Grid>

      {/* 引擎端的最佳化，數字取自 ChiaKey PR #135（keystroke bench，長句）、#80（macOS 閒置記憶體）與詞庫契約的 bigrams.ckb 格式 */}
      <Heading mt={{ base: 16, md: 24 }} fontWeight="bold" fontSize={{ base: 'xl', md: '2xl' }}>{t('chiakeyPage.engine.speed.title')}</Heading>
      <Grid columns={{ base: 1, md: 3 }} columnGap={10} rowGap={10} mt={{ base: 8, md: 10 }}>
        {SPEED.map(([id, label], index) => (
          <MotionSection key={id} delay={index * 0.08}>
            <Box pt={5} height="100%" style={{ borderTop: `1px solid ${LINE_DARK}` }}>
              <Micro>{label}</Micro>
              <Text mt={2} mb={3} fontWeight="medium" fontSize={{ base: '2.6rem', md: '3.2rem' }} lineHeight="1.1" style={{ fontFamily: JOST }}>{t(`chiakeyPage.engine.speed.items.${id}.value`)}</Text>
              <Heading mb={2} fontWeight="bold" fontSize="md">{fill(t(`chiakeyPage.engine.speed.items.${id}.title`), { bigrams: count(LEXICON.bigrams) })}</Heading>
              <Text fontSize="sm" lineHeight="1.95" style={{ color: MIST }}>{t(`chiakeyPage.engine.speed.items.${id}.body`)}</Text>
            </Box>
          </MotionSection>
        ))}
      </Grid>
      <Text mt={{ base: 12, md: 16 }} maxW="56em" fontSize="13px" lineHeight="2" style={{ color: MIST }}>{t('chiakeyPage.engine.limitation')}</Text>
    </Section>
  )
}

export default ChiaKeyEngine
