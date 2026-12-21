import { useEffect, useState } from 'react'
import { SITE_CONFIG } from '../config'
import {
  getDiscordAvatarUrl,
  resolveActivityAssetUrl,
  type DiscordStatus,
  type LanyardActivity,
  type LanyardData,
} from '../hooks/useLanyard'
import { SocialIcon } from './SocialIcons'

interface DiscordRpcCardProps {
  lanyard: LanyardData | null
  connected: boolean
  copied: boolean
  onCopyHandle: () => void
}

const STATUS_DOT: Record<DiscordStatus, string> = {
  online: 'bg-emerald-400',
  idle: 'bg-amber-400',
  dnd: 'bg-rose-400',
  offline: 'bg-white/30',
}

const STATUS_LABEL: Record<DiscordStatus, string> = {
  online: 'ONLINE',
  idle: 'IDLE',
  dnd: 'DO NOT DISTURB',
  offline: 'OFFLINE',
}

function activityVerb(type: number): string {
  switch (type) {
    case 0:
      return 'PLAYING'
    case 1:
      return 'STREAMING'
    case 2:
      return 'LISTENING'
    case 3:
      return 'WATCHING'
    case 5:
      return 'COMPETING'
    default:
      return 'ACTIVE'
  }
}

function formatDurationMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSec / 3600)
  const mins = Math.floor((totalSec % 3600) / 60)
  const secs = totalSec % 60
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function getClientTags(lanyard: LanyardData | null): string[] {
  if (!lanyard) return []
  const clients: string[] = []
  if (lanyard.active_on_discord_desktop) clients.push('DESKTOP')
  if (lanyard.active_on_discord_web) clients.push('WEB')
  if (lanyard.active_on_discord_mobile) clients.push('MOBILE')
  return clients
}

/**
 * Detailed Discord Rich Presence (RPC) & Spotify Telemetry Card via Lanyard.
 */
