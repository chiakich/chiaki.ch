import { useEffect, useState } from 'react'
import { m } from 'framer-motion'
import { Box, Container, Grid, HStack, Stack, styled } from 'styled-system/jsx'
import { useI18n } from 'i18n'
import VerticalCandidateMenu from './VerticalCandidateMenu'
import { CHIAKEY, CHIAKEY_VERSION, fill, format, type Metric } from './benchmark'
import { JOST, LINE_DARK, MIST, Pill } from './parts'
import { RELEASE_FALLBACK_URL, useLatestRelease } from './useLatestRelease'

const Text = styled.p
const Heading = styled.h1
const Span = styled.span
const Image = styled.img

// 大標題本身就是輸入過程：逐鍵打注音，
// 打到 ㄕㄨ 時 unigram 先猜「書」（顯示「千秋書」），
// ㄖㄨˋ 進來之後被「輸入」校正，最後停在「千秋輸入法」並開出候選窗。
const frames: { buffer: string; menu?: boolean; hold: number }[] = [
  { buffer: 'ㄑ', hold: 130 },
  { buffer: 'ㄑㄧ', hold: 130 },
  { buffer: 'ㄑㄧㄢ', hold: 130 },
  { buffer: '千', hold: 340 },
  { buffer: '千ㄑ', hold: 130 },
  { buffer: '千ㄑㄧ', hold: 130 },
  { buffer: '千ㄑㄧㄡ', hold: 130 },
  { buffer: '千秋', hold: 340 },
  { buffer: '千秋ㄕ', hold: 130 },
  { buffer: '千秋ㄕㄨ', hold: 130 },
  { buffer: '千秋書', hold: 620 },
  { buffer: '千秋書ㄖ', hold: 130 },
  { buffer: '千秋書ㄖㄨ', hold: 130 },
  { buffer: '千秋輸入', hold: 620 },
  { buffer: '千秋輸入ㄈ', hold: 130 },
  { buffer: '千秋輸入ㄈㄚ', hold: 130 },
  { buffer: '千秋輸入法', menu: true, hold: 10000 },
]

const menuItems = ['輸入法', '法', '髮', '砝', '鍅', '㛲', '㳒', '䂡']

