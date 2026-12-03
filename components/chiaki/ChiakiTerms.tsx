import { useEffect, useRef, useState } from 'react'
import { Box, Flex, Grid, styled } from 'styled-system/jsx'
import { localizedPath, type Locale, useI18n } from 'i18n'
import { track } from 'lib/analytics'
import { IMPROVE_EMAIL, listOf } from './voicebankData'
import { DUSK_TERMS, INK, ORANGE, PAPER, SNOW, TERM_COLORS, TERM_STATUSES } from './chiakiData'
import { Container, Reveal } from './parts'
import SectionTitle from './SectionTitle'
import { HashtagRow } from './Hashtags'

const Text = styled.p
const Span = styled.span
const Heading3 = styled.h3
const Heading4 = styled.h4
const List = styled.ul
const ListItem = styled.li
const Button = styled.button
const Link = styled.a

const CREDIT_SHORT: Record<Locale, string> = {
  tw: 'Vocal: 千亞紀 CHiAKi (DiffSinger)',
  ja: 'Vocal: 千亜紀 CHiAKi (DiffSinger)',
  en: 'Vocal: CHiAKi (DiffSinger)',
}

const CREDIT_FULL_HEAD: Record<Locale, string> = {
  tw: 'Vocal: 千亞紀 CHiAKi (DiffSinger)',
  ja: 'Vocal: 千亜紀 CHiAKi (DiffSinger)',
  en: 'Vocal: 千亞紀 CHiAKi (DiffSinger)',
}

const CreditChip = ({ variant, lines }: { variant: 'short' | 'full'; lines: string[] }) => {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const copyText = lines.join('\n')
  return (
    <Button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(copyText)
        setCopied(true)
        window.clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(() => setCopied(false), 1600)
        track('credit-copy', { variant })
      }}
      display="inline-flex"
      alignItems="center"
      justifyContent="space-between"
      gap={4}
      width={{ base: '100%', sm: 'auto' }}
      minH="44px"
      px="14px"
      py="8px"
      fontFamily="mono"
      fontSize={{ base: '13px', sm: '14px' }}
      lineHeight="1.5"
      textAlign="left"
      cursor="pointer"
      transition="border-color .2s ease"
      title={t('chiakiPage.terms.creditCopy')}
      style={{ backgroundColor: INK, color: SNOW, border: `1.5px solid ${copied ? ORANGE : INK}` }}
      _hover={{ borderColor: `${ORANGE} !important` }}
    >
      <Span display="flex" flexDirection="column" minW="0" overflowWrap="anywhere">
        <Span>{lines[0]}</Span>
        {lines[1] && <Span fontSize={{ base: '12px', sm: '13px' }} opacity={0.78}>{lines[1]}</Span>}
      </Span>
      <Span flexShrink={0} fontSize="12px" aria-live="polite" style={{ color: copied ? ORANGE : SNOW, opacity: copied ? 1 : 0.7 }}>
        {copied ? t('chiakiPage.hashtag.copied') : t('chiakiPage.hashtag.copyShort')}
      </Span>
    </Button>
  )
}

const CreditRow = () => {
  const { t, locale } = useI18n()
  const pageUrl = `https://chiaki.ch${localizedPath('/character/chiaki', locale)}`
  const items: { variant: 'short' | 'full'; labelKey: string; lines: string[] }[] = [
    { variant: 'short', labelKey: 'chiakiPage.terms.creditShort', lines: [CREDIT_SHORT[locale]] },
    { variant: 'full', labelKey: 'chiakiPage.terms.creditFull', lines: [CREDIT_FULL_HEAD[locale], pageUrl] },
  ]
  return (
    <Flex flexWrap="wrap" alignItems="flex-start" columnGap={5} rowGap={3}>
      {items.map(({ variant, labelKey, lines }) => (
        <Flex key={variant} flexDirection="column" alignItems="flex-start" gap="6px" width={{ base: '100%', sm: 'auto' }}>
          <Span fontSize="13px" fontWeight="bold">{t(labelKey)}</Span>
          <CreditChip variant={variant} lines={lines} />
        </Flex>
      ))}
    </Flex>
  )
}

