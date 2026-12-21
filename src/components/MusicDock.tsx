import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SITE_CONFIG } from '../config'
import type { SiteAudioController } from '../hooks/useSiteAudio'
import { canAnimate, gsap } from '../motion'

interface MusicDockProps {
  audio: SiteAudioController
  /** Wait until IntroCurtain parts before sliding in the invite card */
  ready: boolean
  /** Active chapter index (0..3) for subtle matching hairline accent */
  chapterIdx: number
}

const ACCENT_LINE = [
  'bg-white/70', // 00:00 INTRO
  'bg-sky-300/80', // 00:15 CERNIA
  'bg-pink-300/80', // 00:30 OSU!
  'bg-white/70', // 00:45 ARCHIVE
] as const

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

/**
 * Top-right Floating Soundtrack Invite Card that morphs seamlessly into a
 * compact Mini Audio Dock with hover/tap seek & volume controls across all 4 chapters.
 */
export function MusicDock({ audio, ready, chapterIdx }: MusicDockProps) {
  const { music } = SITE_CONFIG
  const [mode, setMode] = useState<'hidden' | 'invite' | 'dock'>('hidden')
  const [trayOpen, setTrayOpen] = useState(false)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const closeTimerRef = useRef<number | null>(null)

  // Slide in Floating Invite Card ~950ms after page entrance settles
  useEffect(() => {
    if (!ready || mode !== 'hidden') return
    const timer = window.setTimeout(() => {
      setMode('invite')
    }, 950)
    return () => window.clearTimeout(timer)
  }, [ready, mode])

  // Smooth GSAP entrance for invite card and dock morph
  useLayoutEffect(() => {
    if (mode === 'hidden' || !canAnimate()) return
    const el = cardRef.current
    if (!el) return
    gsap.killTweensOf(el)
    gsap.fromTo(
      el,
      { opacity: 0, x: 26, y: -6, scale: 0.96 },
      {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.52,
        ease: 'expo.out',
        clearProps: 'transform',
      },
    )
  }, [mode])

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    }
  }, [])

  if (mode === 'hidden') return null

  const accentLineClass = ACCENT_LINE[chapterIdx] ?? ACCENT_LINE[0]
  const progressPct = audio.duration > 0 ? Math.min(100, (audio.currentTime / audio.duration) * 100) : 0

  const handleAcceptInvite = async () => {
    await audio.play()
    setMode('dock')
  }

  const handleDismissInvite = () => {
    setMode('dock')
  }

  const openTray = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    setTrayOpen(true)
  }

  const scheduleCloseTray = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    closeTimerRef.current = window.setTimeout(() => {
      setTrayOpen(false)
    }, 220)
  }

  // PHASE 1: FLOATING INVITE CARD (TOP-RIGHT)
  if (mode === 'invite') {
    return (
      <aside
        ref={cardRef}
        aria-label="Soundtrack listening invitation"
        className="fixed top-3.5 right-4 z-40 w-[292px] border border-white/18 bg-panel/92 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.95)] backdrop-blur-md sm:top-5 sm:right-6 sm:w-[320px]"
      >
        {/* Dynamic chapter hairline accent */}
        <div aria-hidden="true" className={`h-[1.5px] w-full transition-colors duration-500 ${accentLineClass}`} />

        <div className="p-3.5">
          <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.24em] text-muted uppercase">
            <span className="inline-flex items-center gap-1.5 text-ink/90">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink" />
              SOUNDTRACK // PREVIEW
            </span>
            <button
              type="button"
              onClick={handleDismissInvite}
              aria-label="Dismiss music invitation"
              className="flex h-5 w-5 cursor-pointer items-center justify-center border border-white/12 text-muted transition-colors hover:border-white/45 hover:text-ink"
            >
              ×
            </button>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div className="group/art relative h-14 w-14 shrink-0 overflow-hidden border border-white/15 bg-black">
              <img
                src={music.coverUrl}
                alt={music.title}
                className="h-full w-full object-cover grayscale-[30%] transition-all duration-500 group-hover/art:scale-105 group-hover/art:grayscale-0"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-bold text-ink">{music.title}</p>
              <p className="mt-0.5 truncate font-mono text-[10px] tracking-[0.08em] text-muted">
                {music.artist}
              </p>
              <p className="mt-1 font-mono text-[9px] tracking-[0.12em] text-muted/80 uppercase">
                REACTIVE 3D AUDIO
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex items-center gap-2">
            <button
              type="button"
              onClick={handleAcceptInvite}
              className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-2 bg-ink px-3 font-mono text-[10px] font-semibold tracking-[0.2em] text-canvas uppercase transition-opacity hover:opacity-85"
            >
              <svg className="h-2.5 w-2.5 fill-current" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2.5 1.5v9l8-4.5-8-4.5z" />
              </svg>
              <span>LISTEN NOW</span>
            </button>
            <button
              type="button"
              onClick={handleDismissInvite}
              className="inline-flex h-8 cursor-pointer items-center justify-center border border-white/16 px-3 font-mono text-[10px] tracking-[0.16em] text-muted uppercase transition-colors hover:border-white/45 hover:text-ink"
            >
              MUTE
            </button>
          </div>
        </div>
      </aside>
    )
  }

  // PHASE 2: COMPACT MINI AUDIO DOCK (TOP-RIGHT) WITH HOVER/TAP CONTROL TRAY
  return (
    <div
      ref={cardRef}
      onPointerEnter={openTray}
      onPointerLeave={scheduleCloseTray}
      className="fixed top-3.5 right-4 z-40 flex flex-col items-end sm:top-5 sm:right-6"
    >
      {/* Compact Top-Right Dock Pill */}
      <div className="relative flex h-10 items-center gap-2.5 border border-white/15 bg-panel/90 pr-2 pl-1.5 shadow-[0_14px_38px_-16px_rgba(0,0,0,0.95)] backdrop-blur-md transition-colors hover:border-white/35">
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-[1.5px] transition-opacity duration-500 ${accentLineClass} ${
            audio.playing ? 'opacity-100' : 'opacity-35'
          }`}
        />

        {/* Cover Art Miniature */}
        <button
          type="button"
          onClick={() => void audio.toggle()}
          aria-label={audio.playing ? 'Pause soundtrack' : 'Play soundtrack'}
          className="relative h-7 w-7 shrink-0 cursor-pointer overflow-hidden border border-white/15 bg-black"
        >
          <img
            src={music.coverUrl}
            alt={music.title}
            className={`h-full w-full object-cover transition-all duration-500 ${
              audio.playing ? 'scale-105 grayscale-0' : 'grayscale opacity-75'
            }`}
          />
        </button>

        {/* Track Label & Mini Status */}
        <button
          type="button"
          onClick={() => setTrayOpen((v) => !v)}
          className="hidden max-w-[138px] cursor-pointer text-left sm:block"
        >
          <p className="truncate font-mono text-[10px] font-medium leading-none text-ink">
            {music.title}
          </p>
          <p className="mt-1 flex items-center gap-1.5 font-mono text-[8px] tracking-[0.16em] text-muted uppercase">
            {audio.playing && !audio.muted ? (
              <>
                <span className="inline-flex h-2 items-end gap-[1.5px]" aria-hidden="true">
                  <span className="eq-bar h-full w-[1.5px] bg-ink" />
                  <span className="eq-bar eq-bar-2 h-full w-[1.5px] bg-ink" />
                  <span className="eq-bar eq-bar-3 h-full w-[1.5px] bg-ink" />
                </span>
                <span>PLAYING</span>
              </>
            ) : (
              <span>{audio.muted ? 'MUTED' : 'PAUSED'}</span>
            )}
          </p>
        </button>

        {/* Play / Pause Toggle Button */}
        <button
          type="button"
          onClick={() => void audio.toggle()}
          aria-label={audio.playing ? 'Pause soundtrack' : 'Play soundtrack'}
          className="flex h-7 w-7 cursor-pointer items-center justify-center border border-white/15 bg-canvas/70 text-ink transition-colors hover:border-white/50 hover:bg-ink hover:text-canvas"
        >
          {audio.playing ? (
            <svg className="h-2.5 w-2.5 fill-current" viewBox="0 0 12 12" aria-hidden="true">
              <rect x="2" y="1.5" width="2.8" height="9" />
              <rect x="7.2" y="1.5" width="2.8" height="9" />
            </svg>
          ) : (
            <svg className="h-2.5 w-2.5 fill-current" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2.5 1.5v9l8-4.5-8-4.5z" />
            </svg>
          )}
        </button>

        {/* Expand Tray Button (especially handy on mobile touch) */}
        <button
          type="button"
          onClick={() => setTrayOpen((v) => !v)}
          aria-label="Toggle audio controls"
          aria-expanded={trayOpen}
          className="flex h-7 w-6 cursor-pointer items-center justify-center text-muted transition-colors hover:text-ink"
        >
          <svg
            className={`h-3 w-3 transition-transform duration-200 ${trayOpen ? 'rotate-180' : ''}`}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M4 6l4 4 4-4" />
          </svg>
        </button>
      </div>

      {/* Expandable Seek & Volume Control Tray */}
      <div
        className={`mt-1.5 w-[264px] origin-top-right border border-white/15 bg-panel/95 p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.95)] backdrop-blur-md transition-all duration-200 ${
          trayOpen
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none -translate-y-1.5 scale-95 opacity-0'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <img
            src={music.coverUrl}
            alt={music.title}
            className="h-10 w-10 shrink-0 border border-white/12 object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-xs font-bold text-ink">{music.title}</p>
            <p className="truncate font-mono text-[10px] text-muted">{music.artist}</p>
          </div>
        </div>

        {/* Interactive Seek Progress Bar */}
        <div className="mt-3">
          <input
            type="range"
            min={0}
            max={audio.duration || 1}
            step={0.5}
            value={Math.min(audio.currentTime, audio.duration || 1)}
            onChange={(e) => audio.seek(Number(e.target.value))}
            aria-label="Seek track position"
            className="bio-range w-full cursor-pointer"
            style={{
              background: `linear-gradient(to right, #f4f4f6 ${progressPct}%, rgba(255,255,255,0.14) ${progressPct}%)`,
            }}
          />
          <div className="mt-1 flex justify-between font-mono text-[9px] tabular-nums text-muted">
            <span>{formatClock(audio.currentTime)}</span>
            <span>{formatClock(audio.duration)}</span>
          </div>
        </div>

        {/* Volume Slider + Mute Toggle */}
        <div className="mt-2.5 flex items-center gap-2.5 border-t border-white/10 pt-2.5">
          <button
            type="button"
            onClick={audio.toggleMute}
            aria-label={audio.muted ? 'Unmute audio' : 'Mute audio'}
            className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center border border-white/12 text-muted transition-colors hover:border-white/45 hover:text-ink"
          >
            {audio.muted || audio.volume === 0 ? (
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M22 9l-6 6M16 9l6 6" />
              </svg>
            ) : (
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14" />
              </svg>
            )}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={audio.muted ? 0 : audio.volume}
            onChange={(e) => audio.setVolume(Number(e.target.value))}
            aria-label="Volume"
            className="bio-range flex-1 cursor-pointer"
            style={{
              background: `linear-gradient(to right, #f4f4f6 ${(audio.muted ? 0 : audio.volume) * 100}%, rgba(255,255,255,0.14) ${(audio.muted ? 0 : audio.volume) * 100}%)`,
            }}
          />

          <span className="w-7 text-right font-mono text-[9px] tabular-nums text-muted">
            {Math.round((audio.muted ? 0 : audio.volume) * 100)}%
          </span>
        </div>
      </div>
    </div>
  )
}
