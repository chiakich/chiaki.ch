import type { GetStaticPaths, GetStaticProps } from 'next'
import { TRANSLATION_LOCALES, getTranslatedSlugs, type TranslationLocale } from 'lib/blog'
import { postProps } from 'lib/blogPostProps'
import BlogPost from 'pages/blog/[slug]'

// Only posts with a translation get a /ja or /en page, so this stays out of LOCALIZED_ROUTES.
export const getStaticPaths: GetStaticPaths = async () => ({
  paths: TRANSLATION_LOCALES.flatMap((locale) =>
    getTranslatedSlugs(locale).map((slug) => ({ params: { locale, slug } }))
  ),
  fallback: false,
})

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const locale = params?.locale as TranslationLocale
  return { props: { locale, ...(await postProps(params?.slug as string, locale)) } }
}

export default BlogPost
