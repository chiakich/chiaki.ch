import { useState } from 'react'
import { m } from 'framer-motion'
import { css } from 'styled-system/css'
import { Box, Flex, Grid, Stack, styled } from 'styled-system/jsx'
import MotionSection from 'components/portfolio/MotionSection'
import { Trans, useI18n } from 'i18n'
import {
  BENCHMARK_REPORT_URL,
  BENCHMARK_SENTENCES,
  BENCHMARK_URL,
  CHIAKEY,
  CHIAKEY_VERSION,
  ENTRIES,
  REWRITE_DELAY,
  SPEED,
  VERSIONS,
  fill,
  format,
  usesLocalModel,
  type Entry,
  type Platform,
} from './benchmark'
import { GRAPE, INK, INK_SOFT, LILAC, LINE_INK, Section } from './parts'

const Text = styled.p
const Span = styled.span
const Heading = styled.h3
const Link = styled.a
const Button = styled.button
const Table = styled.table

const GREY = '#8d8199'

const X = { max: 300, ticks: [0, 100, 200, 300] }
const Y = { min: 40, max: 100, ticks: [40, 50, 60, 70, 80, 90, 100] }
const left = (memory: number) => (memory / X.max) * 100
const bottom = (accuracy: number) => ((accuracy - Y.min) / (Y.max - Y.min)) * 100

// 名稱標在點的上方或下方，避開隔壁的點與標籤（手機上標籤會換成兩行）
const PLACE = {
  above: css({ bottom: '12px' }),
  below: css({ top: '12px' }),
  own: css({ top: '20px' }),
}
const LABEL_PLACE: Record<string, keyof typeof PLACE> = {
  chiakey: 'own',
  system: 'below',
  mcbopomofo: 'below',
  '0c': 'below',
}

const useName = () => {
  const { t } = useI18n()
  return (id: string) => (id === 'chiakey' ? 'ChiaKey' : t(`chiakeyPage.benchmark.names.${id}`))
}

const linkProps = { target: '_blank', rel: 'noopener noreferrer', textDecoration: 'underline', textUnderlineOffset: '3px' } as const

// 用本機 AI 模型的畫三角形，不只靠顏色分辨；三角形視覺上比圓小，放大一點
const Mark = ({ model = false, own = false, size = 12 }: { model?: boolean; own?: boolean; size?: number }) =>
  model ? (
    <svg aria-hidden width={size + 4} height={size + 4} viewBox="0 0 16 16" style={{ flexShrink: 0, display: 'block', overflow: 'visible' }}>
      <path d="M8 2.2 14.2 13.2H1.8Z" fill={LILAC} stroke={LILAC} strokeWidth="6" strokeLinejoin="round" />
      <path d="M8 2.2 14.2 13.2H1.8Z" fill={LILAC} stroke={GREY} strokeWidth="2.6" strokeLinejoin="round" />
    </svg>
  ) : (
    <Span
      aria-hidden
      display="block"
      flexShrink={0}
      borderRadius="50%"
      style={{ width: size, height: size, backgroundColor: own ? GRAPE : GREY, boxShadow: `0 0 0 2px ${LILAC}` }}
    />
  )

const Tooltip = ({ entry }: { entry: Entry }) => {
  const { t } = useI18n()
  const name = useName()
  const x = left(entry.memory)
  const rows: [string, string][] = [
    [t('chiakeyPage.benchmark.metrics.accuracy.name'), `${format(entry.accuracy)}%`],
    [t('chiakeyPage.benchmark.metrics.memory.name'), `${format(entry.memory)} MB`],
  ]
  return (
    <Box
      position="absolute"
      zIndex={5}
      width="190px"
      p={4}
      borderRadius="10px"
      pointerEvents="none"
      fontSize="xs"
      lineHeight="1.9"
      style={{
        left: `${x}%`,
        bottom: `${bottom(entry.accuracy)}%`,
        // 靠右的點往左開，靠左的往右開，永遠留在圖內
        transform: `translate(${x > 50 ? 'calc(-100% + 12px)' : '-12px'}, calc(100% + 18px))`,
        backgroundColor: INK,
        color: LILAC,
      }}
    >
      <Text fontWeight="bold" fontSize="sm" mb={1}>{name(entry.id)}</Text>
      {rows.map(([label, value]) => (
        <Flex key={label} justifyContent="space-between" gap={3}>
          <Span opacity={0.7}>{label}</Span>
          <Span fontWeight="bold">{value}</Span>
        </Flex>
      ))}
    </Box>
  )
}

