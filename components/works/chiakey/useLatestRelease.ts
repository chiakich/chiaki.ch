import { useEffect, useState } from 'react'

type Platform = 'mac' | 'windows'

interface Appcast {
  stable?: { tag?: string; package_url?: string }
}

const APPCAST_URL: Record<Platform, string> = {
  mac: 'https://cdn.chiaki.ch/chiakey/appcast.json',
  windows: 'https://cdn.chiaki.ch/chiakey/updates/windows/appcast.json',
}

// Static fallbacks shown before the appcast loads or if it fails
export const RELEASE_FALLBACK_URL: Record<Platform, string> = {
  mac: 'https://cdn.chiaki.ch/chiakey/ChiaKey.pkg',
  windows: 'https://github.com/chiakich/ChiaKey/releases/latest',
}

// The macOS pkg keeps a fixed CDN path; the Windows installer is versioned, so its URL comes from the appcast
export const useLatestRelease = (platform: Platform) => {
  const [release, setRelease] = useState<{ url: string; version: string } | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch(APPCAST_URL[platform])
      .then((response) => (response.ok ? response.json() : null))
      .then((appcast: Appcast | null) => {
        const version = appcast?.stable?.tag
        const url = platform === 'mac' ? RELEASE_FALLBACK_URL.mac : appcast?.stable?.package_url
        if (!cancelled && version && url) setRelease({ url, version })
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [platform])

  return release
}
