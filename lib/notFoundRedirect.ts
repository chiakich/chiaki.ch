// Links quoted in prose or AI answers often swallow the closing bracket, full stop or Markdown bold, e.g. /en/character/chiaki) or /character/chiaki**.
const TRAILING_JUNK = /[)\]}>.,;:!?'"`*，。、）」』]+$/

// The Chinese pages live at the root; /zh/ is a common guess.
const ZH_PREFIX = /^\/zh(?:-[a-z]+)?(?=\/|$)/i

// Never fall back to a language root: an unknown /en/foo is a real 404, not the home page.
const ROOTS = new Set(['/', '/ja', '/en'])

const normalize = (path: string) => path.replace(/\/+$/, '') || '/'

export const resolveNotFound = (pathname: string, known: Iterable<string> = []): string | null => {
  let path = pathname
  try {
    path = decodeURI(pathname)
  } catch {}
  const cleaned = normalize(path.replace(ZH_PREFIX, '').replace(TRAILING_JUNK, ''))
  const pages = new Set(Array.from(known, normalize))
  if (pages.has(cleaned)) return cleaned === path ? null : cleaned
  // Static files such as llms.txt are not in the sitemap
  if (/\.[a-z0-9]+$/i.test(cleaned)) return cleaned !== normalize(path) ? cleaned : null

  // Text glued onto a real page's URL, e.g. /works/chiakeyThttps://…
  let best = ''
  pages.forEach((page) => {
    if (!ROOTS.has(page) && cleaned.startsWith(page) && page.length > best.length) best = page
  })
  if (best) return best

  return cleaned !== normalize(path) ? cleaned : null
}

export const knownPathsFromSitemap = (xml: string): string[] =>
  Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => {
    try {
      return decodeURI(new URL(m[1]).pathname)
    } catch {
      return ''
    }
  }).filter(Boolean)