const Scatter = () => {
  const { t } = useI18n()
  const name = useName()
  const [active, setActive] = useState<string | null>(null)
  const activeEntry = ENTRIES.find(({ id }) => id === active)

  return (
    <Box>
      <Flex flexWrap="wrap" justifyContent="space-between" alignItems="baseline" gap={3} mb={6} fontSize="sm">
        <Text fontWeight="bold">{t('chiakeyPage.benchmark.yAxis')}</Text>
        <Flex flexWrap="wrap" columnGap={5} rowGap={1} style={{ color: INK_SOFT }}>
          <Flex alignItems="center" gap={2}><Mark own />ChiaKey</Flex>
          <Flex alignItems="center" gap={2}><Mark model />{t('chiakeyPage.benchmark.withModel')}</Flex>
          <Flex alignItems="center" gap={2}><Mark />{t('chiakeyPage.benchmark.others')}</Flex>
        </Flex>
      </Flex>
      <Box pl="38px" pb="30px">
        <Box position="relative" height={{ base: '420px', md: '460px' }} style={{ borderBottom: `1px solid ${INK}` }}>
          {Y.ticks.map((tick) => (
            <Box key={tick} aria-hidden position="absolute" left="0" right="0" height="1px" style={{ bottom: `${bottom(tick)}%`, backgroundColor: tick === Y.min ? 'transparent' : LINE_INK }}>
              <Span position="absolute" left="-38px" top="-9px" fontSize="xs" lineHeight="18px" style={{ color: INK_SOFT }}>{tick}%</Span>
            </Box>
          ))}
          {X.ticks.map((tick) => (
            <Span key={tick} aria-hidden position="absolute" top="100%" pt={2} fontSize="xs" whiteSpace="nowrap" style={{ left: `${left(tick)}%`, transform: `translateX(${tick === X.max ? -100 : -50}%)`, color: INK_SOFT }}>{tick} MB</Span>
          ))}

          {ENTRIES.map((entry, index) => {
            const own = entry.id === 'chiakey'
            const edge = left(entry.memory) < 15
            const rightEdge = left(entry.memory) > 85
            return (
              <m.div
                key={entry.id}
                initial={{ opacity: 0, scale: 0.4 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: own ? 0.75 : 0.1 + index * 0.07, ease: [0.22, 1, 0.36, 1] }}
                style={{ position: 'absolute', left: `${left(entry.memory)}%`, bottom: `${bottom(entry.accuracy)}%`, width: 0, height: 0, zIndex: own ? 3 : 2 }}
              >
                <Button
                  type="button"
                  aria-label={`${name(entry.id)}: ${t('chiakeyPage.benchmark.metrics.accuracy.name')} ${format(entry.accuracy)}%, ${t('chiakeyPage.benchmark.metrics.memory.name')} ${format(entry.memory)} MB`}
                  onPointerEnter={() => setActive(entry.id)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(entry.id)}
                  onBlur={() => setActive(null)}
                  position="absolute"
                  left="-18px"
                  top="-18px"
                  width="36px"
                  height="36px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  borderRadius="50%"
                  cursor="default"
                  style={{ backgroundColor: own ? 'rgba(138,43,158,.18)' : active === entry.id ? 'rgba(29,16,43,.08)' : undefined }}
                >
                  <Mark own={own} model={usesLocalModel(entry.id)} size={own ? 18 : 14} />
                </Button>
                <Span
                  aria-hidden
                  className={PLACE[LABEL_PLACE[entry.id] ?? 'above']}
                  position="absolute"
                  whiteSpace="nowrap"
                  fontSize={{ base: 'xs', md: 'sm' }}
                  display="flex"
                  flexDirection={{ base: 'column', md: 'row' }}
                  alignItems={{ base: edge ? 'flex-start' : rightEdge ? 'flex-end' : 'center', md: 'baseline' }}
                  columnGap={2}
                  lineHeight="1.35"
                  style={{
                    ...(rightEdge ? { right: -18 } : { left: edge ? -10 : 0 }),
                    transform: edge || rightEdge ? undefined : 'translateX(-50%)',
                    fontWeight: own ? 700 : 400,
                    color: own ? INK : INK_SOFT,
                  }}
                >
                  {name(entry.id)}
                  {/* 記憶體與正確率直接標在名稱旁，不必 hover 也看得到 */}
                  <Span fontSize={{ base: '10px', md: 'xs' }} fontWeight="regular" fontVariantNumeric="tabular-nums" style={{ color: INK_SOFT }}>
                    {format(entry.memory)} MB · {format(entry.accuracy)}%
                  </Span>
                </Span>
              </m.div>
            )
          })}
          {activeEntry && <Tooltip entry={activeEntry} />}
        </Box>
      </Box>
      <Text textAlign="right" fontSize="sm" fontWeight="bold">{t('chiakeyPage.benchmark.xAxis')}</Text>
    </Box>
  )
}

