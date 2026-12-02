import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeSlug from 'rehype-slug'
import rehypeHighlight from 'rehype-highlight'
import rehypeStringify from 'rehype-stringify'
import { rehypeBlogMedia } from './rehypeBlogMedia'
import { rehypeBlogWidget } from './rehypeBlogWidget'

export type PostLang = 'zh' | 'en' | 'ja'
// Locales a post can be translated into; the original lives in content/blog/<slug>.md.
export const TRANSLATION_LOCALES = ['ja', 'en'] as const
export type TranslationLocale = (typeof TRANSLATION_LOCALES)[number]

export interface PostMeta {
  slug: string
  title: string
  date: string
  lang: PostLang
  excerpt: string
  tags: string[]
  cover: string | null
  readingTime: number
  canonical: string | null
  machineTranslated: boolean
  translations: TranslationLocale[]
}

export interface Post extends PostMeta {
  html: string
}

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog')

// YAML auto-parses `date: 2026-04-05` into a Date; normalize back to yyyy-mm-dd.
const toISODate = (v: unknown): string => {
  if (!v) return ''
  const d = v instanceof Date ? v : new Date(String(v))
  return isNaN(d.getTime()) ? String(v) : d.toISOString().slice(0, 10)
}

const listSlugs = (dir: string): string[] =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((f) => f.endsWith('.md'))
        .map((f) => f.replace(/\.md$/, ''))
    : []

const postFile = (slug: string, locale?: TranslationLocale) =>
  locale ? path.join(BLOG_DIR, locale, `${slug}.md`) : path.join(BLOG_DIR, `${slug}.md`)

export const getPostSlugs = (): string[] => listSlugs(BLOG_DIR)

// Drafted translations stay unbuilt, unlike drafted originals, so they never leak into hreflang.
export const getTranslatedSlugs = (locale: TranslationLocale): string[] =>
  listSlugs(path.join(BLOG_DIR, locale)).filter(
    (slug) => !matter(fs.readFileSync(postFile(slug, locale), 'utf-8')).data.draft
  )

const readMeta = (slug: string, locale?: TranslationLocale): { meta: PostMeta; content: string } => {
  const raw = fs.readFileSync(postFile(slug, locale), 'utf-8')
  const { data, content } = matter(raw)
  const meta: PostMeta = {
    slug,
    title: data.title ?? slug,
    date: toISODate(data.date),
    lang: data.lang === 'en' || data.lang === 'ja' ? data.lang : 'zh',
    excerpt: data.excerpt ?? '',
    tags: Array.isArray(data.tags) ? data.tags : [],
    cover: data.cover ?? null,
    readingTime: data.readingTime ?? 1,
    canonical: data.canonical ?? null,
    machineTranslated: !!data.machineTranslated,
    translations: TRANSLATION_LOCALES.filter((l) => getTranslatedSlugs(l).includes(slug)),
  }
  return { meta, content }
}

export const getAllPostMeta = (): PostMeta[] =>
  getPostSlugs()
    .map((slug) => readMeta(slug).meta)
    .sort((a, b) => (a.date < b.date ? 1 : -1))

const renderMarkdown = async (content: string): Promise<string> => {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    // Before rehypeHighlight, or `detect: true` tries to syntax-colour the JSON.
    .use(rehypeBlogWidget)
    .use(rehypeHighlight, { detect: true })
    .use(rehypeBlogMedia)
    .use(rehypeStringify)
    .process(content)
  return String(file)
}

export const getPost = async (slug: string, locale?: TranslationLocale): Promise<Post> => {
  const { meta, content } = readMeta(slug, locale)
  const html = await renderMarkdown(content)
  return { ...meta, html }
}
