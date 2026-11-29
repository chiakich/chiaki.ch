import { useState } from 'react'
import { Flex, styled } from 'styled-system/jsx'
import { localizedPath, useI18n } from 'i18n'
import { track } from 'lib/analytics'
import { INK, ORANGE, SNOW } from './chiakiData'

export const WORKS_TAG = 'ChiakiDiffSinger'
export const ART_TAG = 'ChiakiDiffSingerArt'

const Button = styled.button
const Span = styled.span

export const shareUrl = (text: string, locale: Parameters<typeof localizedPath>[1]) => {
  const params = new URLSearchParams({
    text,
    url: `https://chiaki.ch${localizedPath('/character/chiaki', locale)}`,
    hashtags: [WORKS_TAG, 'DiffSinger', 'OpenUtau'].join(','),
  })
  return `https://x.com/intent/post?${params}`
}

export const HashtagChip = ({ tag, dark = false }: { tag: string; dark?: boolean }) => {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const color = dark ? SNOW : INK
  return (
    <Button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(`#${tag}`)
        setCopied(true)
        setTimeout(() => setCopied(false), 1600)
        track('hashtag-copy', { tag })
      }}
      display="inline-flex"
      alignItems="center"
      gap="10px"
      minH="44px"
      px="14px"
      fontFamily="mono"
      fontSize="15px"
      whiteSpace="nowrap"
      cursor="pointer"
      transition="border-color .2s ease"
      title={t('chiakiPage.hashtag.copy')}
      style={{ color, border: `1.5px solid ${copied ? ORANGE : dark ? 'rgba(238,242,245,.4)' : 'rgba(22,28,38,.4)'}` }}
      _hover={{ borderColor: `${ORANGE} !important` }}
    >
      <Span><Span style={{ color: ORANGE }}>#</Span>{tag}</Span>
      <Span fontSize="12px" opacity={.7} aria-live="polite">{copied ? t('chiakiPage.hashtag.copied') : t('chiakiPage.hashtag.copyShort')}</Span>
    </Button>
  )
}

export const HashtagRow = ({ dark = false }: { dark?: boolean }) => {
  const { t } = useI18n()
  return (
    <Flex flexWrap="wrap" alignItems="center" columnGap={6} rowGap={3}>
      {([[WORKS_TAG, 'works'], [ART_TAG, 'art']] as const).map(([tag, label]) => (
        <Flex key={tag} flexDirection={{ base: 'column', sm: 'row' }} alignItems={{ base: 'flex-start', sm: 'center' }} gap={{ base: 2, sm: 3 }}>
          <Span fontSize="13px" fontWeight="bold" whiteSpace="nowrap">{t(`chiakiPage.hashtag.${label}`)}</Span>
          <HashtagChip tag={tag} dark={dark} />
        </Flex>
      ))}
    </Flex>
  )
}