type BarMetric = 'accuracy' | 'memory' | 'display' | 'rewrites'

// 每個指標單位不同，各自一張小圖，不共用軸。正確率高的在前，記憶體與首次出字低的在前；
// 出字後改寫沒有好壞，多的在前。同分維持原順序
const MetricBars = ({ metric, platform, rows }: { metric: BarMetric; platform?: Platform; rows: { id: string; value: number }[] }) => {
  const { t } = useI18n()
  const name = useName()
  const descending = metric === 'accuracy' || metric === 'rewrites'
  const sorted = [...rows].sort((a, b) => (descending ? b.value - a.value : a.value - b.value))
  const max = metric === 'accuracy' ? 100 : Math.max(...rows.map(({ value }) => value))

  return (
    <Box pt={4} style={{ borderTop: `2px solid ${INK}` }}>
      <Heading fontSize="md" fontWeight="bold">
        {t(`chiakeyPage.benchmark.metrics.${metric}.name`)}
        {platform && <Span ml={2} fontSize="xs" fontWeight="regular" style={{ color: INK_SOFT }}>{t(`chiakeyPage.benchmark.platforms.${platform}`)}</Span>}
      </Heading>
      {/* 說明在桌面版一律留兩行高，四張圖的長條才會對齊 */}
      <Text mb={5} minHeight={{ lg: '3.6em' }} fontSize="xs" lineHeight="1.8" style={{ color: INK_SOFT }}>
        {t(`chiakeyPage.benchmark.metrics.${metric}.${platform === 'windows' ? 'noteWindows' : 'note'}`)}
      </Text>
      <Grid as="dl" gridTemplateColumns="auto minmax(0, 1fr)" columnGap={3} rowGap={2} alignItems="center" fontSize="xs">
        {sorted.map(({ id, value }) => {
          const own = id === 'chiakey'
          const style = { color: own ? INK : INK_SOFT, fontWeight: own ? 700 : 400 }
          return [
            <Box as="dt" key={`${id}-name`} whiteSpace="nowrap" style={style}>{name(id)}</Box>,
            <Flex as="dd" key={`${id}-value`} alignItems="center" gap={2} pr="36px">
              <Box flexShrink={0} style={{ width: `${(value / max) * 100}%` }}>
                <m.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  style={{ height: 12, minWidth: 2, borderRadius: '0 4px 4px 0', transformOrigin: 'left', backgroundColor: own ? GRAPE : GREY }}
                />
              </Box>
              <Span style={style}>{format(value)}</Span>
            </Flex>,
          ]
        })}
      </Grid>
    </Box>
  )
}

type Chart = { key: string; metric: BarMetric; platform?: Platform; rows: { id: string; value: number }[] }

// 正確率與記憶體只有 Mac 的數字
const RESULT_CHARTS: Chart[] = [
  { key: 'accuracy', metric: 'accuracy', rows: ENTRIES.map(({ id, accuracy }) => ({ id, value: accuracy })) },
  { key: 'memory', metric: 'memory', rows: ENTRIES.map(({ id, memory }) => ({ id, value: memory })) },
]

// 出字與最終結果：首次出字與出字後改寫分開畫，不合成一個「延遲」；
// Mac 與 Windows 各兩張排在一起，Windows 的說明註明不能互相比較
const SPEED_CHARTS: Chart[] = (['mac', 'windows'] as const).flatMap((platform) => [
  { key: `display-${platform}`, metric: 'display' as const, platform, rows: SPEED[platform].map(({ id, display }) => ({ id, value: display })) },
  { key: `rewrites-${platform}`, metric: 'rewrites' as const, platform, rows: SPEED[platform].map(({ id, rewrites }) => ({ id, value: rewrites })) },
])

