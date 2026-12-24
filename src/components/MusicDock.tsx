import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SITE_CONFIG } from '../config'
import type { SiteAudioController } from '../hooks/useSiteAudio'
import { canAnimate, gsap } from '../motion'

interface MusicDockProps {
  audio: SiteAudioController
  /** Wait until IntroCurtain parts before sliding in the invite card */
  ready: boolean
  /** Active chapter index (0..3) for subtle matching hairline & glow accent */
  chapterIdx: number
}

const ACCENT_LINE = [
  'bg-white/75', // 00:00 INTRO
  'bg-sky-300/85', // 00:15 CERNIA
  'bg-pink-300/85', // 00:30 OSU!
  'bg-white/75', // 00:45 ARCHIVE
] as const

const ACCENT_GLOW = [
  'rgba(244, 244, 246, 0.36)',
  'rgba(125, 211, 252, 0.45)',
  'rgba(249, 168, 212, 0.45)',
  'rgba(244, 244, 246, 0.36)',
] as const

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

interface VinylSleeve3DProps {
  coverUrl: string
  title: string
  playing: boolean
  glowColor: string
  size?: 'sm' | 'md'
  onToggle?: () => void
}

/**
 * Interactive 3D Vinyl Sleeve + Sliding Spinning Vinyl Record:
 * - Full-color square album sleeve on left (elevated at +Z)
 * - Concentric-grooved black vinyl record peeking out on right (-Z), sliding
 *   further out and spinning smoothly when playing (pausing cleanly at angle)
 * - Real-time damped 3D mouse tilt (rotateX/rotateY) and dynamic specular sheen
 *   whenever the cursor moves over the sleeve or vinyl disc
 */
