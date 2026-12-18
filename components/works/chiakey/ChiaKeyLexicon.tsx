import { Box, Flex, Grid, styled } from 'styled-system/jsx'
import MotionSection from 'components/portfolio/MotionSection'
import { useI18n } from 'i18n'
import { LazyImg as Image } from 'components/ui/LazyImg'
import { JOST, MIST, PLUM, Pill, Section, SpecRow } from './parts'

const Text = styled.p
const Span = styled.span

const ROWS = ['sources', 'method', 'trending', 'update', 'yours']

const ChiaKeyLexicon = () => {
  const { t } = useI18n()

  return (
    <Section id="lexicon" index="03" title="LEXICON" sub={t('chiakeyPage.lexicon.title')} background={PLUM}>
      <Grid columns={{ base: 1, lg: 12 }} columnGap={12} rowGap={12}>
        <Box gridColumn={{ lg: 'span 5' }}>
          <MotionSection>
            <Flex alignItems="center" gap={5}>
              <Image
                src="/assets/works/chiakey/chiakey-lexicon-icon.webp"
                alt={t('chiakeyPage.lexicon.iconAlt')}
                width={{ base: '64px', md: '84px' }}
                height={{ base: '64px', md: '84px' }}
                borderRadius={{ base: '14px', md: '19px' }}
                flexShrink={0}
              />
              <Text lineHeight="1">
                <Span fontWeight="medium" fontSize={{ base: '4.6rem', md: '6.4rem' }} letterSpacing="-.02em" style={{ fontFamily: JOST }}>{t('chiakeyPage.lexicon.corpus.value')}</Span>
                <Span ml={2} fontSize={{ base: 'lg', md: 'xl' }} fontWeight="bold">{t('chiakeyPage.lexicon.corpus.unit')}</Span>
              </Text>
            </Flex>
            <Text mt={7} fontSize="15px" lineHeight="2.05" style={{ color: MIST }}>{t('chiakeyPage.lexicon.body')}</Text>
            <Box mt={8}>
              <Pill href="https://github.com/chiakich/ChiaKey-Lexicon-V2" target="lexicon-v2" label={t('chiakeyPage.lexicon.contribute')} detail="ChiaKey-Lexicon-V2" />
            </Box>
          </MotionSection>
        </Box>
        <Box gridColumn={{ lg: 'span 7' }}>
          <MotionSection delay={0.1}>
            <Box as="dl">
              {ROWS.map((row) => (
                <SpecRow key={row} label={t(`chiakeyPage.lexicon.rows.${row}.label`)}>{t(`chiakeyPage.lexicon.rows.${row}.body`)}</SpecRow>
              ))}
            </Box>
          </MotionSection>
        </Box>
      </Grid>
    </Section>
  )
}

export default ChiaKeyLexicon
