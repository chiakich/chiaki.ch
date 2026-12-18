import type { MouseEvent, ReactNode } from 'react'
import { Box, Flex, styled } from 'styled-system/jsx'
import MotionSection from 'components/portfolio/MotionSection'
import { umamiAttrs } from 'lib/analytics'

const Heading = styled.h2
const Text = styled.p
const Span = styled.span
const Link = styled.a

export const NIGHT = '#0e0716'
export const PLUM = '#1b1029'
export const LILAC = '#ece5f4'
export const INK = '#1d102b'
export const INK_SOFT = '#5d4c70'
export const VIOLET = '#c77dff'
// 淺底上的強調色；#c77dff 在淺紫底上對比只有 2.2
export const GRAPE = '#8a2b9e'
export const MIST = '#b7a9c8'
export const LINE_DARK = 'rgba(236,229,244,.22)'
export const LINE_INK = 'rgba(29,16,43,.24)'

export const JOST = "'Jost', 'xingothic-tc', 'Noto Sans TC', sans-serif"

export const Container = ({ children }: { children: ReactNode }) => (
  <Box position="relative" maxW="1240px" mx="auto" px={{ base: 5, md: 12 }}>{children}</Box>
)

interface SectionProps {
  id: string
  index: string
  title: string
  sub: string
  lead?: ReactNode
  light?: boolean
  background?: string
  children: ReactNode
}

// 大號 Jost 標題＋編號＋粗線，和角色頁同一套排版語言
export const Section = ({ id, index, title, sub, lead, light = false, background, children }: SectionProps) => (
  <Box
    as="section"
    id={id}
    scrollMarginTop="60px"
    position="relative"
    overflow="hidden"
    py={{ base: 20, md: '120px' }}
    style={{ background: background ?? (light ? LILAC : NIGHT), color: light ? INK : 'white' }}
  >
    <Container>
      <MotionSection>
        <Flex flexWrap="wrap" alignItems="flex-end" columnGap={6} rowGap={2} pb={5}>
          <Span pb={{ base: 1, md: 2 }} fontFamily="mono" fontSize="13px" letterSpacing=".2em" style={{ color: light ? GRAPE : VIOLET }}>{index}</Span>
          <Span aria-hidden fontWeight="medium" fontSize={{ base: '2.9rem', md: 'clamp(3.5rem, 8vw, 6.8rem)' }} lineHeight="0.86" letterSpacing="-.01em" style={{ fontFamily: JOST }}>{title}</Span>
          <Heading pb={{ base: 0, md: 1 }} fontWeight="bold" fontSize={{ base: 'md', md: '21px' }} letterSpacing={{ base: '.12em', _en: '.01em' }}>{sub}</Heading>
        </Flex>
        <Box aria-hidden height="2px" style={{ backgroundColor: light ? INK : LILAC }} />
        {lead && (
          <Text mt={{ base: 7, md: 9 }} maxW="46em" fontSize={{ base: 'md', md: 'lg' }} lineHeight="2" style={{ color: light ? INK : LILAC }}>{lead}</Text>
        )}
      </MotionSection>
      <Box mt={{ base: 10, md: 16 }}>{children}</Box>
    </Container>
  </Box>
)

export const Micro = ({ children, light = false }: { children: ReactNode; light?: boolean }) => (
  <Span display="block" fontFamily="mono" fontSize="11px" letterSpacing=".16em" lineHeight="1.6" style={{ color: light ? GRAPE : VIOLET }}>{children}</Span>
)

// 規格表的一列
export const SpecRow = ({ label, children, light = false }: { label: string; children: ReactNode; light?: boolean }) => (
  <Flex
    flexDirection={{ base: 'column', md: 'row' }}
    columnGap={6}
    rowGap={1}
    py={5}
    style={{ borderTop: `1px solid ${light ? LINE_INK : LINE_DARK}` }}
  >
    <Box as="dt" flexShrink={0} width={{ md: '170px' }} fontSize="sm" fontWeight="bold" lineHeight="1.9" style={{ color: light ? GRAPE : VIOLET }}>{label}</Box>
    <Box as="dd" minW="0" fontSize="15px" lineHeight="1.9">{children}</Box>
  </Flex>
)

interface PillProps {
  href: string
  label: string
  detail?: string
  solid?: boolean
  download?: boolean
  target: string
}

// 站內錨點（#id）就地捲過去；Section 已有 scroll-margin-top，不會被固定導覽列蓋住
const scrollToAnchor = (event: MouseEvent<HTMLAnchorElement>) => {
  const target = document.getElementById(event.currentTarget.hash.slice(1))
  if (!target) return
  event.preventDefault()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  window.history.replaceState(null, '', event.currentTarget.hash)
}

export const Pill = ({ href, label, detail, solid = false, download = false, target }: PillProps) => (
  <Link
    href={href}
    {...(href.startsWith('#') ? { onClick: scrollToAnchor } : download ? { download: true } : { target: '_blank', rel: 'noopener noreferrer' })}
    {...umamiAttrs('chiakey-click', { target })}
    display="inline-flex"
    alignItems="center"
    justifyContent="space-between"
    gap="28px"
    minH="60px"
    pl="28px"
    pr="10px"
    borderRadius="999px"
    textAlign={detail ? 'left' : 'center'}
    textDecoration="none"
    css={{ '&:hover .dot': { translate: '4px 0' } }}
    style={solid ? { backgroundColor: LILAC, color: INK } : { border: `1px solid ${LINE_DARK}`, color: LILAC }}
  >
    <Span>
      <Span display="block" fontWeight="bold" lineHeight="1.35">{label}</Span>
      {detail && <Span display="block" fontFamily="mono" fontSize="11px" opacity={0.75}>{detail}</Span>}
    </Span>
    <Span
      className="dot"
      aria-hidden
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      width="40px"
      height="40px"
      borderRadius="50%"
      transition="translate .3s cubic-bezier(.2,.7,.2,1)"
      style={solid ? { backgroundColor: GRAPE, color: 'white' } : { border: `1px solid ${LINE_DARK}` }}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d={download || href.startsWith('#') ? 'M12 4v13M6 12l6 6 6-6' : 'M5 12h14M13 6l6 6-6 6'} />
      </svg>
    </Span>
  </Link>
)
