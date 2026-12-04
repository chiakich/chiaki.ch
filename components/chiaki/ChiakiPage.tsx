import Head from 'next/head'
import { useEffect, useState, type ReactNode } from 'react'
import { css, cx } from 'styled-system/css'
import { Box, Flex, Grid, styled } from 'styled-system/jsx'
import { IMPROVE_EMAIL } from './voicebankData'
import { useI18n } from 'i18n'
import { track } from 'lib/analytics'
import { INK, JOST, LANGS, LINE_LIGHT, MIST, NIGHT, ORANGE, RUINS_FAR, SNOW } from './chiakiData'
import { LINES } from './songData'
import { Container, Reveal, Snow } from './parts'
import ChiakiHero from './ChiakiHero'
import ChiakiProfile from './ChiakiProfile'
import ChiakiDemo from './ChiakiDemo'
import ChiakiLanguages from './ChiakiLanguages'
import ChiakiSing from './ChiakiSing'
import ChiakiSpec from './ChiakiSpec'
import ChiakiDesign from './ChiakiDesign'
import ChiakiTerms from './ChiakiTerms'
import ChiakiSong from './ChiakiSong'
import ChiakiVocoder from './ChiakiVocoder'
import ChiakiAbout from './ChiakiAbout'

const Text = styled.p
const Span = styled.span
const Link = styled.a

// font-family inherits already resolved, so the swapped --cjk only takes effect where it is declared again.
// Zero specificity lets any element's own fontFamily (mono, Jost) still win; Panda's key type doesn't allow & mid-selector, hence the spread
const JA_FAMILY = { ':where(&) :where([lang=ja])': { fontFamily: 'var(--cjk), sans-serif' } }

// Han glyphs differ between TC and JP, so Japanese text (and the whole ja locale) swaps the CJK faces
const pageFont = css({
  '--cjk': "'Noto Sans TC'",
  fontFamily: 'var(--cjk), sans-serif',
  'html:lang(ja) &': { '--cjk': "'Noto Sans JP', 'Noto Sans TC'" },
  // Noto CJK draws curly quotes full-width, so English pulls just those glyphs from Latin Noto Sans
  'html:lang(en) &': { '--cjk': "'Noto Sans', 'Noto Sans TC'" },
  '& [lang=ja]': { '--cjk': "'Noto Sans JP', 'Noto Sans TC'" },
  ...JA_FAMILY,
})

// Sections flagged by useOffscreenPause stop their looping CSS animations, and the snow layers (each a full-section GPU texture) are dropped entirely
const OFFSCREEN = css({
  '& [data-offscreen] *, & [data-offscreen] *::before, & [data-offscreen] *::after': { animationPlayState: 'paused !important' },
  '& [data-offscreen] [data-snow]': { display: 'none' },
})

const QUOTES = encodeURIComponent('‘’“”')

const WEIGHTS = 'wght@400;600;700;900'
// Off the ja locale, Japanese only appears in these fixed strings, so JP comes as one small text= subset
// instead of every unicode-range slice; a glyph missing here just falls back to TC
const JA_TEXT = encodeURIComponent([...new Set([
  'どこにいても、歌をお届けします。チアキ渡し歌わたしうた私',
  ...LINES.filter((line) => !line.code).map((line) => line.text),
  ...LANGS.filter((lang) => lang.tag === 'ja').map((lang) => lang.native + lang.song),
].join('').replace(/\s/g, ''))].join(''))

// CC BY requires links to the source and the license itself
const CreditLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} target="_blank" rel="noopener noreferrer" textDecoration="underline" textUnderlineOffset="3px">{children}</Link>
)

