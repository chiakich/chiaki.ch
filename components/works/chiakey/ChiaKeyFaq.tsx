import { type ReactElement, type ReactNode, useState } from 'react'
import Head from 'next/head'
import { Box, Stack, styled } from 'styled-system/jsx'
import MotionSection from 'components/portfolio/MotionSection'
import { Trans, useI18n } from 'i18n'
import { CHIAKEY, ENTRIES, SPEED, fill, format } from './benchmark'
import { LINE_DARK, Section } from './parts'

const Button = styled.button
const Heading = styled.h3
const Text = styled.p
const Span = styled.span
const Link = styled.a

// Controlled accordion instead of <details>: the grid-rows 0fr→1fr trick
// animates height both ways while keeping the answer in the DOM for SEO.
const FaqItem = ({ q, a }: { q: string; a: ReactNode }) => {
  const [open, setOpen] = useState(false)

  return (
    <Box style={{ borderBottom: `1px solid ${LINE_DARK}` }}>
      <Button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        width="100%"
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        gap={4}
        cursor="pointer"
        textAlign="left"
        py={6}
      >
        <Heading fontSize="md" letterSpacing="-.01em">
          {q}
        </Heading>
        <Span
          color="#c77dff"
          fontFamily="mono"
          fontSize="xl"
          lineHeight="1"
          flexShrink={0}
          transition="transform .25s"
          style={{ transform: open ? 'rotate(45deg)' : 'none' }}
          aria-hidden
        >
          +
        </Span>
      </Button>
      <Box
        display="grid"
        transition="grid-template-rows .3s ease"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <Box overflow="hidden" minHeight={0}>
          {/* 用實色而不是整段降透明度，深底上的小字才不會糊 */}
          <Text
            maxW="60em"
            pb={7}
            fontSize={{ base: '15px', md: '16px' }}
            lineHeight="1.95"
            style={{ color: '#d6cbe4' }}
          >
            {a}
          </Text>
        </Box>
      </Box>
    </Box>
  )
}

const QUESTIONS = [
  'privacy', 'yahoo', 'oldYahoo', 'upgrade', 'import', 'traditional', 'layouts', 'shift', 'system', 'platforms',
  'windowsWarning', 'games', 'update', 'transfer', 'free', 'cin', 'accuracy', 'support', 'report',
]

// 正確率那題的數字直接取自 benchmark.ts，重測時不必改文案
const pick = (id: string) => ({ ...ENTRIES.find((entry) => entry.id === id)!, ...SPEED.mac.find((entry) => entry.id === id)! })
const projectKey = pick('projectKey')
const bopomola = pick('bopomola')
const VALUES: Record<string, Record<string, string>> = {
  accuracy: {
    accuracy: format(CHIAKEY.accuracy),
    memory: format(CHIAKEY.memory),
    latency: format(CHIAKEY.latency),
    pkAccuracy: format(projectKey.accuracy),
    pkMemory: format(projectKey.memory),
    pkLatency: format(projectKey.latency),
    bAccuracy: format(bopomola.accuracy),
    bMemory: format(bopomola.memory),
    bLatency: format(bopomola.latency),
  },
}

const ChiaKeyFaq = () => {
  const { t } = useI18n()
  const linkProps = {
    target: '_blank',
    rel: 'noopener noreferrer',
    color: '#d49bff',
    textDecoration: 'underline',
    textUnderlineOffset: '3px',
    _hover: { color: '#f1d8ff' },
  }
  const links: Record<string, Record<string, ReactElement>> = {
    support: {
      koFi: <Link href="https://ko-fi.com/A0A21UAIV9" {...linkProps} />,
      ecpay: <Link href="https://p.ecpay.com.tw/2A3B186" {...linkProps} />,
    },
    report: {
      report: <Link href="https://github.com/chiakich/ChiaKey-Lexicon-V2/issues/new" {...linkProps} />,
    },
  }
  const items = QUESTIONS.map((id) => ({
    q: t(`chiakeyPage.faq.items.${id}.q`),
    answerKey: `chiakeyPage.faq.items.${id}.a`,
    a: VALUES[id] ? fill(t(`chiakeyPage.faq.items.${id}.a`), VALUES[id]) : <Trans i18nKey={`chiakeyPage.faq.items.${id}.a`} components={links[id]} />,
    values: VALUES[id],
  }))

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, answerKey, values }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: (values ? fill(t(answerKey), values) : t(answerKey)).replace(/<\/?[a-zA-Z][\w-]*>/g, ''),
      },
    })),
  }

  return (
    <Section id="faq" index="08" title="FAQ" sub={t('chiakeyPage.faq.title')}>
      <Head>
        <script
          key="chiakey-faq-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </Head>
      <MotionSection>
        <Stack gap={0}>
          {items.map(({ q, a }) => (
            <FaqItem key={q} q={q} a={a} />
          ))}
        </Stack>
      </MotionSection>
    </Section>
  )
}

export default ChiaKeyFaq
