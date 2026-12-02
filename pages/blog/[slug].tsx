import type { GetStaticPaths, GetStaticProps, NextPage } from 'next'
import { useRef } from 'react'
import NextLink from 'next/link'
import { Box, Flex, HStack, styled } from 'styled-system/jsx'
import { css } from 'styled-system/css'
import { LetterpressStyles } from 'kappan/react'
import { getPostSlugs, type Post, type PostLang, type TranslationLocale } from 'lib/blog'
import { postProps } from 'lib/blogPostProps'
import { localizedPath, useI18n } from 'i18n'
import { useTrackOnView } from 'lib/analytics'
import BlogWidgets from 'components/blog/widgets'
import { BLOG_OPTIONS, JA_TYPE_FAMILY, SHEET_CLASS, blogLetterpressCss } from 'components/blog/letterpress'

const Heading = styled.h1
const Span = styled.span

const prose = css({
  fontFamily: 'var(--type)',
  fontWeight: 'regular',
  fontSize: { base: '12pt', md: '13pt' },
  lineHeight: '1.9',
  letterSpacing: '.02em',
  color: 'var(--ink)',
  '& h2, & h3, & h4': {
    fontFamily: 'var(--type)',
    color: 'var(--ink)',
    lineHeight: '1.5',
    letterSpacing: '.06em',
    textWrap: 'balance',
  },
  '& h2': { fontSize: { base: '18pt', md: '22pt' }, fontWeight: 'bold', lineHeight: '1.55', mt: 14, mb: 5 },
  '& h3': { fontSize: { base: '14pt', md: '15.5pt' }, fontWeight: 'medium', mt: 10, mb: 3 },
  '& h4': { fontSize: '13pt', fontWeight: 'medium', mt: 8, mb: 3 },
  '& h2 + h3': { mt: 6 },
  '& p': { my: 6, textAlign: 'start', overflowWrap: 'break-word' },
  '& a': {
    color: 'var(--red)',
    borderBottom: '1px solid color-mix(in srgb, var(--red) 45%, transparent)',
    transition: 'border-color .2s',
    _hover: { borderBottomColor: 'var(--red)' },
  },
  // 信黑只掛到 W6，700 會落到 W8；內文粗體用 600 就夠對比，不會搶掉標題。
  '& strong': { fontWeight: 'medium' },
  // Panda preflight resets list-style; restore it explicitly or markers vanish.
  '& ul, & ol': { my: 6, pl: 7, listStylePosition: 'outside' },
  '& ul': { listStyleType: 'disc' },
  '& ol': { listStyleType: 'decimal' },
  '& li': { pl: 1, my: 2 },
  '& li > p': { my: 0 },
  '& li > p + p': { mt: 2 },
  '& li::marker': { color: 'var(--ink3)' },
  '& blockquote': {
    my: 7,
    pl: 5,
    borderLeft: '3px solid var(--red)',
    color: 'var(--ink3)',
  },
  '& hr': {
    my: 12,
    border: 'none',
    height: '1px',
    background: 'color-mix(in srgb, var(--ink) 22%, transparent)',
  },
  '& .embed': {
    my: 8,
    aspectRatio: '16 / 9',
    boxShadow: '0 1px 2px rgba(22, 19, 15, .24), 0 10px 22px rgba(22, 19, 15, .12)',
  },
  '& .embed iframe': { display: 'block', width: '100%', height: '100%', border: 0 },
  // video covers the ex-GIF clips rehypeBlogMedia swaps in
  '& img, & video': {
    display: 'block',
    maxWidth: '100%',
    height: 'auto',
    mx: 'auto',
    my: 8,
    boxShadow: '0 1px 2px rgba(22, 19, 15, .24), 0 10px 22px rgba(22, 19, 15, .12)',
  },
  '& em': { fontStyle: 'normal', color: 'var(--ink3)' },
  // figure caption: an emphasis-only paragraph right after an image
  '& p:has(> img:only-child, > video:only-child) + p:has(> em:only-child)': {
    mt: -6,
    fontSize: '.9em',
    textAlign: 'center',
    letterSpacing: '.04em',
  },
  '& code': {
    fontFamily: 'var(--latin)',
    fontSize: '.86em',
    backgroundColor: 'color-mix(in srgb, var(--ink) 7%, transparent)',
    px: '0.35em',
    py: '0.1em',
  },
  '& pre': {
    my: 7,
    p: 5,
    overflowX: 'auto',
    backgroundColor: 'color-mix(in srgb, var(--red) 4%, transparent)',
    border: '1px solid color-mix(in srgb, var(--red) 32%, transparent)',
    fontSize: { base: '0.78rem', md: '0.86rem' },
    lineHeight: '1.7',
    letterSpacing: 0,
  },
  '& pre code': { backgroundColor: 'transparent', p: 0, fontSize: 'inherit' },
  // Tables scroll on their own so a wide one never clips against the sheet.
  '& table': {
    display: 'block',
    my: 8,
    overflowX: 'auto',
    borderCollapse: 'collapse',
    fontSize: '.9em',
    lineHeight: '1.6',
    letterSpacing: 0,
    fontVariantNumeric: 'tabular-nums',
  },
  '& th, & td': {
    py: 2,
    px: 3,
    textAlign: 'start',
    verticalAlign: 'top',
    whiteSpace: 'nowrap',
    borderBottom: '1px solid color-mix(in srgb, var(--ink) 18%, transparent)',
  },
  '& th': { fontWeight: 'medium', borderBottomColor: 'var(--ink)' },
  '& tr:last-child td': { borderBottom: 'none' },
  // Widgets are figures, not prose — keep the reading rhythm around them but
  // stop the prose rules leaking into their own markup.
  '& [data-blog-widget]': { my: 12 },
  '& [data-blog-widget] p': { my: 0, textAlign: 'inherit' },
  '& [data-blog-widget] a': { border: 'none' },
  '& .hljs-comment, & .hljs-quote': { color: 'var(--ink3)' },
  '& .hljs-keyword, & .hljs-selector-tag, & .hljs-built_in, & .hljs-literal': { color: 'var(--red)' },
  '& .hljs-string, & .hljs-attr, & .hljs-number': { color: 'color-mix(in srgb, var(--red) 72%, var(--ink))' },
  '& .hljs-title, & .hljs-function, & .hljs-name, & .hljs-type, & .hljs-class': { fontWeight: 'medium' },
})