const CREDITS: [string, ReactNode][] = [
  ['VOICE', 'CHiAKi'],
  ['ILLUSTRATION', 'shONe'],
  ['EDITOR', 'OpenUtau-Chiaki — based on OpenUtau (MIT)'],
  ['VOCODER', 'Chiaki-Vocoder — Chiaki.C (Apache-2.0)'],
  ['ENGINE', 'DiffSinger — Team OpenVPI (Apache-2.0)'],
  ['MULTILINGUAL', <><CreditLink href="https://github.com/OpenBMB/VoxCPM">VoxCPM2</CreditLink> — OpenBMB (<CreditLink href="https://www.apache.org/licenses/LICENSE-2.0">Apache-2.0</CreditLink>)</>],
  ['DATASETS', <>
    Nitech Japanese Speech Database &quot;NIT SONG070 F001&quot;, Nagoya Institute of Technology (<CreditLink href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</CreditLink>)
    <br />
    <CreditLink href="https://zenodo.org/records/1442513">VocalSet</CreditLink> — Julia Wilkins, Prem Seetharaman, Alison Wahl, Bryan Pardo (<CreditLink href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</CreditLink>)
  </>],
]

const EdgeStripe = ({ side }: { side: 'left' | 'right' }) => (
  <Box aria-hidden position="absolute" top="0" bottom="0" width={{ base: '5px', md: '8px' }} zIndex={9} backgroundImage="repeating-linear-gradient(-45deg, #df8a42 0 5px, #f7f9fa 5px 10px)" style={{ [side]: 0 }} />
)

const Footer = () => {
  const { t } = useI18n()
  return (
    <Box as="footer" position="relative" overflow="hidden" pt={{ base: 20, md: '130px' }} style={{ backgroundColor: NIGHT, color: SNOW }}>
      <styled.svg aria-hidden viewBox="0 0 1240 360" preserveAspectRatio="none" position="absolute" left="0" bottom="0" width="100%" height="300px">
        <path fill="#27303d" d={RUINS_FAR} />
      </styled.svg>
      <Snow />
      <Container position="relative" zIndex={1} pb={10}>
        <Flex flexWrap="wrap" alignItems="flex-end" columnGap="96px" rowGap={10}>
          <Reveal flex="1 1 480px" minW="0">
            <Text lang="ja" fontWeight="medium" fontSize={{ base: 'xl', md: 'clamp(22px, 2.4vw, 34px)' }} lineHeight="1.7" letterSpacing=".1em">どこにいても、歌をお届けします。</Text>
          </Reveal>
          <Reveal flex="1 1 440px" minW="0" delay={0.15}>
            <Grid as="dl" gridTemplateColumns="auto minmax(0, 1fr)" columnGap={7} rowGap="9px" fontSize="15px" lineHeight="1.6">
              {CREDITS.map(([label, value]) => [
                <Box as="dt" key={`${label}-dt`} fontFamily="mono" fontSize="11px" letterSpacing=".2em" lineHeight="2.2" style={{ color: MIST }}>{label}</Box>,
                <Box as="dd" key={`${label}-dd`}>{value}</Box>,
              ])}
              <Box as="dt" fontFamily="mono" fontSize="11px" letterSpacing=".2em" lineHeight="2.2" style={{ color: MIST }}>CONTACT</Box>
              <Box as="dd">
                <Link href={`mailto:${IMPROVE_EMAIL}`} fontWeight="bold" textDecoration="underline" textUnderlineOffset="3px" style={{ color: ORANGE }}>{IMPROVE_EMAIL}</Link>
                <Span ml={3}>{t('chiakiPage.contact')}</Span>
              </Box>
            </Grid>
          </Reveal>
        </Flex>
        <Text aria-hidden mt={14} fontWeight="bold" fontSize={{ base: '4.5rem', md: 'clamp(4.5rem, 19vw, 17rem)' }} lineHeight="0.86" color="transparent" whiteSpace="nowrap" style={{ fontFamily: JOST, WebkitTextStroke: '1.5px rgba(238,242,245,.34)' }}>CHiAKi</Text>
        <Flex flexWrap="wrap" justifyContent="space-between" columnGap={6} rowGap="6px" mt="26px" pt={4} fontSize="13px" style={{ borderTop: `1px solid ${LINE_LIGHT}`, color: MIST }}>
          <Span fontFamily="mono" letterSpacing=".18em">CHIAKI.CH / VOICE ARCHIVE</Span>
          <Span>© 千秋稻荷社</Span>
        </Flex>
      </Container>
    </Box>
  )
}

