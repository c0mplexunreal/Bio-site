import { useEffect, useState } from 'react'

export type DiscordStatus = 'online' | 'idle' | 'dnd' | 'offline'

export interface LanyardSpotify {
  song: string
  artist: string
  album: string
  album_art_url: string | null
  track_id: string
  timestamps: {
    start: number
    end: number
  }
}

export interface LanyardActivityAssets {
  large_image?: string
  large_text?: string
  small_image?: string
  small_text?: string
}

export interface LanyardActivity {
  id?: string
  name: string
  type: number
  state?: string
  details?: string
  application_id?: string
  created_at?: number
  timestamps?: {
    start?: number
    end?: number
  }
  emoji?: {
    name?: string
    id?: string
    animated?: boolean
  }
  assets?: LanyardActivityAssets
}

export interface LanyardData {
  discord_status: DiscordStatus
  active_on_discord_desktop?: boolean
  active_on_discord_mobile?: boolean
  active_on_discord_web?: boolean
  discord_user: {
    id: string
    username: string
    global_name: string | null
    avatar: string | null
  }
  listening_to_spotify: boolean
  spotify: LanyardSpotify | null
  activities: LanyardActivity[]
}

export function getDiscordAvatarUrl(data: LanyardData | null): string | null {
  if (!data?.discord_user?.avatar || !data.discord_user.id) return null
  const hash = data.discord_user.avatar
  const ext = hash.startsWith('a_') ? 'gif' : 'png'
  return `https://cdn.discordapp.com/avatars/${data.discord_user.id}/${hash}.${ext}?size=256`
}

export function resolveActivityAssetUrl(
  activity: LanyardActivity,
  size: 'large' | 'small',
): string | null {
  const raw = size === 'large' ? activity.assets?.large_image : activity.assets?.small_image
  if (!raw) return null
  if (raw.startsWith('mp:external/')) {
    const rest = raw.slice('mp:external/'.length)
    const slashIdx = rest.indexOf('/')
    if (slashIdx === -1) return null
    const target = rest.slice(slashIdx + 1)
    if (target.startsWith('https/')) return `https://${target.slice('https/'.length)}`
    if (target.startsWith('http/')) return `http://${target.slice('http/'.length)}`
    return null
  }
  if (raw.startsWith('spotify:')) {
    return `https://i.scdn.co/image/${raw.slice('spotify:'.length)}`
  }
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    return raw
  }
  if (activity.application_id) {
    return `https://cdn.discordapp.com/app-assets/${activity.application_id}/${raw}.png`
  }
  return null
}

export function useLanyard(userId: string) {
  const [data, setData] = useState<LanyardData | null>(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!userId) return
    let active = true
    let ws: WebSocket | null = null
    let hbTimer: number | null = null
    let pollTimer: number | null = null

    const fetchRest = async () => {
      try {
        const res = await fetch(`https://api.lanyard.rest/v1/users/${encodeURIComponent(userId)}`, {
          cache: 'no-store',
        })
        if (!res.ok) return
        const body = (await res.json()) as { success?: boolean; data?: LanyardData }
        if (active && body?.success && body.data) {
          setData(body.data)
          setConnected(true)
        }
      } catch {
        // Offline or user has not joined Lanyard server yet; stay on graceful fallback
      }
    }

    fetchRest()

    try {
      ws = new WebSocket('wss://api.lanyard.rest/socket')
      ws.onmessage = (ev) => {
        if (!active) return
        try {
          const msg = JSON.parse(ev.data as string) as {
            op: number
            t?: string
            d?: { heartbeat_interval?: number } & Partial<LanyardData>
          }
          if (msg.op === 1 && msg.d?.heartbeat_interval) {
            ws?.send(JSON.stringify({ op: 2, d: { subscribe_to_id: userId } }))
            if (hbTimer) window.clearInterval(hbTimer)
            hbTimer = window.setInterval(() => {
              if (ws && ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ op: 3 }))
              }
            }, msg.d.heartbeat_interval)
          } else if (msg.op === 0 && (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE') && msg.d) {
            setData(msg.d as LanyardData)
            setConnected(true)
          }
        } catch {
          // Ignore malformed frame
        }
      }
      ws.onerror = () => {
        if (active && !pollTimer) {
          pollTimer = window.setInterval(fetchRest, 30000)
        }
      }
    } catch {
      pollTimer = window.setInterval(fetchRest, 30000)
    }

    return () => {
      active = false
      if (hbTimer) window.clearInterval(hbTimer)
      if (pollTimer) window.clearInterval(pollTimer)
      if (ws) ws.close()
    }
  }, [userId])

  return { data, connected }
}