const formatDate = (iso: string) => iso.replace(/-/g, '.')

const LANG_LABEL: Record<PostLang, string> = { zh: 'ZH', en: 'EN', ja: 'JA' }

const LANG_ATTR: Record<PostLang, string> = { zh: 'zh-TW', en: 'en', ja: 'ja' }

// Shown on translated posts only; links back to the original.
const TRANSLATED_NOTE: Record<TranslationLocale, { note: string; original: string }> = {
  ja: { note: 'この記事は中国語の原文から AI で翻訳しました。', original: '原文を読む' },
  en: { note: 'This post was translated from the original Chinese with AI.', original: 'Read the original' },
}

const BlogPost: NextPage<{ post: Post }> = ({ post }) => {
  const proseRef = useRef<HTMLDivElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  useTrackOnView(endRef, 'blog-read-end', { slug: post.slug })
  const { locale } = useI18n()
  const blogPath = localizedPath('/blog', locale)
  const translatedNote = post.machineTranslated && locale !== 'tw' ? TRANSLATED_NOTE[locale] : null

  return (
    <Box className={SHEET_CLASS} data-jf-skip minHeight="100vh" overflowX="clip" position="relative">
      <LetterpressStyles {...BLOG_OPTIONS} {...(post.lang === 'ja' ? { typeFamily: JA_TYPE_FAMILY } : {})} />
      <style dangerouslySetInnerHTML={{ __html: blogLetterpressCss }} />

      <Box
        maxW="760px"
        mx="auto"
        px={{ base: '24px', md: '32px' }}
        pt="96px"
        pb="120px"
        position="relative"
        zIndex={1}
      >
        <NextLink href={blogPath} style={{ textDecoration: 'none' }}>
          <Span className="lbl" _hover={{ color: 'var(--red)' }}>◂ BLOG</Span>
        </NextLink>

        <Box mt={10} mb={12} textAlign="center">
          <HStack gap={4} justifyContent="center" flexWrap="wrap" mb={6}>
            <Span className="lbl" style={{ color: 'var(--red)' }}>{LANG_LABEL[post.lang]}</Span>
            <Span className="lbl">{formatDate(post.date)}</Span>
            <Span className="lbl">{post.readingTime} MIN READ</Span>
          </HStack>

          <Heading
            style={{
              fontFamily: 'var(--type)',
              fontSize: 'clamp(26px, 5.4vw, 42px)',
              fontWeight: 700,
              letterSpacing: '.1em',
              lineHeight: 1.45,
            }}
          >
            {post.title}
          </Heading>

          {post.tags.length > 0 && (
            <HStack gap={4} flexWrap="wrap" justifyContent="center" mt={6}>
              {post.tags.map((tag) => (
                <Span key={tag} className="lbl" style={{ color: 'var(--red)' }}>{tag}</Span>
              ))}
            </HStack>
          )}
          <Box mx="auto" mt={8} style={{ width: 46, borderTop: '1px solid var(--ink)' }} />
          {translatedNote && (
            <Box
              mt={8}
              style={{ fontFamily: 'var(--type)', fontSize: '10pt', letterSpacing: '.04em', color: 'var(--ink3)' }}
            >
              {translatedNote.note}
              <NextLink href={`/blog/${post.slug}`} style={{ color: 'var(--red)', marginLeft: '.5em' }}>
                {translatedNote.original} ▸
              </NextLink>
            </Box>
          )}
        </Box>

        <div ref={proseRef} lang={LANG_ATTR[post.lang]} className={prose} dangerouslySetInnerHTML={{ __html: post.html }} />
        <BlogWidgets containerRef={proseRef} />

        <Box ref={endRef} mt={16} pt={6} style={{ borderTop: '1px solid color-mix(in srgb, var(--ink) 25%, transparent)' }}>
          <Flex justify="space-between" alignItems="baseline" flexWrap="wrap" gap={3}>
            <NextLink href={blogPath} style={{ textDecoration: 'none' }}>
              <Span className="lbl" _hover={{ color: 'var(--red)' }}>◂ BACK TO BLOG</Span>
            </NextLink>
            {/* .lbl 走 --latin，沒有漢字。 */}
            <Span
              style={{ fontFamily: 'var(--type)', fontSize: '8pt', letterSpacing: '.3em', color: 'var(--red)' }}
            >
              千秋稻荷社印書館
            </Span>
          </Flex>
        </Box>
      </Box>
    </Box>
  )
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: getPostSlugs().map((slug) => ({ params: { slug } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps = async ({ params }) => ({
  props: await postProps(params?.slug as string, 'tw'),
})

export default BlogPost