function VinylSleeve3D({
  coverUrl,
  title,
  playing,
  glowColor,
  size = 'sm',
  onToggle,
}: VinylSleeve3DProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const rigRef = useRef<HTMLDivElement | null>(null)
  const glareRef = useRef<HTMLDivElement | null>(null)
  const discHoverRef = useRef<HTMLDivElement | null>(null)

  const physRef = useRef({
    rx: 0,
    ry: 0,
    trx: 0,
    try: 0,
    gx: 30,
    gy: 20,
    tgx: 30,
    tgy: 20,
    discNudge: 0,
    targetNudge: 0,
    active: false,
  })

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    let raf = 0
    const tick = () => {
      const p = physRef.current
      p.rx += (p.trx - p.rx) * 0.14
      p.ry += (p.try - p.ry) * 0.14
      p.gx += (p.tgx - p.gx) * 0.14
      p.gy += (p.tgy - p.gy) * 0.14
      p.discNudge += (p.targetNudge - p.discNudge) * 0.14

      if (rigRef.current) {
        rigRef.current.style.transform = `rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg)`
      }
      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(circle at ${p.gx.toFixed(1)}% ${p.gy.toFixed(1)}%, rgba(255,255,255,0.34), rgba(255,255,255,0.06) 44%, transparent 72%)`
        glareRef.current.style.opacity = p.active ? '1' : '0.45'
      }
      if (discHoverRef.current) {
        discHoverRef.current.style.transform = `translate3d(${p.discNudge.toFixed(2)}px, 0, 0px)`
      }

      const settled =
        !p.active &&
        Math.abs(p.rx) < 0.05 &&
        Math.abs(p.ry) < 0.05 &&
        Math.abs(p.discNudge) < 0.05

      if (!settled) {
        raf = window.requestAnimationFrame(tick)
      } else {
        raf = 0
      }
    }

    const startLoop = () => {
      if (!raf) raf = window.requestAnimationFrame(tick)
    }

    const el = wrapRef.current
    if (!el) return

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const rect = el.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1))
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1))
      const p = physRef.current
      p.active = true
      p.trx = -ny * 15
      p.try = nx * 19
      p.tgx = (nx * 0.5 + 0.5) * 100
      p.tgy = (ny * 0.5 + 0.5) * 100
      // Gentle micro-nudge while staying firmly seated inside the sleeve pocket
      p.targetNudge = nx > 0 ? 1.5 + nx * 2.5 : 0.8
      startLoop()
    }

    const onLeave = () => {
      const p = physRef.current
      p.active = false
      p.trx = 0
      p.try = 0
      p.tgx = 30
      p.tgy = 20
      p.targetNudge = 0
      startLoop()
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [])

  const isMd = size === 'md'
  // Sleeve square + compact right-side space so the vinyl stays unified inside the jacket
  const sleevePx = isMd ? 'h-16 w-16' : 'h-12 w-12'
  const wrapWidth = isMd ? 'w-[96px] h-16' : 'w-[74px] h-12'
  const labelSize = isMd ? 'h-6 w-6' : 'h-[18px] w-[18px]'
  const holeSize = isMd ? 'h-1.5 w-1.5' : 'h-1 w-1'

  return (
    <div
      ref={wrapRef}
      onClick={onToggle}
      role={onToggle ? 'button' : undefined}
      tabIndex={onToggle ? 0 : undefined}
      onKeyDown={
        onToggle
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onToggle()
              }
            }
          : undefined
      }
      aria-label={onToggle ? (playing ? `Pause ${title}` : `Play ${title}`) : undefined}
      style={{ perspective: '760px' }}
      className={`relative shrink-0 select-none ${wrapWidth} ${onToggle ? 'cursor-pointer' : ''}`}
    >
      {/* Unified 3D Tilting Vinyl Jacket + Record Sandwich */}
      <div
        ref={rigRef}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative h-full w-full will-change-transform"
      >
        {/* Ambient Full-Color Glow Behind Unified Sleeve & Disc */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle, ${glowColor} 0%, transparent 72%)`,
            transform: 'translateZ(-8px)',
          }}
          className={`pointer-events-none absolute -inset-2 rounded-full blur-lg transition-opacity duration-500 ${
            playing ? 'opacity-95' : 'opacity-55'
          }`}
        />

        {/* Back Cardboard Jacket Layer (-2px) so vinyl is physically sandwiched inside */}
        <div
          aria-hidden="true"
          style={{ transform: 'translateZ(-2px)' }}
          className={`pointer-events-none absolute top-0 left-0 ${sleevePx} border border-white/15 bg-[#08080b] shadow-[4px_8px_18px_rgba(0,0,0,0.85)]`}
        />

        {/* Vinyl Record Seated Tightly Inside Jacket (92% height, 0px Z plane) */}
        <div
          ref={discHoverRef}
          style={{ transform: 'translate3d(0px, 0, 0px)' }}
          className={`pointer-events-none absolute top-0 left-0 flex items-center justify-center ${sleevePx}`}
        >
          <div
            className="h-[92%] w-[92%] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: playing ? 'translateX(48%)' : 'translateX(34%)',
            }}
          >
            <div
              style={{
                animationPlayState: playing ? 'running' : 'paused',
                boxShadow: playing
                  ? `0 0 16px -3px ${glowColor}, inset 0 0 4px rgba(0,0,0,0.9)`
                  : 'inset 0 0 4px rgba(0,0,0,0.9)',
              }}
              className="vinyl-spin vinyl-grooves relative flex h-full w-full items-center justify-center rounded-full border border-white/22"
            >
              {/* Inner Grooved Reflection Ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[15%] rounded-full border border-white/10"
              />
              {/* Full-Color Center Record Label */}
              <div
                className={`relative ${labelSize} overflow-hidden rounded-full border border-white/25 bg-black shadow-inner`}
              >
                <img
                  src={coverUrl}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </div>
              {/* Metallic Spindle Hole */}
              <span
                aria-hidden="true"
                className={`absolute ${holeSize} rounded-full border border-white/45 bg-[#070708]`}
              />
            </div>
          </div>
        </div>

        {/* Front 3D Full-Color Album Sleeve (+2px) seamlessly overlapping the disc */}
        <div
          style={{
            transform: 'translateZ(2px)',
            boxShadow: playing
              ? `0 0 20px -6px ${glowColor}, 3px 0 10px rgba(0,0,0,0.75)`
              : '3px 0 9px rgba(0,0,0,0.75)',
          }}
          className={`relative ${sleevePx} overflow-hidden border border-white/25 bg-[#0b0b0f]`}
        >
          <img
            src={coverUrl}
            alt={title}
            draggable={false}
            className="h-full w-full object-cover"
          />

          {/* Subtle right pocket opening lip shadow where the disc emerges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-1.5 bg-gradient-to-l from-black/70 to-transparent"
          />

          {/* Dynamic 3D Specular Sleeve Glare tracking pointer */}
          <div
            ref={glareRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-45 transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.28), rgba(255,255,255,0.04) 44%, transparent 72%)',
            }}
          />
        </div>
      </div>
    </div>
  )
}

/**
 * Top-right Floating Soundtrack Invite Card that morphs seamlessly into a
 * 3D Interactive Vinyl Sleeve Peek Mini Dock with hover/tap seek & volume tray.
 */
