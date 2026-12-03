import type { AppProps } from 'next/app'
import Head from 'next/head'
import Script from 'next/script'
import { useRouter } from 'next/router'
import { LazyMotion } from 'framer-motion'
import { useEffect } from 'react'
import PageMeta from 'components/PageMeta'
import TopBar from 'components/TopBar'
import LanguageSuggest from 'components/nav/LanguageSuggest'
import { LocaleProvider, type Locale, locales } from 'i18n'
import { flushPendingEvents, UMAMI_BEFORE_SEND, UMAMI_DOMAINS, UMAMI_SCRIPT_URL, UMAMI_WEBSITE_ID } from 'lib/analytics'
import '../styled-system/styles.css'

declare global {
  interface Window {
    _jf?: {
      flush?: () => void
    }
  }
}

// Kicked off at module scope rather than when LazyMotion first asks for it, so
// the chunk downloads alongside hydration instead of adding a round trip after
// it. That matters because heroes render from `initial={{ opacity: 0 }}`: waiting
// for features would leave them invisible for an extra RTT.
const motionFeatures = import('lib/motionFeatures').then((mod) => mod.default)
const loadMotionFeatures = () => motionFeatures

function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter()
  const pathnameLocale = router.pathname.split('/')[1]
  const locale = (pageProps.locale ??
    (locales.includes(pathnameLocale as Locale) ? pathnameLocale : 'tw')) as Locale

  useEffect(() => {
    let frameId: number | undefined

    const refreshJustfont = () => {
      // Wait for the destination page to commit its content before justfont scans it.
      frameId = window.requestAnimationFrame(() => {
        window._jf?.flush?.()
      })
    }

    router.events.on('routeChangeComplete', refreshJustfont)

    return () => {
      router.events.off('routeChangeComplete', refreshJustfont)

      if (frameId !== undefined) {
        window.cancelAnimationFrame(frameId)
      }
    }
  }, [router.events])

  return (
    <>
      <Head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
        />
      </Head>
      {UMAMI_WEBSITE_ID && (
        <Script
          src={UMAMI_SCRIPT_URL}
          data-website-id={UMAMI_WEBSITE_ID}
          data-domains={UMAMI_DOMAINS}
          // In-page anchors like #download would otherwise count as extra pageviews
          data-exclude-hash="true"
          data-before-send={UMAMI_BEFORE_SEND}
          strategy="afterInteractive"
          onLoad={flushPendingEvents}
        />
      )}
      <LocaleProvider locale={locale} messages={pageProps.messages} alternates={pageProps.pageMeta?.alternates}>
        {/*
          Components use `m` rather than `motion`, so the feature set is supplied
          once here instead of every call site dragging in the full motion
          bundle. `strict` makes a stray `motion.*` throw during prerender
          rather than silently shipping both. No layout/drag props are in use,
          so domAnimation (animation + exit + inView + tap/hover/focus) covers
          everything — reach for domMax if that changes.
        */}
        <LazyMotion features={loadMotionFeatures} strict>
          <TopBar />
          <main>
            <Component {...pageProps} />
          </main>
          <PageMeta override={pageProps.pageMeta} />
          <LanguageSuggest />
        </LazyMotion>
      </LocaleProvider>
    </>
  )
}

export default MyApp
