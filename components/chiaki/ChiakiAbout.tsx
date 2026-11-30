import { Box, Flex, Grid, styled } from 'styled-system/jsx'
import { localizedPath, useI18n } from 'i18n'
import { INK, NIGHT, ORANGE, SNOW } from './chiakiData'
import { Container, Pill, Reveal, RightArrow } from './parts'
import SectionTitle from './SectionTitle'
import NtscImage from 'components/effects/NtscImage'
import { PORTRAIT_LINES, PORTRAIT_TAPE } from 'components/profile/CharacterPanel'

const PORTRAIT = '/assets/profile/chiaki_v2_web.webp'
const X_PROFILE = 'https://x.com/chiakiuk'

const Text = styled.p

const ChiakiAbout = () => {
  const { locale, t } = useI18n()
  return (
    <Box as="section" id="producer" scrollMarginTop="72px" position="relative" overflow="hidden" pt={{ base: 20, md: '130px' }} style={{ backgroundColor: NIGHT, color: SNOW }}>
      <Container>
        <Reveal position="relative" zIndex={1}>
          <SectionTitle index="09" sub={t('chiakiPage.sections.producer')} dark rule={false}>PRODUCER</SectionTitle>
        </Reveal>
        <Grid gridTemplateColumns={{ base: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' }} columnGap={16} rowGap={6} alignItems="center">
          {/* On phones the portrait leads and the copy rides up over its faded hem */}
          <Reveal position="relative" zIndex={1} order={{ base: 1, md: 0 }} display="flex" flexDirection="column" alignItems="flex-start" gap={6} mt={{ base: '-96px', md: 0 }} pl={{ md: 10 }}>
            <Text maxW="30em" fontSize={{ base: '16px', md: '18px' }} lineHeight="2">
              <styled.span fontWeight="bold">{t('chiakiPage.about.greeting')}</styled.span>
              <br />
              {t('chiakiPage.about.body')}
            </Text>
            <Flex flexWrap="wrap" gap={4} mt={2}>
              <Pill href={X_PROFILE} tone="accent" track={['about-click', { target: 'x' }]} newTab icon={<RightArrow />}>{t('chiakiPage.about.x')}</Pill>
              <Pill href={localizedPath('/profile', locale)} tone="outline" dot={{ backgroundColor: ORANGE, color: INK }} track={['about-click', { target: 'profile' }]} icon={<RightArrow />}>{t('chiakiPage.about.more')}</Pill>
            </Flex>
          </Reveal>

          {/* Same tape playback as the profile panel; cropped around the thighs, fading out above the section's edge */}
          <Reveal delay={0.15} position="relative" justifySelf="center" width="100%" maxW={{ base: '380px', md: '560px' }} mt={{ base: 8, md: 6 }} aspectRatio={{ base: '1012 / 1000', md: '1012 / 1120' }} maskImage="linear-gradient(to bottom, black 62%, transparent 100%)">
            <NtscImage src={PORTRAIT} params={PORTRAIT_TAPE} lines={PORTRAIT_LINES} fit="cover" fitPosition="top" />
            <Box aria-hidden position="absolute" inset="0" pointerEvents="none" overflow="hidden" maskImage={`url(${PORTRAIT})`} maskSize="cover" maskRepeat="no-repeat" maskPosition="top">
              <Box position="absolute" inset="0" backgroundImage="repeating-linear-gradient(180deg, rgba(6,18,26,.34) 0px, rgba(6,18,26,0) 1.6px, rgba(6,18,26,0) 3px)" mixBlendMode="multiply" opacity={0.5} />
              <Box position="absolute" left="0" right="0" height="22%" background="linear-gradient(180deg, transparent, rgba(236,248,255,.12) 50%, transparent)" animation="projectionSweep 6.5s linear infinite" />
            </Box>
          </Reveal>
        </Grid>
      </Container>
    </Box>
  )
}

export default ChiakiAbout