const FullTerms = () => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const sections = listOf(t, 'voicebankPage.terms.sections', '.title')
  return (
    <Box mt={6} px={{ base: 5, md: 7 }} pt={7} pb={5} style={{ border: '1.5px solid rgba(22,28,38,.3)', backgroundColor: 'rgba(247,249,250,.6)' }}>
      {/* A mask, not a coloured overlay, since the dusk gradient still shows through the translucent panel */}
      <Box id="chiaki-terms" position="relative" maxW="46em" overflow="hidden" fontSize="15px" lineHeight="1.8" style={{ maxHeight: open ? 'none' : 360, maskImage: open ? undefined : 'linear-gradient(180deg, black 200px, transparent)' }}>
        <Text fontFamily="mono" fontSize="xs">{t('voicebankPage.terms.updated')}</Text>
        <Text mt={2}>{t('voicebankPage.terms.intro')}</Text>
        {sections.map((title, index) => (
          <Box key={title}>
            <Heading4 mt={7} mb={2} fontSize="md" fontWeight="bold">{title}</Heading4>
            <List listStyleType="disc" pl="1.2em">
              {listOf(t, `voicebankPage.terms.sections.${index}.items`).map((item) => <ListItem key={item} my="6px">{item}</ListItem>)}
            </List>
          </Box>
        ))}
      </Box>
      <Button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="chiaki-terms"
        display="inline-flex"
        alignItems="center"
        minH="48px"
        mt={3}
        px={6}
        borderRadius="999px"
        fontSize="15px"
        fontWeight="bold"
        cursor="pointer"
        style={{ border: `1.5px solid ${INK}` }}
      >
        {t(open ? 'chiakiPage.terms.collapse' : 'chiakiPage.terms.readMore')}
      </Button>
    </Box>
  )
}

const ChiakiTerms = () => {
  const { t } = useI18n()
  return (
    <Box as="section" id="terms" scrollMarginTop="72px" style={{ backgroundImage: DUSK_TERMS }}>
      <Container pt={{ base: 20, md: '130px' }} pb={{ base: 10, md: 20 }}>
        <Reveal>
          <SectionTitle index="06" sub={t('chiakiPage.sections.terms')} gap="56px">TERMS</SectionTitle>
        </Reveal>

        <Grid gridTemplateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(auto-fill, minmax(270px, 1fr))' }} gap={{ base: 3, md: 4 }}>
          {TERM_STATUSES.map((status, index) => {
            const tone = TERM_COLORS[status]
            return (
              <Reveal key={index} delay={index * 0.04} p={{ base: 4, md: 6 }} style={{ backgroundColor: PAPER, border: `1.5px solid ${tone.color}` }}>
                <Flex flexDirection={{ base: 'column-reverse', md: 'row' }} alignItems="flex-start" justifyContent="space-between" gap={{ base: 2, md: 3 }} mb="10px">
                  <Heading3 fontSize={{ base: 'md', md: '19px' }} fontWeight="bold" lineHeight="1.4">{t(`chiakiPage.terms.cards.${index}.title`)}</Heading3>
                  <Span flexShrink={0} display="inline-flex" alignItems="center" gap="6px" height="28px" px="10px" fontSize="13px" fontWeight="bold" style={{ backgroundColor: tone.bg, color: tone.color }}>
                    {tone.mark} {t(`chiakiPage.terms.status.${status}`)}
                  </Span>
                </Flex>
                <Text fontSize={{ base: '13px', md: '15px' }} lineHeight="1.7">{t(`chiakiPage.terms.cards.${index}.text`)}</Text>
              </Reveal>
            )
          })}
        </Grid>

        <Flex mt={7} flexDirection="column" gap={3} fontSize="15px">
          <Span>{t('chiakiPage.terms.credit')}</Span>
          <CreditRow />
        </Flex>
        <Flex mt={5} flexWrap="wrap" alignItems="center" columnGap={4} rowGap="10px" fontSize="15px">
          <Span>{t('chiakiPage.hashtag.terms')}</Span>
          <HashtagRow />
        </Flex>
        <FullTerms />
        <Flex mt={6} flexWrap="wrap" alignItems="center" columnGap={4} rowGap="10px" fontSize="15px">
          <Span>{t('chiakiPage.terms.contact')}</Span>
          <Link href={`mailto:${IMPROVE_EMAIL}`} fontFamily="mono" fontWeight="bold" textDecoration="underline" textUnderlineOffset="3px">{IMPROVE_EMAIL}</Link>
        </Flex>
      </Container>
    </Box>
  )
}

export default ChiakiTerms
