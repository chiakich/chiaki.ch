import { Box, Grid, styled } from 'styled-system/jsx'
import MotionSection from 'components/portfolio/MotionSection'
import { useI18n } from 'i18n'
import { LazyImg as Image } from 'components/ui/LazyImg'
import { JOST, LILAC, LINE_DARK, MIST, Section, VIOLET } from './parts'

const Heading = styled.h3
const Text = styled.p

const YEARS = ['2008', '2013', '2026', '2.0']

const ChiaKeyStory = () => {
  const { t } = useI18n()

  return (
    <Section id="history" index="05" title="HISTORY" sub={t('chiakeyPage.history.title')}>
      <Grid columns={{ base: 1, lg: 12 }} columnGap={12} rowGap={10} alignItems="center">
        <Box gridColumn={{ lg: 'span 7' }}>
          <MotionSection>
            <Text fontSize={{ base: 'md', md: 'lg' }} lineHeight="2.05" style={{ color: LILAC }}>{t('chiakeyPage.history.body')}</Text>
            <Text mt={5} fontSize="15px" lineHeight="2.05" style={{ color: MIST }}>{t('chiakeyPage.history.migrate')}</Text>
          </MotionSection>
        </Box>
        <Box gridColumn={{ lg: 'span 5' }}>
          <MotionSection delay={0.1}>
            <Image src="/assets/works/chiakey/about.webp" alt={t('chiakeyPage.history.imageAlt')} width="100%" display="block" borderRadius="14px" />
          </MotionSection>
        </Box>
      </Grid>
      <Grid as="ol" columns={{ base: 1, sm: 2, lg: 4 }} columnGap={8} rowGap={9} mt={{ base: 14, md: 20 }}>
        {YEARS.map((year, index) => (
          <Box as="li" key={year} pt={4} listStyle="none" style={{ borderTop: `1px solid ${LINE_DARK}` }}>
            <Text fontWeight="medium" fontSize="2.1rem" lineHeight="1.2" style={{ fontFamily: JOST, color: VIOLET }}>{year}</Text>
            <Heading fontWeight="bold" mt={2} mb={1} fontSize="md">{t(`chiakeyPage.history.timeline.${index}.title`)}</Heading>
            <Text fontSize="sm" lineHeight="1.9" style={{ color: MIST }}>{t(`chiakeyPage.history.timeline.${index}.description`)}</Text>
          </Box>
        ))}
      </Grid>
    </Section>
  )
}

export default ChiaKeyStory