const TypingTitle = () => {
  const [frame, setFrame] = useState(0)

  // 逐格 setTimeout 鏈：每一格照自己的停留時間排下一格。
  useEffect(() => {
    const timer = window.setTimeout(() => setFrame((frame + 1) % frames.length), frames[frame].hold)
    return () => window.clearTimeout(timer)
  }, [frame])

  const { buffer, menu } = frames[frame]

  return (
    <Stack alignItems="center" gap={5}>
      {/* 字級放在容器上讓游標（em 高）與候選窗定位（em 對齊「法」）都跟著縮放 */}
      <Box
        position="relative"
        display="inline-block"
        fontSize={{ base: '3rem', md: '5.6rem' }}
        minHeight={{ base: '4.4rem', md: '7rem' }}
      >
        <Span
          fontWeight="bold"
          letterSpacing=".02em"
          lineHeight="1.15"
          color="#ffffff"
          style={{ borderBottom: '5px solid #e8e8ec', paddingBottom: 4 }}
        >
          {buffer}
        </Span>
        <m.span
          animate={{ opacity: [1, 1, 0, 0] }}
          transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
          style={{
            display: 'inline-block',
            width: 4,
            height: '.92em',
            marginLeft: 5,
            verticalAlign: '-.1em',
            backgroundColor: '#f5f5f7',
          }}
        />
        {/* 不用 AnimatePresence 退場：loop 重來時標題寬度瞬間縮短，
            殘留的選字框會跟著錨點往左飛，直接卸載比較乾淨 */}
        {menu && (
          // 窄螢幕改對齊「輸」並縮小，候選窗才不會被右緣切掉或壓到標語
          <Box
            position="absolute"
            top="100%"
            left={{ base: 'calc(100% - 3.15em)', md: 'calc(100% - 1.1em)' }}
            zIndex={5}
            scale={{ base: '0.8', md: '1' }}
            transformOrigin="0 0"
          >
            <m.div
              initial={{ opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              style={{
                WebkitMaskImage: 'linear-gradient(180deg, #000 26%, transparent 72%)',
                maskImage: 'linear-gradient(180deg, #000 26%, transparent 65%)',
              }}
            >
              <VerticalCandidateMenu items={menuItems} page="1/2" />
            </m.div>
          </Box>
        )}
      </Box>
      {/* 候選窗的保留區：選字框（下緣漸層淡出）浮在這塊空間裡，不會蓋到副標與按鈕 */}
      <Box height={{ base: '182px', md: '222px' }} width="100%" aria-hidden />
    </Stack>
  )
}

const Stats = () => {
  const { t } = useI18n()
  // 首屏的延遲用秒比較有感；下方比較圖仍用毫秒，方便看出差距
  const stats: [Metric, string, string][] = [
    ['accuracy', format(CHIAKEY, 'accuracy'), '%'],
    ['memory', format(CHIAKEY, 'memory'), 'MB'],
    ['latency', (CHIAKEY.latency / 1000).toFixed(3), t('chiakeyPage.hero.seconds')],
  ]

  return (
    <Box mt={{ base: 14, md: 20 }} textAlign="center">
      <Grid as="dl" columns={3} columnGap={{ base: 3, md: 8 }} rowGap={8}>
        {stats.map(([id, value, unit]) => (
          <Box key={id} display="flex" flexDirection="column-reverse" justifyContent="flex-end" pt={4} style={{ borderTop: `1px solid ${LINE_DARK}` }}>
            <Box as="dt" mt={1} fontSize={{ base: 'xs', md: 'sm' }} lineHeight="1.7" style={{ color: MIST }}>{t(`chiakeyPage.hero.stats.${id}`)}</Box>
            <Box as="dd" fontWeight="medium" whiteSpace="nowrap" fontSize={{ base: 'min(1.85rem, 7.8vw)', md: 'min(4.6rem, 7.8vw)' }} lineHeight="1" letterSpacing="-.02em" style={{ fontFamily: JOST }}>
              {value}
              <Span ml={{ base: 0.5, md: 1.5 }} fontSize=".36em" letterSpacing="0">{unit}</Span>
            </Box>
          </Box>
        ))}
      </Grid>
      <Text mt={6} fontSize="xs" style={{ color: MIST }}>{fill(t('chiakeyPage.hero.statsNote'), { version: CHIAKEY_VERSION })}</Text>
    </Box>
  )
}

const ChiaKeyHero = () => {
  const mac = useLatestRelease('mac')
  const windows = useLatestRelease('windows')
  const { t } = useI18n()
  // 兩個平台同步發版；萬一其中一邊晚一步，就各自列出，不要寫錯
  const version = mac && windows && (mac.version === windows.version
    ? mac.version
    : `macOS ${mac.version} / Windows ${windows.version}`)

  return (
    <Box
      pt={{ base: '76px', md: '116px' }}
      position="relative"
      overflow="hidden"
      // Safari can distort an auto-sized ellipse whose focal point sits outside the box.
      // Give the glow an explicit size and keep its origin inside the hero instead.
      background="radial-gradient(ellipse 130% 90% at 50% 0%, #b79bd2 0%, #3d2159 42%, #1b0e2e 72%, #0e0716 100%)"
    >
      <Container
        maxW="1240px"
        px={{ base: 5, md: 12 }}
        pt={{ base: 14, md: 20 }}
        pb={{ base: 14, md: 20 }}
        position="relative"
      >
        <Stack alignItems="center" textAlign="center" gap={0}>
          <m.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Image
              src="/assets/works/chiakey/chiakey-icon.webp"
              alt={t('chiakeyPage.hero.iconAlt')}
              width={{ base: '76px', md: '104px' }}
              height={{ base: '76px', md: '104px' }}
              mx="auto"
              mb={5}
              borderRadius={{ base: '17px', md: '23px' }}
              boxShadow="0 18px 40px rgba(7,2,14,.38)"
            />
            <Heading
              fontFamily="mono"
              letterSpacing=".28em"
              color="#dcb8ff"
              fontSize="sm"
              fontWeight="black"
              mb={8}
            >
              {t('chiakeyPage.hero.title')}
              {/* keyword-rich h1 suffix for SEO/a11y; visually the short label is enough */}
              <Span
                position="absolute"
                width="1px"
                height="1px"
                margin="-1px"
                padding="0"
                overflow="hidden"
                border="0"
                style={{ clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}
              >
                {t('chiakeyPage.hero.srSubtitle')}
              </Span>
            </Heading>
            <TypingTitle />
            <Text
              mt={6}
              fontSize={{ base: '1.7rem', md: '2.6rem' }}
              fontWeight="bold"
              lineHeight="1.4"
              letterSpacing="-.01em"
            >
              {t('chiakeyPage.hero.tagline')}
            </Text>
            <Text
              mt={4}
              fontSize={{ base: 'md', md: 'lg' }}
              lineHeight="1.9"
              maxW="640px"
              mx="auto"
              textWrap="balance"
              color="#f4eaff"
              opacity={0.85}
            >
              {t('chiakeyPage.hero.lead')}
            </Text>
            <HStack mt={8} gap={4} justifyContent="center" flexWrap="wrap">
              <Pill
                href={mac?.url ?? RELEASE_FALLBACK_URL.mac}
                target="hero-mac"
                label={t('chiakeyPage.hero.downloadMac')}
                download={Boolean(mac)}
                solid
              />
              <Pill
                href={windows?.url ?? RELEASE_FALLBACK_URL.windows}
                target="hero-windows"
                label={t('chiakeyPage.hero.downloadWindows')}
                download={Boolean(windows)}
                solid
              />
            </HStack>
            {/* 版本號載入後才出現，先留一行高度避免版面跳動 */}
            <Text mt={5} minHeight="22px" fontSize="13px" lineHeight="22px" style={{ color: MIST }}>
              {version && fill(t('chiakeyPage.hero.version'), { version })}
            </Text>
          </m.div>
        </Stack>
        <Stats />
      </Container>
    </Box>
  )
}

export default ChiaKeyHero
