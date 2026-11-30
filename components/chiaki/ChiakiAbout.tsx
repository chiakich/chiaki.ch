import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { Box, Flex, Grid, styled } from 'styled-system/jsx'
import { localizedPath, useI18n } from 'i18n'
import { INK, JOST, NIGHT, ORANGE, SNOW } from './chiakiData'
import { Container, Pill, Reveal, RightArrow } from './parts'
import SectionTitle from './SectionTitle'
import ProducerBreeze from './ProducerBreeze'
import NtscImage from 'components/effects/NtscImage'
import { PORTRAIT_LINES, PORTRAIT_TAPE } from 'components/profile/CharacterPanel'

const PORTRAIT = '/assets/profile/chiaki_v2_web.webp'
const X_PROFILE = 'https://x.com/chiakiuk'

const Text = styled.p
const Img = styled.img

// Loaded only once in view, so the self-drawing stroke plays where it can be seen
const Signature = ({ alt }: { alt: string }) => {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const [src, setSrc] = useState('')
  useEffect(() => {
    if (inView) setSrc(`/assets/story/character/signature-animated.svg?v=${Date.now()}`)
  }, [inView])
  return (
    <Box ref={ref} width={{ base: '150px', md: '190px' }} aspectRatio="410 / 280">
      {src && <Img src={src} alt={alt} width="100%" filter="brightness(0) invert(1)" opacity={0.92} transform="rotate(-4deg)" />}
    </Box>
  )
}

const ChiakiAbout = () => {
  const { locale, t } = useI18n()
  return (
    <Box as="section" id="producer" scrollMarginTop="72px" position="relative" overflow="hidden" pt={{ base: 20, md: '130px' }} style={{ backgroundColor: NIGHT, color: SNOW }}>
      <Box aria-hidden position="absolute" inset="0" pointerEvents="none" maskImage="linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)">
        <ProducerBreeze />
      </Box>
      <Container>
        <Reveal position="relative" zIndex={1}>
          <SectionTitle index="09" sub={t('chiakiPage.sections.producer')} dark rule={false}>PRODUCER</SectionTitle>
        </Reveal>
        <Grid gridTemplateColumns={{ base: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' }} columnGap={16} rowGap={6} alignItems="center">
          {/* On phones the portrait leads and the copy rides up over its faded hem */}
          <Reveal position="relative" zIndex={1} order={{ base: 1, md: 0 }} display="flex" flexDirection="column" alignItems="flex-start" gap={6} mt={{ base: '-96px', md: 0 }} pl={{ md: 10 }}>
            <Box as="h3" display="flex" flexDirection="column" gap={1}>
              <styled.span fontWeight="black" fontSize={{ base: '44px', md: 'clamp(52px, 5vw, 72px)' }} lineHeight="1.1" letterSpacing={locale === 'en' ? '.02em' : '.1em'}>{t('chiakiPage.about.name')}</styled.span>
              {locale !== 'en' && (
                <styled.span fontWeight="medium" fontSize={{ base: '15px', md: '18px' }} letterSpacing=".3em" style={{ fontFamily: JOST, color: ORANGE }}>CHIAKI SUZUKAZE</styled.span>
              )}
            </Box>
            <Text maxW="30em" fontSize={{ base: '16px', md: '18px' }} lineHeight="2">{t('chiakiPage.about.body')}</Text>
            {/* Signed off at the bottom right of the note, like a letter */}
            <Box alignSelf="stretch" maxW="30em" display="flex" justifyContent="flex-end" mt={-4}>
              <Signature alt={t('characterPage.signatureAlt')} />
            </Box>
            <Flex flexWrap="wrap" gap={4} mt={2}>
              <Pill href={X_PROFILE} tone="accent" track={['about-click', { target: 'x' }]} newTab icon={<RightArrow />}>{t('chiakiPage.about.x')}</Pill>
              <Pill href={localizedPath('/profile', locale)} tone="outline" dot={{ backgroundColor: ORANGE, color: INK }} track={['about-click', { target: 'profile' }]} icon={<RightArrow />}>{t('chiakiPage.about.more')}</Pill>
            </Flex>
          </Reveal>

          {/* Same tape playback as the profile panel; pulled left so the copy laps onto it, cropped around the thighs */}
          <Reveal delay={0.15} position="relative" justifySelf={{ base: 'center', md: 'start' }} ml={{ md: '-120px' }} width={{ base: '100%', md: 'calc(100% + 120px)' }} maxW={{ base: '380px', md: 'none' }} mt={{ base: 8, md: 6 }} aspectRatio={{ base: '1012 / 1000', md: '656 / 700' }} overflow="hidden" maskImage="linear-gradient(to bottom, black 62%, transparent 100%)">
            {/* Wider than the frame so the figure fills it; nudged right on phones since the art leans left */}
            <Box position="absolute" top="0" bottom="0" left={{ base: '56%', md: '50%' }} transform="translateX(-50%)" width={{ base: '118%', md: '110%' }} transformOrigin="50% 100%" animation="breathe 5.5s ease-in-out infinite" _motionReduce={{ animation: 'none' }}>
              <NtscImage src={PORTRAIT} params={PORTRAIT_TAPE} lines={PORTRAIT_LINES} fit="cover" fitPosition="top" />
              <Box aria-hidden position="absolute" inset="0" pointerEvents="none" overflow="hidden" maskImage={`url(${PORTRAIT})`} maskSize="cover" maskRepeat="no-repeat" maskPosition="top">
                <Box position="absolute" inset="0" backgroundImage="repeating-linear-gradient(180deg, rgba(6,18,26,.34) 0px, rgba(6,18,26,0) 1.6px, rgba(6,18,26,0) 3px)" mixBlendMode="multiply" opacity={0.5} />
                <Box position="absolute" left="0" right="0" height="22%" background="linear-gradient(180deg, transparent, rgba(236,248,255,.12) 50%, transparent)" animation="projectionSweep 6.5s linear infinite" />
              </Box>
            </Box>
          </Reveal>
        </Grid>
      </Container>
    </Box>
  )
}

export default ChiakiAbout
