import { useState } from 'react'
import { m } from 'framer-motion'
import { css } from 'styled-system/css'
import { Box, Flex, Grid, Stack, styled } from 'styled-system/jsx'
import MotionSection from 'components/portfolio/MotionSection'
import { Trans, useI18n } from 'i18n'
import { BENCHMARK_SENTENCES, BENCHMARK_URL, CHIAKEY, ENTRIES, fill, format, type Entry, type Metric } from './benchmark'
import { GRAPE, INK, INK_SOFT, LILAC, LINE_INK, Section } from './parts'

const Text = styled.p
const Span = styled.span
const Heading = styled.h3
const Link = styled.a
const Button = styled.button
const Table = styled.table

const GREY = '#8d8199'

const X = { max: 150, ticks: [0, 50, 100, 150] }
const Y = { min: 60, max: 100, ticks: [60, 70, 80, 90, 100] }
const left = (memory: number) => (memory / X.max) * 100
const bottom = (accuracy: number) => ((accuracy - Y.min) / (Y.max - Y.min)) * 100

// 名稱標在點的上方或下方，避開隔壁的點與標籤。手機上標籤換成兩行，
// 小麥注音標在下方會壓到底線，所以小麥和唯音在手機上對調。
const PLACE = {
  above: css({ bottom: '12px' }),
  below: css({ top: '12px' }),
  own: css({ top: '20px' }),
  belowOnPhone: css({ top: { base: '12px', md: 'auto' }, bottom: { base: 'auto', md: '12px' } }),
  aboveOnPhone: css({ top: { base: 'auto', md: '12px' }, bottom: { base: '12px', md: 'auto' } }),
}
const LABEL_PLACE: Record<string, keyof typeof PLACE> = {
  chiakey: 'own',
  system: 'below',
  bopomola: 'below',
  mcbopomofo: 'aboveOnPhone',
  vchewing: 'belowOnPhone',
}

const UNIT: Record<Metric, string> = { accuracy: '%', memory: ' MB', latency: ' ms', cpu: ' ms' }
const METRICS: Metric[] = ['accuracy', 'memory', 'latency', 'cpu']

const useName = () => {
  const { t } = useI18n()
  return (id: string) => (id === 'chiakey' ? 'ChiaKey' : t(`chiakeyPage.benchmark.names.${id}`))
}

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
    style={{
      width: size,
      height: size,
      backgroundColor: own ? GRAPE : GREY,
      boxShadow: `0 0 0 2px ${LILAC}`,
    }}
  />
  )