const Charts = ({ charts }: { charts: Chart[] }) => (
  <Grid columns={{ base: 1, sm: 2, lg: 4 }} columnGap={8} rowGap={12}>
    {charts.map(({ key, metric, platform, rows }, index) => (
      <MotionSection key={key} delay={index * 0.06}><MetricBars metric={metric} platform={platform} rows={rows} /></MotionSection>
    ))}
  </Grid>
)

const ChiaKeyBenchmark = () => {
  const { t } = useI18n()
  const name = useName()
  const values = { sentences: BENCHMARK_SENTENCES, version: CHIAKEY_VERSION, accuracy: format(CHIAKEY.accuracy), memory: format(CHIAKEY.memory) }
  const untested = t('chiakeyPage.benchmark.versions.untested')

  return (
    <Section id="benchmark" index="01" title="BENCHMARK" sub={t('chiakeyPage.benchmark.title')} lead={fill(t('chiakeyPage.benchmark.lead'), values)} light>
      <MotionSection><Scatter /></MotionSection>
      <Box mt={{ base: 14, md: 20 }}><Charts charts={RESULT_CHARTS} /></Box>
      <Box mt={{ base: 14, md: 20 }}>
        <Heading fontSize={{ base: 'lg', md: 'xl' }} fontWeight="bold">{t('chiakeyPage.benchmark.speed.title')}</Heading>
        <Text mt={3} mb={{ base: 8, md: 10 }} maxW="52em" fontSize="sm" lineHeight="2" style={{ color: INK_SOFT }}>{t('chiakeyPage.benchmark.speed.body')}</Text>
        <Charts charts={SPEED_CHARTS} />
      </Box>
      <Box mt={{ base: 14, md: 20 }} pt={4} maxW="52em" style={{ borderTop: `2px solid ${INK}` }}>
        <Heading mb={3} fontSize="md" fontWeight="bold">{t('chiakeyPage.benchmark.versions.title')}</Heading>
        <Box overflowX="auto">
          <Table width="100%" textAlign="left" fontSize="13px" lineHeight="1.6" css={{ '& th, & td': { py: '8px', pr: 3, verticalAlign: 'top', fontWeight: 'normal' } }}>
            <thead>
              <tr style={{ color: INK_SOFT }}>
                <th scope="col">{t('chiakeyPage.benchmark.versions.name')}</th>
                <th scope="col">{t('chiakeyPage.benchmark.versions.accuracy')}</th>
                <th scope="col">{t('chiakeyPage.benchmark.versions.mac')}</th>
                <th scope="col">{t('chiakeyPage.benchmark.versions.windows')}</th>
              </tr>
            </thead>
            <tbody>
              {VERSIONS.map(({ id, accuracy, mac, windows }) => (
                <tr key={id} style={{ borderTop: `1px solid ${LINE_INK}` }}>
                  <th scope="row" style={id === 'chiakey' ? { fontWeight: 700 } : undefined}>{name(id)}</th>
                  <td>{accuracy ? (id === 'chiakey' ? `${accuracy}${t('chiakeyPage.benchmark.versions.selfTested')}` : accuracy) : untested}</td>
                  <td>{mac ?? untested}</td>
                  <td>{windows ?? untested}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Box>
      </Box>
      <Stack gap={4} mt={{ base: 10, md: 14 }} maxW="62em" fontSize="13px" lineHeight="2" style={{ color: INK_SOFT }}>
        <Text>
          {fill(t('chiakeyPage.benchmark.method.accuracy'), values)}{' '}
          <Trans
            i18nKey="chiakeyPage.benchmark.source"
            components={{ link: <Link href={BENCHMARK_URL} {...linkProps} />, report: <Link href={BENCHMARK_REPORT_URL} {...linkProps} /> }}
          />
        </Text>
        <Text>{fill(t('chiakeyPage.benchmark.method.memory'), values)}</Text>
        <Text>{fill(t('chiakeyPage.benchmark.method.mac'), { bDelay: REWRITE_DELAY.bopomola, pkDelay: REWRITE_DELAY.projectKey })}</Text>
        <Text>{t('chiakeyPage.benchmark.method.windows')}</Text>
        <Text>{t('chiakeyPage.benchmark.method.reading')}</Text>
      </Stack>
    </Section>
  )
}

export default ChiaKeyBenchmark
