import { useEffect, useRef } from 'react'
import { SITE_CONFIG } from '../config'
import type { OsuLiveProfile } from '../hooks/useOsuStats'
import { canAnimate, gsap } from '../motion'
import { OsuMark } from './SocialIcons'

interface OsuCardProps {
  profile: OsuLiveProfile
  active?: boolean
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

export function OsuCard({ profile, active = true }: OsuCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const globalRef = useRef<HTMLParagraphElement | null>(null)
  const countryRef = useRef<HTMLParagraphElement | null>(null)
  const ppRef = useRef<HTMLParagraphElement | null>(null)
  const accRef = useRef<HTMLParagraphElement | null>(null)
  const levelBarRef = useRef<HTMLDivElement | null>(null)

  const levelPct =
    profile.levelProgress !== null ? Math.max(0, Math.min(100, profile.levelProgress)) : 0

  useEffect(() => {
    if (!active || !canAnimate()) return
    const tweens: gsap.core.Tween[] = []

    const animateVal = (
      el: HTMLElement | null,
      val: number | null,
      fmt: (n: number) => string,
    ) => {
      if (!el || val === null || Number.isNaN(val)) return
      const obj = { v: 0 }
      tweens.push(
        gsap.to(obj, {
          v: val,
          duration: 1.0,
          delay: 0.14,
          ease: 'expo.out',
          onUpdate: () => {
            el.textContent = fmt(obj.v)
          },
        }),
      )
    }

    animateVal(globalRef.current, profile.globalRank, (n) => `#${Math.round(n).toLocaleString('en-US')}`)
    animateVal(countryRef.current, profile.countryRank, (n) => `#${Math.round(n).toLocaleString('en-US')}`)
    animateVal(ppRef.current, profile.pp, (n) => `${Math.round(n).toLocaleString('en-US')} pp`)
    animateVal(accRef.current, profile.accuracy, (n) => `${n.toFixed(2)}%`)

    if (levelBarRef.current) {
      tweens.push(
        gsap.fromTo(
          levelBarRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.9, delay: 0.22, ease: 'expo.out', transformOrigin: 'left center' },
        ),
      )
    }

    return () => tweens.forEach((tw) => tw.kill())
  }, [active, profile.globalRank, profile.countryRank, profile.pp, profile.accuracy, levelPct])

  const grades = [
    { label: 'SSH', value: profile.gradeSSH },
    { label: 'SS', value: profile.gradeSS },
    { label: 'SH', value: profile.gradeSH },
    { label: 'S', value: profile.gradeS },
    { label: 'A', value: profile.gradeA },
  ]

  return (
    <div ref={cardRef} className="editorial-glare border border-white/12 bg-panel">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3 font-mono text-[10px] tracking-[0.24em] text-muted uppercase sm:px-7">
        <span className="inline-flex items-center gap-2 text-ink">
          <OsuMark className="h-3.5 w-3.5" />
          {SITE_CONFIG.osu.modeLabel}
        </span>
        <span className="inline-flex items-center gap-2 border border-white/15 px-2.5 py-0.5 text-[9px] tracking-[0.2em]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              profile.live ? 'bg-emerald-400' : 'bg-white/35'
            }`}
          />
          {profile.live ? 'LIVE' : 'PROFILE'}
        </span>
      </div>

      {/* Player Identity Header */}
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
                #{profile.userId} // {SITE_CONFIG.osu.modeLabel}
                {profile.joinDate
                  ? ` // SINCE ${new Date(profile.joinDate).getFullYear()}`
                  : ''}
              </p>
            </div>
          </div>

          <a
            data-bio-magnetic
            href={SITE_CONFIG.osu.profileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 border border-white/20 bg-canvas/60 px-5 font-mono text-xs tracking-[0.18em] text-ink uppercase transition-colors hover:border-white/55 hover:bg-ink hover:text-canvas"
          >
            <span>OPEN PROFILE</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-2 border-b border-white/10 md:grid-cols-4">
        <div data-gs-stagger className="border-b border-r border-white/10 bg-canvas/45 px-5 py-5 md:border-b-0 sm:px-6">
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
            GLOBAL RANK
          </p>
          <p ref={globalRef} className="mt-2 font-mono text-2xl font-semibold tabular-nums text-ink">
            {formatNum(profile.globalRank, '#')}
          </p>
        </div>
        <div data-gs-stagger className="border-b border-white/10 bg-canvas/45 px-5 py-5 md:border-b-0 md:border-r sm:px-6">
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
            COUNTRY ({profile.countryCode})
          </p>
          <p ref={countryRef} className="mt-2 font-mono text-2xl font-semibold tabular-nums text-ink">
            {formatNum(profile.countryRank, '#')}
          </p>
        </div>
        <div data-gs-stagger className="border-r border-white/10 bg-canvas/45 px-5 py-5 sm:px-6">
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
            PP
          </p>
          <p ref={ppRef} className="mt-2 font-mono text-2xl font-semibold tabular-nums text-ink">
            {profile.pp !== null ? `${formatNum(profile.pp)} pp` : '--'}
          </p>
        </div>
        <div data-gs-stagger className="bg-canvas/45 px-5 py-5 sm:px-6">
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
            ACCURACY
          </p>
          <p ref={accRef} className="mt-2 font-mono text-2xl font-semibold tabular-nums text-ink">
            {formatAcc(profile.accuracy)}
          </p>
        </div>
      </div>

      {/* Detailed Stats Row */}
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

      {/* Grades & Level Bar */}
      <div className="grid gap-6 px-5 py-5 lg:grid-cols-12 sm:px-7">
        <div className="lg:col-span-7">
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
            GRADES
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

        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
              <span>LEVEL</span>
              <span className="text-ink">
                {profile.level !== null ? `LV.${profile.level}` : 'LV.--'}
                {profile.levelProgress !== null ? ` (${profile.levelProgress}%)` : ''}
              </span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden bg-white/10">
              <div
                ref={levelBarRef}
                className="h-full bg-ink"
                style={{ width: `${levelPct}%` }}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-muted">
            <span>
              SCORE: <strong className="text-ink">{formatCompact(profile.rankedScore)}</strong>
            </span>
            <span>
              REPLAYS: <strong className="text-ink">{formatNum(profile.replaysWatched)}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
