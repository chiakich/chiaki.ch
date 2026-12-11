import { useEffect, type RefObject } from 'react'

// Umami Cloud → Settings → Websites → Edit → Website ID; empty disables tracking
export const UMAMI_WEBSITE_ID = 'b9b2d53a-5c01-4283-98b4-4763630ce35a'
export const UMAMI_SCRIPT_URL = 'https://cloud.umami.is/script.js'
// Keeps localhost and preview deploys out of the stats
export const UMAMI_DOMAINS = 'chiaki.ch'

type EventData = Record<string, string | number | boolean>

type UmamiPayload = { name?: string; referrer?: string } & Record<string, unknown>

declare global {
  interface Window {
    umami?: { track: (event: string, data?: EventData) => void }
    umamiBeforeSend?: (type: string, payload: UmamiPayload) => UmamiPayload
  }
}

export const UMAMI_BEFORE_SEND = 'umamiBeforeSend'

// Our own client-side redirects (e.g. the 404 typo fix) would otherwise credit the visit to chiaki.ch instead of the real source
const CARRIED_REFERRER_KEY = 'umami.carried-referrer'

export const carryReferrer = () => {
  const { referrer } = document
  if (!referrer || referrer.startsWith(window.location.origin)) return
  try {
    sessionStorage.setItem(CARRIED_REFERRER_KEY, referrer)
  } catch {}
}

if (typeof window !== 'undefined') {
  window.umamiBeforeSend = (type, payload) => {
    // Pageviews are sent as type "event" without a name
    if (type !== 'event' || payload.name) return payload
    try {
      const referrer = sessionStorage.getItem(CARRIED_REFERRER_KEY)
      if (referrer) {
        sessionStorage.removeItem(CARRIED_REFERRER_KEY)
        return { ...payload, referrer }
      }
    } catch {}
    return payload
  }
}

// Declarative form for links; Umami's click listener reads these attributes
export const umamiAttrs = (event: string, data: Record<string, string> = {}) => ({
  'data-umami-event': event,
  ...Object.fromEntries(Object.entries(data).map(([key, value]) => [`data-umami-event-${key}`, value])),
})

// The script loads afterInteractive, so events fired on mount would otherwise be lost
const pending: [string, EventData | undefined][] = []
const MAX_PENDING = 50

export const track = (event: string, data?: EventData) => {
  if (window.umami) window.umami.track(event, data)
  else if (pending.length < MAX_PENDING) pending.push([event, data])
}

export const flushPendingEvents = () => {
  const umami = window.umami
  if (!umami) return
  pending.splice(0).forEach(([event, data]) => umami.track(event, data))
}

export const useTrackOnView = (
  ref: RefObject<Element | null>,
  event: string,
  data?: EventData
) => {
  const key = JSON.stringify(data ?? {})

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        track(event, data)
        observer.disconnect()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, event, key])
}

// A section counts once it holds the middle of the viewport for a second, so smooth-scroll fly-throughs don't register
const SECTION_DWELL_MS = 1000

export const useSectionViews = (ids: readonly string[]) => {
  const key = ids.join(',')

  useEffect(() => {
    const timers = new Map<Element, number>()
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        window.clearTimeout(timers.get(target))
        timers.delete(target)
        if (!isIntersecting) return
        timers.set(target, window.setTimeout(() => {
          track('section-view', { section: target.id })
          observer.unobserve(target)
        }, SECTION_DWELL_MS))
      })
    }, { rootMargin: '-45% 0px -45% 0px' })
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => {
      observer.disconnect()
      timers.forEach((timer) => window.clearTimeout(timer))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}
