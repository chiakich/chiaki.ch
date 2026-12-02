// BUILD-TIME ONLY: call from getStaticProps, since it reaches fs and the message catalogs.
import { getPost, type PostLang } from 'lib/blog'
import { getMessages } from 'i18n/messages'
import type { Locale } from 'i18n'
import type { PageMetaOverride } from 'components/PageMeta'

const SITE_NAME: Record<Locale, string> = { tw: '千秋稻荷社', ja: '千秋稲荷社', en: 'Chiaki Inari Shrine' }
const LANGUAGE_TAG: Record<PostLang, string> = { zh: 'zh-TW', en: 'en', ja: 'ja' }

export const postProps = async (slug: string, locale: Locale) => {
  const post = await getPost(slug, locale === 'tw' ? undefined : locale)
  const alternates: Partial<Record<Locale, string>> | undefined = post.translations.length
    ? Object.fromEntries([
        ['tw', `/blog/${slug}`],
        ...post.translations.map((l) => [l, `/${l}/blog/${slug}`]),
      ])
    : undefined
  const pageMeta: PageMetaOverride = {
    title: `${post.title} - ${SITE_NAME[locale]}`,
    description: post.excerpt || post.title,
    image: post.cover ?? `/og/blog-${post.slug}.jpeg`,
    inLanguage: LANGUAGE_TAG[post.lang],
    ...(alternates ? { alternates } : {}),
    breadcrumbName: post.title,
    article: {
      publishedTime: post.date,
      ...(post.tags.length ? { tags: post.tags } : {}),
    },
  }
  if (post.canonical) pageMeta.canonical = post.canonical
  return { post, pageMeta, messages: getMessages(locale, 'blog/[slug]') }
}
