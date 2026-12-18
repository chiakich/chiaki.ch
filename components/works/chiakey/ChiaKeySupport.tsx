import { Box, Flex, Grid, styled } from 'styled-system/jsx'
import MotionSection from 'components/portfolio/MotionSection'
import { useI18n } from 'i18n'
import { umamiAttrs } from 'lib/analytics'
import { GRAPE, INK, INK_SOFT, Section } from './parts'

const Heading = styled.h3
const Text = styled.p
const Link = styled.a

// 花錢的方式刻意排在最後，三種支持的份量一樣
const WAYS: [string, [string, string][]][] = [
  ['report', [['report', 'https://github.com/chiakich/ChiaKey-Lexicon-V2/issues/new']]],
  ['share', [['github', 'https://github.com/chiakich/ChiaKey']]],
  ['fund', [['ecpay', 'https://p.ecpay.com.tw/2A3B186'], ['koFi', 'https://ko-fi.com/A0A21UAIV9']]],
]

const ChiaKeySupport = () => {
  const { t } = useI18n()

  return (
    <Section id="support" index="08" title="SUPPORT" sub={t('chiakeyPage.support.title')} lead={t('chiakeyPage.support.lead')} light>
      <MotionSection>
        <Text maxW="50em" fontSize="15px" lineHeight="2.05" style={{ color: INK_SOFT }}>{t('chiakeyPage.support.costs')}</Text>
      </MotionSection>
      <Grid columns={{ base: 1, md: 3 }} columnGap={10} rowGap={10} mt={{ base: 12, md: 16 }}>
        {WAYS.map(([id, links], index) => (
          <MotionSection key={id} delay={index * 0.08}>
            <Box pt={4} style={{ borderTop: `2px solid ${INK}` }}>
              <Heading fontSize="lg" fontWeight="bold">{t(`chiakeyPage.support.ways.${id}.title`)}</Heading>
              <Text mt={2} fontSize="sm" lineHeight="1.95" style={{ color: INK_SOFT }}>{t(`chiakeyPage.support.ways.${id}.body`)}</Text>
              <Flex flexWrap="wrap" columnGap={6} mt={2}>
                {links.map(([target, href]) => (
                  <Link
                    key={target}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    {...umamiAttrs('support-click', { target: `chiakey-${target}` })}
                    display="inline-flex"
                    alignItems="center"
                    minH="44px"
                    fontSize="sm"
                    fontWeight="bold"
                    textDecoration="underline"
                    textUnderlineOffset="4px"
                    style={{ color: GRAPE }}
                  >
                    {t(`chiakeyPage.support.links.${target}`)}
                  </Link>
                ))}
              </Flex>
            </Box>
          </MotionSection>
        ))}
      </Grid>
      <Text mt={{ base: 12, md: 16 }} fontSize={{ base: 'md', md: 'lg' }} lineHeight="1.9">{t('chiakeyPage.support.closing')}</Text>
    </Section>
  )
}

export default ChiaKeySupport
