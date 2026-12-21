import { SITE_CONFIG } from '../config'
import type { OsuLiveProfile } from '../hooks/useOsuStats'
import { OsuMark } from './SocialIcons'
import { ToolIcon } from './ToolIcons'

interface OsuCardProps {
  profile: OsuLiveProfile
}

function formatNum(value: number | null, prefix = ''): string {
  if (value === null || Number.isNaN(value)) return '--'
  return `${prefix}${Math.round(value).toLocaleString('en-US')}`
}

function formatCompact(value: number | null): string {
  if (value === null || Number.isNaN(value)) return '--'
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`
  if (value >= 10_000) return `${(value / 1_000).toFixed(1)}K`
  return Math.round(value).toLocaleString('en-US')
}

function formatAcc(value: number | null): string {
  if (value === null || Number.isNaN(value)) return '--'
  return `${value.toFixed(2)}%`
}

function formatPlayTime(seconds: number | null): string {
  if (seconds === null || Number.isNaN(seconds)) return '--'
  const hours = Math.floor(seconds / 3600)
  const days = Math.floor(hours / 24)
  if (days >= 1) return `${hours.toLocaleString('en-US')}h (${days}d)`
  return `${hours.toLocaleString('en-US')}h`
}

export function OsuCard({ profile }: OsuCardProps) {
  const hasStats =
    profile.globalRank !== null ||
    profile.pp !== null ||
    profile.accuracy !== null ||
    profile.playCount !== null

  const grades = [
    { label: 'SSH', value: profile.gradeSSH },
    { label: 'SS', value: profile.gradeSS },
    { label: 'SH', value: profile.gradeSH },
    { label: 'S', value: profile.gradeS },
    { label: 'A', value: profile.gradeA },
  ]

  const levelPct =
    profile.levelProgress !== null ? Math.max(0, Math.min(100, profile.levelProgress)) : 0

  return (
    <div className="border border-white/12 bg-panel">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3 font-mono text-[10px] tracking-[0.24em] text-muted uppercase sm:px-7">
        <span className="inline-flex items-center gap-2 text-ink">
          <OsuMark className="h-3.5 w-3.5" />
          {SITE_CONFIG.osu.modeLabel} // PLAYER TELEMETRY
        </span>
        <span className="inline-flex items-center gap-2 border border-white/15 px-2.5 py-0.5 text-[9px] tracking-[0.2em]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              profile.live ? 'bg-emerald-400' : 'bg-white/35'
            }`}
          />
          {profile.live ? 'LIVE API V2' : 'PROFILE LINK'}
        </span>
      </div>

      {/* Player Identity Header (with subtle optional osu! cover wash) */}
      <div className="relative overflow-hidden border-b border-white/10 px-5 py-6 sm:px-7">
        {profile.coverUrl && (
          <>
            <img
              src={profile.coverUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-12 grayscale"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-panel via-panel/85 to-panel/60"
            />
          </>
        )}

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="group/avatar flex items-center gap-5">
            {/* Refined Framed Player Avatar */}
            <div className="relative shrink-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-2xl bg-pink-400/15 opacity-0 blur-xl transition-opacity duration-500 group-hover/avatar:opacity-100"
              />
              <div className="relative h-20 w-20 rounded-2xl bg-gradient-to-b from-white/25 via-white/10 to-white/[0.03] p-[3px] shadow-[0_14px_30px_-12px_rgba(0,0,0,0.92)]">
                <div className="relative h-full w-full overflow-hidden rounded-[13px] bg-[#0a0a0d]">
                  <img
                    src={profile.avatarUrl}
                    alt={profile.username}
                    className="h-full w-full object-cover grayscale contrast-[1.06] transition-all duration-500 ease-out group-hover/avatar:scale-105 group-hover/avatar:grayscale-0"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[13px] ring-1 ring-inset ring-white/15"
                  />
                </div>
                <span
                  title={profile.isOnline ? 'Online in osu!' : 'Offline in osu!'}
                  className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-panel ${
                    profile.isOnline ? 'bg-emerald-400' : 'bg-white/30'
                  }`}
                />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {profile.username}
                </h3>
                <span className="border border-white/15 bg-canvas/70 px-2 py-0.5 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                  {profile.countryCode}
                </span>
              </div>
              <p className="mt-1.5 font-mono text-xs text-muted">
                UID #{profile.userId} // {SITE_CONFIG.osu.modeLabel}
                {profile.joinDate
                  ? ` // JOINED ${new Date(profile.joinDate).getFullYear()}`
                  : ''}
              </p>
            </div>
          </div>

          <a
            href={SITE_CONFIG.osu.profileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 border border-white/20 bg-canvas/60 px-5 font-mono text-xs tracking-[0.18em] text-ink uppercase transition-colors hover:border-white/55 hover:bg-ink hover:text-canvas"
          >
            <span>OPEN OSU! PROFILE</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      {/* Primary KPI Row (4 Cells) */}
      <div className="grid grid-cols-2 border-b border-white/10 md:grid-cols-4">
        <div className="border-b border-r border-white/10 bg-canvas/45 px-5 py-5 md:border-b-0 sm:px-6">
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
            GLOBAL RANK
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-ink">
            {formatNum(profile.globalRank, '#')}
          </p>
        </div>
        <div className="border-b border-white/10 bg-canvas/45 px-5 py-5 md:border-b-0 md:border-r sm:px-6">
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
            COUNTRY ({profile.countryCode})
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-ink">
            {formatNum(profile.countryRank, '#')}
          </p>
        </div>
        <div className="border-r border-white/10 bg-canvas/45 px-5 py-5 sm:px-6">
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
            PERFORMANCE
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-ink">
            {profile.pp !== null ? `${formatNum(profile.pp)} pp` : '--'}
          </p>
        </div>
        <div className="bg-canvas/45 px-5 py-5 sm:px-6">
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
            HIT ACCURACY
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-ink">
            {formatAcc(profile.accuracy)}
          </p>
        </div>
      </div>

      {/* Secondary Detailed Telemetry Row (4 Cells) */}
      <div className="grid grid-cols-2 border-b border-white/10 md:grid-cols-4">
        <div className="border-b border-r border-white/10 px-5 py-4 md:border-b-0 sm:px-6">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
            PLAY COUNT
          </p>
          <p className="mt-1.5 font-mono text-base font-medium tabular-nums text-ink">
            {formatNum(profile.playCount)}
          </p>
        </div>
        <div className="border-b border-white/10 px-5 py-4 md:border-b-0 md:border-r sm:px-6">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
            PLAY TIME
          </p>
          <p className="mt-1.5 font-mono text-base font-medium tabular-nums text-ink">
            {formatPlayTime(profile.playTimeSeconds)}
          </p>
        </div>
        <div className="border-r border-white/10 px-5 py-4 sm:px-6">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
            MAX COMBO
          </p>
          <p className="mt-1.5 font-mono text-base font-medium tabular-nums text-ink">
            {profile.maxCombo !== null ? `${formatNum(profile.maxCombo)}x` : '--'}
          </p>
        </div>
        <div className="px-5 py-4 sm:px-6">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
            TOTAL HITS
          </p>
          <p className="mt-1.5 font-mono text-base font-medium tabular-nums text-ink">
            {formatCompact(profile.totalHits)}
          </p>
        </div>
      </div>

      {/* Grade Distribution & Level Progression */}
      <div className="grid gap-6 border-b border-white/10 px-5 py-5 lg:grid-cols-12 sm:px-7">
        {/* Grades */}
        <div className="lg:col-span-7">
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
            GRADE COUNTS
          </p>
          <div className="mt-3 grid grid-cols-5 border-l border-t border-white/10">
            {grades.map((g) => (
              <div
                key={g.label}
                className="border-b border-r border-white/10 bg-canvas/40 px-2.5 py-2.5 text-center"
              >
                <p className="font-mono text-[10px] tracking-[0.18em] text-muted">{g.label}</p>
                <p className="mt-1 font-mono text-sm font-medium tabular-nums text-ink">
                  {formatNum(g.value)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Level & Ranked Score */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
              <span>LEVEL PROGRESS</span>
              <span className="text-ink">
                {profile.level !== null ? `LV.${profile.level}` : 'LV.--'}
                {profile.levelProgress !== null ? ` (${profile.levelProgress}%)` : ''}
              </span>
            </div>
            <div className="mt-3 h-1.5 w-full bg-white/10">
              <div
                className="h-full bg-ink transition-[width] duration-700"
                style={{ width: `${levelPct}%` }}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-muted">
            <span>
              RANKED SCORE:{' '}
              <strong className="text-ink">{formatCompact(profile.rankedScore)}</strong>
            </span>
            <span>
              REPLAYS:{' '}
              <strong className="text-ink">{formatNum(profile.replaysWatched)}</strong>
            </span>
          </div>
        </div>
      </div>

      {!hasStats && (
        <div className="border-b border-white/10 bg-canvas/35 px-5 py-3 font-mono text-[11px] text-muted/85 sm:px-7">
          Add OSU_CLIENT_ID and OSU_CLIENT_SECRET in Cloudflare Pages to stream live rank, PP,
          accuracy, grades and play time automatically.
        </div>
      )}

      {/* Daily Developer Toolkit with Crisp Brand Logos */}
      <div className="bg-canvas/55 px-5 py-5 sm:px-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-[10px] tracking-[0.26em] text-muted uppercase">
            DAILY TOOLKIT
          </span>
          <div className="flex flex-wrap gap-2">
            {SITE_CONFIG.toolkit.map((tool) => (
              <span
                key={tool.id}
                className="inline-flex items-center gap-2 border border-white/12 bg-panel px-3 py-1.5 font-mono text-xs text-ink/90 transition-colors hover:border-white/35 hover:text-ink"
              >
                <ToolIcon id={tool.id} className="h-3.5 w-3.5 text-muted" />
                <span>{tool.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