export function MusicDock({ audio, ready, chapterIdx }: MusicDockProps) {
  const { music } = SITE_CONFIG
  const [mode, setMode] = useState<'hidden' | 'invite' | 'dock'>('hidden')
  const [trayOpen, setTrayOpen] = useState(false)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const closeTimerRef = useRef<number | null>(null)

  useEffect(() => {
    if (!ready || mode !== 'hidden') return
    const timer = window.setTimeout(() => {
      setMode('invite')
    }, 950)
    return () => window.clearTimeout(timer)
  }, [ready, mode])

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

  // Close tray when tapping/clicking outside on mobile & desktop
  useEffect(() => {
    if (!trayOpen) return
    const onPointerDown = (e: PointerEvent) => {
      const root = cardRef.current
      if (root && e.target instanceof Node && !root.contains(e.target)) {
        setTrayOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [trayOpen])

  if (mode === 'hidden') return null

  const accentLineClass = ACCENT_LINE[chapterIdx] ?? ACCENT_LINE[0]
  const glowColor = ACCENT_GLOW[chapterIdx] ?? ACCENT_GLOW[0]
  const progressPct = audio.duration > 0 ? Math.min(100, (audio.currentTime / audio.duration) * 100) : 0

  const handleAcceptInvite = async () => {
    await audio.play()
    setMode('dock')
  }

  const handleDismissInvite = () => {
    setMode('dock')
  }

  const openTray = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    setTrayOpen(true)
  }

  const scheduleCloseTray = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    closeTimerRef.current = window.setTimeout(() => {
      setTrayOpen(false)
    }, 240)
  }

  // PHASE 1: FLOATING VINYL INVITE CARD (TOP-RIGHT)
  if (mode === 'invite') {
    return (
      <aside
        ref={cardRef}
        aria-label="Soundtrack listening invitation"
        className="fixed top-3.5 right-4 z-40 w-[308px] border border-white/18 bg-panel/92 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.95)] backdrop-blur-md sm:top-5 sm:right-6 sm:w-[342px]"
      >
        <div aria-hidden="true" className={`h-[1.5px] w-full transition-colors duration-500 ${accentLineClass}`} />

        <div className="p-3.5">
          <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.24em] text-muted uppercase">
            <span className="inline-flex items-center gap-1.5 text-ink/90">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink" />
              VINYL // PREVIEW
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

          <div className="mt-3 flex items-center gap-3.5">
            <VinylSleeve3D
              coverUrl={music.coverUrl}
              title={music.title}
              playing={audio.playing}
              glowColor={glowColor}
              size="md"
              onToggle={() => void handleAcceptInvite()}
            />

            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-bold text-ink">{music.title}</p>
              <p className="mt-0.5 truncate font-mono text-[10px] tracking-[0.08em] text-muted">
                {music.artist}
              </p>
              <p className="mt-1.5 font-mono text-[9px] tracking-[0.12em] text-muted/85 uppercase">
                REACTIVE 3D AUDIO
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={handleAcceptInvite}
              className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-2 bg-ink px-3 font-mono text-[10px] font-semibold tracking-[0.2em] text-canvas uppercase transition-opacity hover:opacity-85"
            >
              <svg className="h-2.5 w-2.5 fill-current" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2.5 1.5v9l8-4.5-8-4.5z" />
              </svg>
              <span>SPIN VINYL</span>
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

  // PHASE 2: COMPACT 3D VINYL SLEEVE PEEK MINI DOCK (TOP-RIGHT)
  return (
    <div
      ref={cardRef}
      onPointerEnter={openTray}
      onPointerLeave={scheduleCloseTray}
      className="fixed top-3.5 right-4 z-40 flex flex-col items-end sm:top-4 sm:right-6"
    >
      {/* Compact 3D Vinyl Sleeve Peek Dock */}
      <div className="relative flex items-center gap-3 border border-white/15 bg-panel/88 py-1.5 pr-2 pl-2 shadow-[0_14px_38px_-16px_rgba(0,0,0,0.95)] backdrop-blur-md transition-colors hover:border-white/35">
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-[1.5px] transition-opacity duration-500 ${accentLineClass} ${
            audio.playing ? 'opacity-100' : 'opacity-45'
          }`}
        />

        {/* Interactive 3D Album Sleeve + Peeking Spinning Vinyl Disc */}
        <VinylSleeve3D
          coverUrl={music.coverUrl}
          title={music.title}
          playing={audio.playing}
          glowColor={glowColor}
          size="sm"
          onToggle={() => void audio.toggle()}
        />

        {/* Track Label & Mini Status */}
        <button
          type="button"
          onClick={() => setTrayOpen((v) => !v)}
          className="hidden max-w-[132px] cursor-pointer text-left sm:block"
        >
          <p className="truncate font-mono text-[10px] font-medium leading-none text-ink">
            {music.title}
          </p>
          <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[8px] tracking-[0.16em] text-muted uppercase">
            {audio.playing && !audio.muted ? (
              <>
                <span className="inline-flex h-2 items-end gap-[1.5px]" aria-hidden="true">
                  <span className="eq-bar h-full w-[1.5px] bg-ink" />
                  <span className="eq-bar eq-bar-2 h-full w-[1.5px] bg-ink" />
                  <span className="eq-bar eq-bar-3 h-full w-[1.5px] bg-ink" />
                </span>
                <span>SPINNING</span>
              </>
            ) : (
              <span>{audio.muted ? 'MUTED' : 'PAUSED'}</span>
            )}
          </p>
        </button>

        {/* Play / Pause Button */}
        <button
          type="button"
          onClick={() => void audio.toggle()}
          aria-label={audio.playing ? 'Pause vinyl' : 'Play vinyl'}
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

        {/* Expand Controls Button */}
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
        className={`mt-1.5 w-[274px] origin-top-right border border-white/15 bg-panel/95 p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.95)] backdrop-blur-md transition-all duration-200 ${
          trayOpen
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none -translate-y-1.5 scale-95 opacity-0'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-display text-xs font-bold text-ink">{music.title}</p>
            <p className="truncate font-mono text-[10px] text-muted">{music.artist}</p>
          </div>
          <span className="shrink-0 font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
            33 RPM
          </span>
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
