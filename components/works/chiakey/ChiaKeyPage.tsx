import Head from 'next/head'
import { MotionConfig } from 'framer-motion'
import { Box } from 'styled-system/jsx'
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
  useSectionViews(TRACKED_SECTIONS)

  return (
    <MotionConfig reducedMotion="user">
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- Jost sets the Latin titles and numerals on this page only */}
        <link href="https://fonts.googleapis.com/css2?family=Jost:wght@500;600&display=swap" rel="stylesheet" />
      </Head>
      <Box color="white" minHeight="100vh" style={{ backgroundColor: NIGHT }}>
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
