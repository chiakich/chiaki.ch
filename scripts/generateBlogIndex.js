// Build-time: read content/blog/*.md frontmatter and emit content/blog/index.json.
// The blog list component imports this JSON directly so it renders identically
// across locale variants (/blog, /ja/blog, /en/blog) without per-page getStaticProps.
const fs = require('fs')
const path = require('path')
const matter = require('gray-matter')

const BLOG_DIR = path.join(__dirname, '..', 'content', 'blog')
const OUT = path.join(BLOG_DIR, 'index.json')

// YAML auto-parses `date: 2026-04-05` into a Date; normalize back to yyyy-mm-dd.
const toISODate = (v) => {
  if (!v) return ''
  const d = v instanceof Date ? v : new Date(v)
  return isNaN(d.getTime()) ? String(v) : d.toISOString().slice(0, 10)
}

const listSlugs = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''))
    : []

const slugs = listSlugs(BLOG_DIR)

// Translations live in content/blog/<locale>/<slug>.md; the list swaps in their
// title and excerpt on /ja/blog and /en/blog.
const TRANSLATION_LOCALES = ['ja', 'en']
const translationsOf = (slug) => {
  const out = {}
  for (const locale of TRANSLATION_LOCALES) {
    const file = path.join(BLOG_DIR, locale, `${slug}.md`)
    if (!fs.existsSync(file)) continue
    const { data } = matter(fs.readFileSync(file, 'utf-8'))
    if (data.draft) continue
    out[locale] = {
      title: data.title ?? slug,
      excerpt: data.excerpt ?? '',
      readingTime: data.readingTime ?? 1,
    }
  }
  return out
}

// `draft: true` keeps a post out of the list while still building its page,
// so a work-in-progress is reachable by URL without being announced.
const posts = slugs
  .map((slug) => {
    const { data } = matter(fs.readFileSync(path.join(BLOG_DIR, `${slug}.md`), 'utf-8'))
    if (data.draft) return null
    return {
      slug,
      title: data.title ?? slug,
      date: toISODate(data.date),
      lang: data.lang === 'en' ? 'en' : 'zh',
      excerpt: data.excerpt ?? '',
      tags: Array.isArray(data.tags) ? data.tags : [],
      cover: data.cover ?? null,
      readingTime: data.readingTime ?? 1,
      translations: translationsOf(slug),
    }
  })
  .filter(Boolean)
  .sort((a, b) => (a.date < b.date ? 1 : -1))

fs.writeFileSync(OUT, JSON.stringify(posts, null, 2) + '\n', 'utf-8')
console.log(`Wrote ${OUT} (${posts.length} posts)`)
