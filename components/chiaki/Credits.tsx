import { useEffect, useRef, useState } from 'react'
import { Flex, styled } from 'styled-system/jsx'
import { localizedPath, type Locale, useI18n } from 'i18n'
import { track } from 'lib/analytics'
import { INK, ORANGE, SNOW } from './chiakiData'

const Span = styled.span
const Button = styled.button
const Code = styled.code

type CreditVariant = 'short' | 'full' | 'platform'

const useCopy = (variant: CreditVariant, from: 'publish' | 'download') => {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text)
    setCopied(true)
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setCopied(false), 1600)
    track('credit-copy', { variant, from })
  }
  return [copied, copy] as const
}

export const CREDIT_SHORT: Record<Locale, string> = {
  tw: 'Vocal: 千亞紀 CHiAKi (DiffSinger)',
  ja: 'Vocal: 千亜紀 CHiAKi (DiffSinger)',
  en: 'Vocal: CHiAKi (DiffSinger)',
}

// One spelling for every locale: streaming services match artist pages by exact name
export const CREDIT_PLATFORM = '千亞紀 CHiAKi'

const CREDIT_FULL_HEAD: Record<Locale, string> = {
  tw: 'Vocal: 千亞紀 CHiAKi (DiffSinger)',
  ja: 'Vocal: 千亜紀 CHiAKi (DiffSinger)',
  en: 'Vocal: 千亞紀 CHiAKi (DiffSinger)',
}

// Styled to match HashtagChip so the two rows read as one kit on the dark panel
const CreditChip = ({ variant, lines }: { variant: CreditVariant; lines: string[] }) => {
  const { t } = useI18n()
  const [copied, copy] = useCopy(variant, 'publish')

  return (
    <Button
      type="button"
      onClick={() => copy(lines.join('\n'))}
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
      style={{ color: SNOW, border: `1.5px solid ${copied ? ORANGE : 'rgba(238,242,245,.4)'}` }}
      _hover={{ borderColor: `${ORANGE} !important` }}
    >
      <Span display="flex" flexDirection="column" minW="0" overflowWrap="anywhere">
        <Span>{lines[0]}</Span>
        {lines[1] && <Span fontSize={{ base: '12px', sm: '13px' }} opacity={0.78}>{lines[1]}</Span>}
      </Span>
      <Span flexShrink={0} fontSize="12px" opacity={0.7} aria-live="polite">
        {copied ? t('chiakiPage.hashtag.copied') : t('chiakiPage.hashtag.copyShort')}
      </Span>
    </Button>
  )
}

export const CreditRow = () => {
  const { t, locale } = useI18n()
  const pageUrl = `https://chiaki.ch${localizedPath('/character/chiaki', locale)}`
  const items: { variant: CreditVariant; labelKey: string; lines: string[] }[] = [
    { variant: 'short', labelKey: 'chiakiPage.terms.creditShort', lines: [CREDIT_SHORT[locale]] },
    { variant: 'full', labelKey: 'chiakiPage.terms.creditFull', lines: [CREDIT_FULL_HEAD[locale], pageUrl] },
    { variant: 'platform', labelKey: 'chiakiPage.terms.creditPlatform', lines: [CREDIT_PLATFORM] },
  ]
  return (
    <Flex flexDirection="column" alignItems="flex-start" gap={3}>
      {items.map(({ variant, labelKey, lines }) => (
        <Flex key={variant} flexDirection={{ base: 'column', sm: 'row' }} alignItems={{ base: 'flex-start', sm: 'center' }} gap={{ base: 2, sm: 3 }} width={{ base: '100%', sm: 'auto' }}>
          <Span fontSize="13px" fontWeight="bold" whiteSpace="nowrap">{t(labelKey)}</Span>
          <CreditChip variant={variant} lines={lines} />
        </Flex>
      ))}
    </Flex>
  )
}

// Compact form for under the download buttons: the text reads as code, only the copy control is a button
export const DownloadCredit = () => {
  const { t, locale } = useI18n()
  const [copied, copy] = useCopy('short', 'download')
  const credit = CREDIT_SHORT[locale]
  return (
    <Flex flexWrap="wrap" alignItems="center" columnGap={3} rowGap={2} fontSize="14px" lineHeight="1.8">
      <Span fontWeight="bold">{t('chiakiPage.sing.creditAsk')}</Span>
      <Flex alignItems="center" gap={2} minW="0">
        <Code px="8px" py="2px" fontFamily="mono" fontSize="13px" overflowWrap="anywhere" style={{ backgroundColor: 'rgba(22,28,38,.12)' }}>{credit}</Code>
        <Button
          type="button"
          onClick={() => copy(credit)}
          flexShrink={0}
          minW="64px"
          minH="32px"
          px="10px"
          fontSize="12px"
          fontWeight="bold"
          cursor="pointer"
          transition="opacity .2s ease"
          _hover={{ opacity: 0.8 }}
          title={t('chiakiPage.terms.creditCopy')}
          aria-live="polite"
          style={{ backgroundColor: INK, color: SNOW }}
        >
          {copied ? t('chiakiPage.hashtag.copied') : t('chiakiPage.hashtag.copyShort')}
        </Button>
      </Flex>
    </Flex>
  )
}
