import { useEffect, useState } from 'react'
import { SITE_CONFIG, type OsuFallbackStats, type OsuMode } from '../config'

export interface OsuLiveProfile extends OsuFallbackStats {
  live: boolean
  username: string
  userId: string
  mode: OsuMode
  avatarUrl: string
  coverUrl: string | null
  isOnline: boolean
}

function buildFallbackProfile(): OsuLiveProfile {
  const { osu } = SITE_CONFIG
  return {
    live: false,
    username: osu.username,
    userId: osu.userId,
    mode: osu.mode,
    avatarUrl: `https://a.ppy.sh/${osu.userId}`,
    coverUrl: null,
    isOnline: false,
    ...osu.fallback,
  }
}

export function useOsuStats() {
  const [profile, setProfile] = useState<OsuLiveProfile>(buildFallbackProfile)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    const { userId, mode } = SITE_CONFIG.osu

    fetch(`/api/osu?id=${encodeURIComponent(userId)}&mode=${encodeURIComponent(mode)}`, {
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok) return null
        return (await res.json()) as Partial<OsuLiveProfile> | null
      })
      .then((data) => {
        if (cancelled || !data || !data.live) return
        setProfile((prev) => ({
          ...prev,
          ...data,
          live: true,
        }))
      })
      .catch(() => {
        // Static dev server or no osu! API env keys configured yet -> keep fallback
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return { profile, loading }
}
