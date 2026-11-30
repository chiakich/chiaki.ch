import { Box, Flex, Grid, styled } from 'styled-system/jsx'
import { useI18n } from 'i18n'
import { LINE_LIGHT, MIST, NIGHT, ORANGE, SNOW } from './chiakiData'
import { listOf } from './voicebankData'
import { Container, Gauge, Pill, Reveal, RightArrow } from './parts'
import SectionTitle from './SectionTitle'
import VocoderCloud from './VocoderCloud'
import VocoderTerrain from './VocoderTerrain'

const GITHUB = 'https://github.com/chiakich/chiaki-vocoder'
const HUGGING_FACE = 'https://huggingface.co/chiakic/chiaki-vocoder'

const SPECS: [string, string][] = [
  ['MODEL', 'NSF-HiFiGAN'],
  ['INPUT', '128-bin mel + f0'],
  ['OUTPUT', '44.1 kHz waveform'],
  ['LICENSE', 'Apache-2.0'],
]

const Text = styled.p
const Span = styled.span

const ChiakiVocoder = () => {
  const { t } = useI18n()
  return (
    <Box as="section" id="vocoder" scrollMarginTop="72px" position="relative" overflow="hidden" pt={{ base: 20, md: '130px' }} pb={{ base: 20, md: '80px' }} style={{ backgroundColor: NIGHT, color: SNOW }}>
      <Box aria-hidden position="absolute" inset="0" opacity={0.45} pointerEvents="none" css={{ maskImage: 'linear-gradient(to bottom, transparent 10%, black 45%, black 85%, transparent)' }}>
        <VocoderTerrain />
      </Box>
      <Container position="relative" zIndex={1}>
        <Reveal>
          <Flex alignItems="center" columnGap="18px" mb={5} fontFamily="mono" fontSize="13px" letterSpacing=".2em" style={{ color: ORANGE }}>
            <Span>ONE MORE THING</Span>
            <Gauge />
          </Flex>
          <SectionTitle index="08" sub={t('chiakiPage.sections.vocoder')} dark gap="56px">VOCODER</SectionTitle>
        </Reveal>

        <Grid gridTemplateColumns={{ base: '1fr', lg: 'minmax(0, 4fr) minmax(0, 6fr)' }} columnGap={16} rowGap={10} alignItems="center">
          <Reveal position="relative" zIndex={1} gridColumn={{ lg: 2 }} gridRow={{ lg: 1 }} display="flex" flexDirection="column" gap={6}>
            <Text as="h3" fontSize={{ base: '18px', md: '21px' }} fontWeight="bold" mb={-2}>{t('chiakiPage.vocoder.title')}</Text>
            {listOf(t, 'chiakiPage.vocoder.body').map((paragraph) => (
              <Text key={paragraph} fontSize={{ base: '15px', md: '17px' }} lineHeight="2">{paragraph}</Text>
            ))}
            <Grid as="dl" gridTemplateColumns="auto minmax(0, 1fr)" columnGap={7} rowGap="9px" py={5} fontSize="15px" style={{ borderTop: `1px solid ${LINE_LIGHT}`, borderBottom: `1px solid ${LINE_LIGHT}` }}>
              {SPECS.map(([label, value]) => [
                <Box as="dt" key={`${label}-dt`} fontFamily="mono" fontSize="11px" letterSpacing=".2em" lineHeight="2.2" style={{ color: MIST }}>{label}</Box>,
                <Box as="dd" key={`${label}-dd`} fontFamily="mono">{value}</Box>,
              ])}
            </Grid>
            <Flex flexWrap="wrap" gap={4}>
              <Pill href={HUGGING_FACE} tone="accent" track={['vocoder-click', { target: 'hugging-face' }]} newTab icon={<RightArrow />}>Hugging Face</Pill>
              <Pill href={GITHUB} tone="outline" dot={{ backgroundColor: ORANGE, color: '#161c26' }} track={['vocoder-click', { target: 'github' }]} newTab icon={<RightArrow />}>GitHub</Pill>
            </Flex>
          </Reveal>

          {/* Decoration only: centred on the left column and spilling under the copy on desktop, a faint backdrop on smaller screens */}
          <Reveal delay={0.15} aria-hidden position={{ base: 'absolute', lg: 'relative' }} top={{ base: '120px', lg: 'auto' }} left={{ base: '-10%', lg: '-37.5%' }} right={{ base: '-10%', lg: 'auto' }} width={{ lg: '175%' }} my={{ lg: '-48px' }} gridColumn={{ lg: 1 }} gridRow={{ lg: 1 }} zIndex={0} pointerEvents="none">
            <Box opacity={{ base: 0.28, lg: 1 }} css={{ maskImage: { base: 'radial-gradient(closest-side, black 55%, transparent)', lg: 'none' } }}>
              <VocoderCloud />
            </Box>
          </Reveal>
        </Grid>
      </Container>
    </Box>
  )
}

export default ChiakiVocoder