export function DiscordRpcCard({
  lanyard,
  connected,
  copied,
  onCopyHandle,
}: DiscordRpcCardProps) {
  const [now, setNow] = useState(() => Date.now())

  const hasTimedPresence = Boolean(
    lanyard?.listening_to_spotify ||
      lanyard?.activities?.some((a) => a.type !== 4 && a.timestamps?.start),
  )

  useEffect(() => {
    if (!hasTimedPresence) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [hasTimedPresence])

  const status: DiscordStatus = lanyard?.discord_status ?? 'offline'
  const discordAvatar = getDiscordAvatarUrl(lanyard)
  const fallbackAvatar = `https://a.ppy.sh/${SITE_CONFIG.osu.userId}`
  const displayName = lanyard?.discord_user?.global_name || SITE_CONFIG.profile.displayName
  const username = lanyard?.discord_user?.username || SITE_CONFIG.discord.username
  const clients = getClientTags(lanyard)

  const customStatus = lanyard?.activities?.find((a) => a.type === 4)
  const richActivities: LanyardActivity[] = (lanyard?.activities ?? []).filter(
    (a) => a.type !== 4 && a.id !== 'spotify:1' && a.name.toLowerCase() !== 'spotify',
  )
  const primaryRpc = richActivities[0] ?? null
  const spotify = lanyard?.listening_to_spotify ? lanyard.spotify : null

  // Spotify progress calculation
  let spotifyElapsed = 0
  let spotifyTotal = 0
  let spotifyPct = 0
  if (spotify?.timestamps?.start && spotify.timestamps.end) {
    spotifyTotal = Math.max(1000, spotify.timestamps.end - spotify.timestamps.start)
    spotifyElapsed = Math.max(0, Math.min(spotifyTotal, now - spotify.timestamps.start))
    spotifyPct = (spotifyElapsed / spotifyTotal) * 100
  }

  return (
    <div className="border border-white/12 bg-panel">
      {/* Identity & Status Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="relative h-11 w-11 shrink-0 rounded-xl bg-gradient-to-b from-white/20 to-white/[0.04] p-[2px]">
            <img
              src={discordAvatar || fallbackAvatar}
              alt={username}
              className="h-full w-full rounded-[10px] object-cover grayscale transition-all duration-500 hover:grayscale-0"
            />
            <span
              className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-panel ${STATUS_DOT[status]}`}
              title={STATUS_LABEL[status]}
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="truncate font-display text-sm font-semibold text-ink">
                {displayName}
              </span>
              <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                {connected ? STATUS_LABEL[status] : 'DISCORD'}
              </span>
              {clients.map((c) => (
                <span
                  key={c}
                  className="hidden border border-white/12 px-1.5 py-0.5 font-mono text-[9px] tracking-[0.16em] text-muted/85 uppercase sm:inline-block"
                >
                  {c}
                </span>
              ))}
            </div>
            <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
              @{username}
              {customStatus?.state ? ` - ${customStatus.state}` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCopyHandle}
          className="cursor-pointer border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] text-muted uppercase transition-colors hover:border-white/45 hover:text-ink"
        >
          {copied ? 'COPIED' : 'COPY ID'}
        </button>
      </div>

      {/* Primary Game / App Rich Presence */}
      {primaryRpc && (
        <div className="border-t border-white/10 bg-canvas/45 px-4 py-3.5">
          <div className="flex items-center gap-3.5">
            {(() => {
              const largeUrl = resolveActivityAssetUrl(primaryRpc, 'large')
              const smallUrl = resolveActivityAssetUrl(primaryRpc, 'small')
              return (
                <div className="relative h-13 w-13 shrink-0 rounded-xl bg-gradient-to-b from-white/18 to-white/[0.03] p-[2px]">
                  {largeUrl ? (
                    <img
                      src={largeUrl}
                      alt={primaryRpc.assets?.large_text || primaryRpc.name}
                      className="h-full w-full rounded-[10px] object-cover grayscale transition-all duration-500 hover:grayscale-0"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-panel-2 text-muted">
                      <SocialIcon id="discord" className="h-5 w-5" />
                    </div>
                  )}
                  {smallUrl && (
                    <img
                      src={smallUrl}
                      alt={primaryRpc.assets?.small_text || ''}
                      title={primaryRpc.assets?.small_text || ''}
                      className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-2 border-panel object-cover"
                    />
                  )}
                </div>
              )
            })()}

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
                  {activityVerb(primaryRpc.type)}
                </span>
                {primaryRpc.timestamps?.start && (
                  <span className="font-mono text-[10px] tabular-nums text-muted">
                    {formatDurationMs(now - primaryRpc.timestamps.start)} elapsed
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate font-display text-sm font-semibold text-ink">
                {primaryRpc.name}
              </p>
              {primaryRpc.details && (
                <p className="truncate font-mono text-[11px] text-ink/80">
                  {primaryRpc.details}
                </p>
              )}
              {primaryRpc.state && (
                <p className="truncate font-mono text-[11px] text-muted">
                  {primaryRpc.state}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Live Spotify Rich Presence */}
      {spotify && (
        <div className="border-t border-white/10 bg-canvas/45 px-4 py-3.5">
          <div className="flex items-center gap-3.5">
            {spotify.album_art_url && (
              <div className="h-13 w-13 shrink-0 rounded-xl bg-gradient-to-b from-white/18 to-white/[0.03] p-[2px]">
                <img
                  src={spotify.album_art_url}
                  alt={spotify.album}
                  className="h-full w-full rounded-[10px] object-cover grayscale transition-all duration-500 hover:grayscale-0"
                />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
                  <span className="flex h-2.5 items-end gap-0.5" aria-hidden="true">
                    <span className="eq-bar h-full w-0.5 bg-ink" />
                    <span className="eq-bar eq-bar-2 h-full w-0.5 bg-ink" />
                    <span className="eq-bar eq-bar-3 h-full w-0.5 bg-ink" />
                  </span>
                  LISTENING TO SPOTIFY
                </span>
                {spotifyTotal > 0 && (
                  <span className="font-mono text-[10px] tabular-nums text-muted">
                    {formatDurationMs(spotifyElapsed)} / {formatDurationMs(spotifyTotal)}
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate font-display text-sm font-semibold text-ink">
                {spotify.song}
              </p>
              <p className="truncate font-mono text-[11px] text-muted">
                {spotify.artist} - {spotify.album}
              </p>

              {spotifyTotal > 0 && (
                <div className="mt-2 h-px w-full bg-white/12">
                  <div
                    className="h-full bg-ink transition-[width] duration-500"
                    style={{ width: `${spotifyPct.toFixed(1)}%` }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Idle Footer when no Game/Spotify is Active */}
      {!primaryRpc && !spotify && (
        <div className="flex items-center justify-between border-t border-white/10 bg-canvas/35 px-4 py-2.5 font-mono text-[10px] tracking-[0.2em] text-muted/80 uppercase">
          <span>{connected ? 'LIVE VIA LANYARD' : 'DISCORD RPC STANDBY'}</span>
          <span>UID #{SITE_CONFIG.discord.userId}</span>
        </div>
      )}
    </div>
  )
}
