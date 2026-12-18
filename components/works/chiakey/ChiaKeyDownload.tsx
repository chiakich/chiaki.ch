import { Box, Grid, styled } from 'styled-system/jsx'
import MotionSection from 'components/portfolio/MotionSection'
import { useI18n } from 'i18n'
import { LINE_DARK, MIST, Pill, Section, SpecRow } from './parts'
import { RELEASE_FALLBACK_URL, useLatestRelease } from './useLatestRelease'

const Heading = styled.h3
const Text = styled.p

const PLATFORMS = ['mac', 'windows'] as const
const ROWS = ['requires', 'install', 'note']

const Platform = ({ platform }: { platform: (typeof PLATFORMS)[number] }) => {
  const { t } = useI18n()
  const release = useLatestRelease(platform)

  return (
    <Box>
      <Heading fontWeight="bold" mb={6} fontSize={{ base: '2xl', md: '3xl' }} lineHeight="1.2">{platform === 'mac' ? 'macOS' : 'Windows'}</Heading>
      <Box as="dl" mb={7} style={{ borderBottom: `1px solid ${LINE_DARK}` }}>
        {ROWS.map((row) => (
          <SpecRow key={row} label={t(`chiakeyPage.download.rows.${row}`)}>{t(`chiakeyPage.download.${platform}.${row}`)}</SpecRow>
        ))}
      </Box>
      <Pill
        href={release?.url ?? RELEASE_FALLBACK_URL[platform]}
        target={`download-${platform}`}
        label={t(`chiakeyPage.download.${platform}.label`)}
        download={Boolean(release)}
        solid
      />
    </Box>
  )
}

const ChiaKeyDownload = () => {
  const { t } = useI18n()

  return (
    <Section id="download" index="06" title="DOWNLOAD" sub={t('chiakeyPage.download.title')} background="linear-gradient(180deg, #0e0716 0%, #2a1440 45%, #3d2159 100%)">
      <Grid columns={{ base: 1, md: 2 }} columnGap={14} rowGap={16}>
        {PLATFORMS.map((platform, index) => (
          <MotionSection key={platform} delay={index * 0.08}><Platform platform={platform} /></MotionSection>
        ))}
      </Grid>
      <Box mt={{ base: 14, md: 20 }} maxW="52em">
        <Pill href="https://github.com/chiakich/ChiaKey" target="github" label={t('chiakeyPage.download.source')} detail="GitHub" />
        <Text mt={6} fontSize="xs" lineHeight="1.9" style={{ color: MIST }}>{t('chiakeyPage.download.disclaimer')}</Text>
      </Box>
    </Section>
  )
}

export default ChiaKeyDownload