const Tooltip = ({ entry }: { entry: Entry }) => {
  const { t } = useI18n()
  const name = useName()
  const x = left(entry.memory)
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
      {METRICS.map((metric) => (
        <Flex key={metric} justifyContent="space-between" gap={3}>
          <Span opacity={0.7}>{t(`chiakeyPage.benchmark.metrics.${metric}.name`)}</Span>
          <Span fontWeight="bold">{format(entry, metric)}{UNIT[metric]}</Span>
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
                  aria-label={`${name(entry.id)}: ${METRICS.map((metric) => `${t(`chiakeyPage.benchmark.metrics.${metric}.name`)} ${format(entry, metric)}${UNIT[metric]}`).join(', ')}`}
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
                  <Mark own={own} model={entry.localModel} size={own ? 18 : 14} />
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
                    ...(rightEdge ? { right: -18 } : { left: edge ? -18 : 0 }),
                    transform: edge || rightEdge ? undefined : 'translateX(-50%)',
                    fontWeight: own ? 700 : 400,
                    color: own ? INK : INK_SOFT,
                  }}
                >
                  {name(entry.id)}
                  {/* 記憶體與正確率直接標在名稱旁，不必 hover 也看得到 */}
                  <Span fontSize={{ base: '10px', md: 'xs' }} fontWeight="regular" fontVariantNumeric="tabular-nums" style={{ color: INK_SOFT }}>
                    {format(entry, 'memory')}{UNIT.memory} · {format(entry, 'accuracy')}{UNIT.accuracy}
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

// 四個指標單位不同，各自一張小圖，不共用軸
const MetricBars = ({ metric }: { metric: Metric }) => {
  const { t } = useI18n()
  const name = useName()
  // 每張圖各自從最好的排起：正確率越高越好，其他越低越好；同分時維持 ENTRIES 的順序
  const sorted = [...ENTRIES].sort((a, b) => (metric === 'accuracy' ? b.accuracy - a.accuracy : a[metric] - b[metric]))
  const max = metric === 'accuracy' ? 100 : Math.max(...ENTRIES.map((entry) => entry[metric]))

  return (
    <Box pt={4} style={{ borderTop: `2px solid ${INK}` }}>
      <Heading fontSize="md" fontWeight="bold">{t(`chiakeyPage.benchmark.metrics.${metric}.name`)}</Heading>
      <Text mb={5} fontSize="xs" lineHeight="1.8" style={{ color: INK_SOFT }}>{t(`chiakeyPage.benchmark.metrics.${metric}.note`)}</Text>
      <Grid as="dl" gridTemplateColumns="auto minmax(0, 1fr)" columnGap={3} rowGap={2} alignItems="center" fontSize="xs">
        {sorted.map((entry) => {
          const own = entry.id === 'chiakey'
          const style = { color: own ? INK : INK_SOFT, fontWeight: own ? 700 : 400 }
          return [
            <Box as="dt" key={`${entry.id}-name`} whiteSpace="nowrap" style={style}>{name(entry.id)}</Box>,
            <Flex as="dd" key={`${entry.id}-value`} alignItems="center" gap={2} pr="36px">
              <Box flexShrink={0} style={{ width: `${(entry[metric] / max) * 100}%` }}>
                <m.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  style={{ height: 12, minWidth: 2, borderRadius: '0 4px 4px 0', transformOrigin: 'left', backgroundColor: own ? GRAPE : GREY }}
                />
              </Box>
              <Span style={style}>{format(entry, metric)}</Span>
            </Flex>,
          ]
        })}
      </Grid>
    </Box>
  )
}

const ChiaKeyBenchmark = () => {
  const { t } = useI18n()
  const name = useName()
  const system = ENTRIES.find(({ id }) => id === 'system')!
  const lead = fill(t('chiakeyPage.benchmark.lead'), {
    accuracy: format(CHIAKEY, 'accuracy'),
    memory: CHIAKEY.memory,
    systemAccuracy: format(system, 'accuracy'),
    systemMemory: system.memory,
  })

  return (
    <Section id="benchmark" index="01" title="BENCHMARK" sub={t('chiakeyPage.benchmark.title')} lead={lead} light>
      <MotionSection><Scatter /></MotionSection>
      <Grid columns={{ base: 1, sm: 2, lg: 4 }} columnGap={8} rowGap={12} mt={{ base: 14, md: 20 }}>
        {METRICS.map((metric, index) => (
          <MotionSection key={metric} delay={index * 0.06}><MetricBars metric={metric} /></MotionSection>
        ))}
      </Grid>
      <Box mt={{ base: 14, md: 20 }} pt={4} maxW="46em" style={{ borderTop: `2px solid ${INK}` }}>
        <Heading mb={3} fontSize="md" fontWeight="bold">{t('chiakeyPage.benchmark.versions.title')}</Heading>
        <Table width="100%" textAlign="left" fontSize="13px" lineHeight="1.6" css={{ '& th, & td': { py: '8px', pr: 3, verticalAlign: 'top', fontWeight: 'normal' } }}>
          <thead>
            <tr style={{ color: INK_SOFT }}>
              <th scope="col">{t('chiakeyPage.benchmark.versions.name')}</th>
              <th scope="col">{t('chiakeyPage.benchmark.versions.accuracy')}</th>
              <th scope="col">{t('chiakeyPage.benchmark.versions.speed')}</th>
            </tr>
          </thead>
          <tbody>
            {ENTRIES.map(({ id, version }) => (
              <tr key={id} style={{ borderTop: `1px solid ${LINE_INK}` }}>
                <th scope="row" style={id === 'chiakey' ? { fontWeight: 700 } : undefined}>{name(id)}</th>
                <td>{version.accuracy}</td>
                <td>{version.speed}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Box>
      <Stack gap={4} mt={{ base: 10, md: 14 }} maxW="62em" fontSize="13px" lineHeight="2" style={{ color: INK_SOFT }}>
        <Text>
          {fill(t('chiakeyPage.benchmark.method.accuracy'), { sentences: BENCHMARK_SENTENCES })}{' '}
          <Trans i18nKey="chiakeyPage.benchmark.source" components={{ link: <Link href={BENCHMARK_URL} target="_blank" rel="noopener noreferrer" textDecoration="underline" textUnderlineOffset="3px" /> }} />
        </Text>
        <Text>{t('chiakeyPage.benchmark.method.speed')}</Text>
        <Text>{t('chiakeyPage.benchmark.method.reading')}</Text>
      </Stack>
    </Section>
  )
}

export default ChiaKeyBenchmark
