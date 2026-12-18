import Head from 'next/head'
import { MotionConfig } from 'framer-motion'
import { Box } from 'styled-system/jsx'
import { useI18n } from 'i18n'
import { useSectionViews } from 'lib/analytics'
import ChiaKeyBenchmark from './ChiaKeyBenchmark'
import ChiaKeyDownload from './ChiaKeyDownload'
import ChiaKeyEngine from './ChiaKeyEngine'
import ChiaKeyFaq from './ChiaKeyFaq'
import ChiaKeyFeatures from './ChiaKeyFeatures'
import ChiaKeyHero from './ChiaKeyHero'
import ChiaKeyLexicon from './ChiaKeyLexicon'
import ChiaKeyStory from './ChiaKeyStory'
import ChiaKeySupport from './ChiaKeySupport'
import { NIGHT } from './parts'

const TRACKED_SECTIONS = ['benchmark', 'engine', 'lexicon', 'features', 'history', 'download', 'support', 'faq']

const ChiaKeyPage = () => {
  const { locale } = useI18n()
  useSectionViews(TRACKED_SECTIONS)

  return (
    <MotionConfig reducedMotion="user">
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- Jost sets the Latin titles and numerals, Noto the CJK body text, on this page only */}
        <link href={`https://fonts.googleapis.com/css2?family=Jost:wght@500;600${locale === 'en' ? '' : `&family=Noto+Sans+${locale === 'ja' ? 'JP' : 'TC'}:wght@400;500;700`}&display=swap`} rel="stylesheet" />
      </Head>
      {/*
        整頁內文超過 justfont 動態子集的上限（每種字型約 1300 字，loader 還會重複計算），
        超過就整批被退回，連導覽列的信黑體都會掉。所以 data-jf-skip 讓 <main> 不被掃，
        內文改用 Noto；只有 h1–h3 與標 data-jf 的大字仍走信黑體（規則在 panda.config.ts）。
      */}
      <Box data-jf-skip data-chiakey-page color="white" minHeight="100vh" style={{ backgroundColor: NIGHT }}>
        <ChiaKeyHero />
        <ChiaKeyBenchmark />
        <ChiaKeyEngine />
        <ChiaKeyLexicon />
        <ChiaKeyFeatures />
        <ChiaKeyStory />
        <ChiaKeyDownload />
        <ChiaKeySupport />
        <ChiaKeyFaq />
      </Box>
    </MotionConfig>
  )
}

export default ChiaKeyPage
