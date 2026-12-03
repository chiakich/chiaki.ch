import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { Flex, styled } from 'styled-system/jsx'
import { localizedPath, type Locale, useI18n } from 'i18n'
import { track } from 'lib/analytics'
import { INK, ORANGE, SNOW } from './chiakiData'

const Span = styled.span
const Button = styled.button

export const CREDIT_SHORT: Record<Locale, string> = {
  tw: 'Vocal: 千亞紀 CHiAKi (DiffSinger)',
  ja: 'Vocal: 千亜紀 CHiAKi (DiffSinger)',
  en: 'Vocal: CHiAKi (DiffSinger)',
}

const CREDIT_FULL_HEAD: Record<Locale, string> = {
  tw: 'Vocal: 千亞紀 CHiAKi (DiffSinger)',
  ja: 'Vocal: 千亜紀 CHiAKi (DiffSinger)',
  en: 'Vocal: 千亞紀 CHiAKi (DiffSinger)',
}

// Styled to match HashtagChip so the two rows read as one kit on the dark panel
const CreditChip = ({ variant, lines, from, light = false }: { variant: 'short' | 'full'; lines: string[]; from: 'publish' | 'download'; light?: boolean }) => {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  // The download section is orange, so ink stands in for the orange accent there
  const color = light ? INK : SNOW
  const accent = light ? INK : ORANGE
  const rest = light ? 'rgba(22,28,38,.45)' : 'rgba(238,242,245,.4)'

  return (
    <Button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(lines.join('\n'))
        setCopied(true)
        window.clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(() => setCopied(false), 1600)
        track('credit-copy', { variant, from })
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
      style={{ color, border: `1.5px solid ${copied ? accent : rest}`, '--chip-accent': accent } as CSSProperties}
      _hover={{ borderColor: 'var(--chip-accent) !important' }}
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
  const items: { variant: 'short' | 'full'; labelKey: string; lines: string[] }[] = [
    { variant: 'short', labelKey: 'chiakiPage.terms.creditShort', lines: [CREDIT_SHORT[locale]] },
    { variant: 'full', labelKey: 'chiakiPage.terms.creditFull', lines: [CREDIT_FULL_HEAD[locale], pageUrl] },
  ]
  return (
    <Flex flexDirection="column" alignItems="flex-start" gap={3}>
      {items.map(({ variant, labelKey, lines }) => (
        <Flex key={variant} flexDirection={{ base: 'column', sm: 'row' }} alignItems={{ base: 'flex-start', sm: 'center' }} gap={{ base: 2, sm: 3 }} width={{ base: '100%', sm: 'auto' }}>
          <Span fontSize="13px" fontWeight="bold" whiteSpace="nowrap">{t(labelKey)}</Span>
          <CreditChip variant={variant} lines={lines} from="publish" />
        </Flex>
      ))}
    </Flex>
  )
}

// Shown under the download buttons, so the terms and the credit are seen before the file is
export const DownloadNotice = () => {
  const { t, locale } = useI18n()
  const [before, after] = t('chiakiPage.sing.agree').split('{terms}')
  return (
    <Flex flexDirection="column" alignItems="flex-start" gap={3} fontSize="14px" lineHeight="1.8">
      <Span>
        {before}
        <styled.a href="#terms" fontWeight="bold" textDecoration="underline" textUnderlineOffset="3px" _hover={{ opacity: 0.7 }}>{t('chiakiPage.sections.terms')}</styled.a>
        {after}
      </Span>
      <Flex flexDirection={{ base: 'column', sm: 'row' }} alignItems={{ base: 'stretch', sm: 'center' }} gap={{ base: 2, sm: 3 }} alignSelf={{ base: 'stretch', sm: 'flex-start' }}>
        <Span fontWeight="bold">{t('chiakiPage.sing.creditAsk')}</Span>
        <CreditChip variant="short" lines={[CREDIT_SHORT[locale]]} from="download" light />
      </Flex>
    </Flex>
  )
}