const BackToTop = () => {
  const { t } = useI18n()
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <styled.button
      type="button"
      onClick={() => window.scrollTo({ top: 0 })}
      aria-label={t('chiakiPage.backToTop')}
      position="fixed"
      right={{ base: 4, md: 8 }}
      bottom={{ base: 4, md: 8 }}
      zIndex={20}
      width="48px"
      height="48px"
      display="flex"
      alignItems="center"
      justifyContent="center"
      cursor="pointer"
      transition="opacity .3s, transform .3s, visibility .3s, color .2s"
      borderRadius="50%"
      boxShadow="0 2px 12px rgba(22,28,38,.18)"
      _hover={{ color: '#df8a42' }}
      _motionReduce={{ transition: 'none' }}
      backgroundColor="white"
      color="#161c26"
      style={{ opacity: shown ? 1 : 0, transform: shown ? 'none' : 'translateY(12px)', visibility: shown ? 'visible' : 'hidden' }}
    >
      <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden><path d="M8 2 2 8l1.4 1.4L7 5.8V14h2V5.8l3.6 3.6L14 8z" fill="currentColor" /></svg>
    </styled.button>
  )
}

const TRACKED_SECTIONS = ['profile', 'listen', 'languages', 'design', 'spec', 'download', 'terms', 'song', 'vocoder', 'producer']
// A section counts once it holds the middle of the viewport for a second, so smooth-scroll fly-throughs from the hero CTAs don't register
const DWELL_MS = 1000

const useSectionViews = () => {
  useEffect(() => {
    const timers = new Map<Element, number>()
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        window.clearTimeout(timers.get(target))
        timers.delete(target)
        if (!isIntersecting) return
        timers.set(target, window.setTimeout(() => {
          track('section-view', { section: target.id })
          observer.unobserve(target)
        }, DWELL_MS))
      })
    }, { rootMargin: '-45% 0px -45% 0px' })
    TRACKED_SECTIONS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => {
      observer.disconnect()
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])
}

// The margin lets the snow re-raster before it scrolls into view
const useOffscreenPause = () => {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => target.toggleAttribute('data-offscreen', !isIntersecting))
    }, { rootMargin: '50% 0px' })
    document.querySelectorAll('[data-chiaki-page] > section, [data-chiaki-page] > footer').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
}

const ChiakiPage = () => {
  const { locale } = useI18n()
  useSectionViews()
  useOffscreenPause()
  return (
    // Long page exceeds justfont's per-font subset cap, so skip the loader and use Google's Noto
    <Box data-jf-skip data-smooth-scroll data-chiaki-page className={cx(pageFont, OFFSCREEN)} position="relative" minHeight="100vh" overflowX="clip" pt="44px" style={{ backgroundColor: SNOW, color: INK }}>
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Only the locale's own CJK family is loaded in full; JP alone covers everything on the ja page */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- Jost and the Noto faces are only used on this page */}
        <link href={`https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&family=Noto+Sans+${locale === 'ja' ? 'JP' : 'TC'}:${WEIGHTS}&display=swap`} rel="stylesheet" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- see above */}
        {locale !== 'ja' && <link href={`https://fonts.googleapis.com/css2?family=Noto+Sans+JP:${WEIGHTS}&text=${JA_TEXT}&display=swap`} rel="stylesheet" />}
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- see above */}
        {locale === 'en' && <link href={`https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;900&text=${QUOTES}&display=swap`} rel="stylesheet" />}
      </Head>
      <EdgeStripe side="left" />
      <EdgeStripe side="right" />
      <ChiakiHero />
      <ChiakiProfile />
      <ChiakiDemo />
      <ChiakiLanguages />
      <ChiakiDesign />
      <ChiakiSpec />
      <ChiakiSing />
      <ChiakiTerms />
      <ChiakiSong />
      <ChiakiVocoder />
      <ChiakiAbout />
      <Footer />
      <BackToTop />
    </Box>
  )
}

export default ChiakiPage
