import { useCallback, useEffect, useRef, useState } from 'react'
import { SITE_CONFIG } from './config'
import { useLanyard, type DiscordStatus } from './hooks/useLanyard'
import { useOsuStats } from './hooks/useOsuStats'
import { IntroCurtain } from './components/IntroCurtain'
import { KineticTitle } from './components/KineticTitle'
import { BeatmapField } from './components/BeatmapField'
import { MangaShutterFrame } from './components/MangaShutterFrame'
import { DiscordRpcCard } from './components/DiscordRpcCard'
import { TimecodeScrubber } from './components/TimecodeScrubber'
import { CerniaSpotlight } from './components/CerniaSpotlight'
import { OsuCard } from './components/OsuCard'
import { ProjectsSection } from './components/ProjectsSection'
import { SocialIcon } from './components/SocialIcons'

interface ChapterViewState {
  inView: boolean
  dir: 'down' | 'up'
}

export default function App() {
  const [entranceReady, setEntranceReady] = useState(false)
  const [copiedDiscord, setCopiedDiscord] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [scrollDir, setScrollDir] = useState<'down' | 'up'>('down')
  const [isScrolling, setIsScrolling] = useState(false)
  const [activeChapter, setActiveChapter] = useState('intro')
  const [chapters, setChapters] = useState<Record<string, ChapterViewState>>({
    cernia: { inView: false, dir: 'down' },
    osu: { inView: false, dir: 'down' },
    archive: { inView: false, dir: 'down' },
  })

  const chapterRefs = useRef<Record<string, HTMLElement | null>>({})
  const mainRef = useRef<HTMLElement | null>(null)
  const portraitParallaxRef = useRef<HTMLDivElement | null>(null)
  const scrollDirRef = useRef<'down' | 'up'>('down')

  const { data: lanyard, connected: lanyardConnected } = useLanyard(SITE_CONFIG.discord.userId)
  const { profile: osuProfile } = useOsuStats()

  const copyDiscordUsername = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.discord.username)
      setCopiedDiscord(true)
      window.setTimeout(() => setCopiedDiscord(false), 1800)
    } catch {
      // Ignore clipboard errors
    }
  }

  const jumpToChapter = useCallback((id: string) => {
    const el = chapterRefs.current[id]
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  // Track continuous scroll progress, direction, parallax & damped momentum skew
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let lastY = window.scrollY
    let stopTimer: number | null = null
    let smoothVel = 0
    let raf = 0

    const onScroll = () => {
      const y = window.scrollY
      const delta = y - lastY
      if (Math.abs(delta) > 1) {
        const nextDir: 'down' | 'up' = delta > 0 ? 'down' : 'up'
        scrollDirRef.current = nextDir
        setScrollDir(nextDir)
        setIsScrolling(true)
        if (stopTimer) window.clearTimeout(stopTimer)
        stopTimer = window.setTimeout(() => setIsScrolling(false), 180)
      }
      lastY = y

      const doc = document.documentElement
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
      setScrollProgress(Math.min(1, Math.max(0, y / maxScroll)))

      const ids = ['intro', 'cernia', 'osu', 'archive']
      let current = 'intro'
      for (const id of ids) {
        const el = chapterRefs.current[id]
        if (!el) continue
        if (el.getBoundingClientRect().top <= window.innerHeight * 0.44) {
          current = id
        }
      }
      setActiveChapter(current)
    }

    let prevFrameY = window.scrollY
    const motionLoop = () => {
      if (!reduced) {
        const curY = window.scrollY
        const frameDelta = curY - prevFrameY
        prevFrameY = curY

        smoothVel += (frameDelta - smoothVel) * 0.14
        const skewDeg = Math.max(-1.05, Math.min(1.05, smoothVel * 0.022))

        if (mainRef.current) {
          mainRef.current.style.transform =
            Math.abs(skewDeg) > 0.01 ? `skewY(${skewDeg.toFixed(3)}deg)` : ''
        }

        if (portraitParallaxRef.current) {
          const parallaxY = Math.max(-36, Math.min(48, curY * 0.08))
          portraitParallaxRef.current.style.transform = `translate3d(0, ${parallaxY.toFixed(1)}px, 0)`
        }
      }
      raf = window.requestAnimationFrame(motionLoop)
    }

    onScroll()
    raf = window.requestAnimationFrame(motionLoop)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      window.cancelAnimationFrame(raf)
      if (stopTimer) window.clearTimeout(stopTimer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // Bidirectional Scroll-Up & Scroll-Down Chapter Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = (entry.target as HTMLElement).id
          if (!id || id === 'intro') return

          setChapters((prev) => {
            const existing = prev[id] ?? { inView: false, dir: 'down' }
            if (entry.isIntersecting) {
              if (existing.inView) return prev
              return {
                ...prev,
                [id]: { inView: true, dir: scrollDirRef.current },
              }
            }
            // Only reset once the section completely leaves the viewport
            const rect = entry.boundingClientRect
            const fullyOutside = rect.bottom < -40 || rect.top > window.innerHeight + 40
            if (!fullyOutside || !existing.inView) return prev
            return {
              ...prev,
              [id]: { inView: false, dir: rect.top > 0 ? 'down' : 'up' },
            }
          })
        })
      },
      { threshold: [0, 0.12] },
    )

    ;['cernia', 'osu', 'archive'].forEach((id) => {
      const el = chapterRefs.current[id]
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  const status: DiscordStatus = lanyard?.discord_status ?? 'offline'

  return (
    <div className="relative min-h-[100dvh] w-full bg-canvas text-ink">
      {/* Cinema Timecode Shutter Entrance Curtain */}
      <IntroCurtain onRevealStart={() => setEntranceReady(true)} />

      {/* Interactive Beatmap + Timeline Background Canvas */}
      <BeatmapField audioActive={Boolean(lanyard?.listening_to_spotify)} />

      {/* Main Editorial Magazine Column */}
      <main
        ref={mainRef}
        className="relative z-10 mx-auto max-w-6xl px-5 pb-28 pt-8 will-change-transform sm:px-8 sm:pt-12"
      >
        {/* ================================================================
            CHAPTER 00:00 - INTRO (MAGAZINE COVER SPREAD)
           ================================================================ */}
        <section
          id="intro"
          ref={(el) => {
            chapterRefs.current.intro = el
          }}
          className={`pb-20 sm:pb-28 ${entranceReady ? 'hero-ready' : ''}`}
        >
          {/* Top Dossier Metadata Hairline */}
          <div className="relative pb-3">
            <div className="hero-stagger flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.26em] text-muted uppercase">
              <span>TC 00:00 // PERSONAL DOSSIER</span>
              <span>
                {SITE_CONFIG.profile.location} // {SITE_CONFIG.osu.modeLabel.toUpperCase()}
              </span>
            </div>
            <div
              aria-hidden="true"
              className="hero-line absolute inset-x-0 bottom-0 h-px bg-white/12"
            />
          </div>

          <div className="mt-10 grid items-center gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
            {/* Left 7 Cols: Kinetic Masthead, Bio & Detailed Discord RPC */}
            <div className="lg:col-span-7">
              <p
                className="hero-stagger font-mono text-xs tracking-[0.22em] text-muted uppercase"
                style={{ transitionDelay: '40ms' }}
              >
                {SITE_CONFIG.profile.role}
              </p>

              <KineticTitle
                text={SITE_CONFIG.profile.displayName}
                ready={entranceReady}
              />

              <p
                className="hero-stagger mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
                style={{ transitionDelay: '180ms' }}
              >
                {SITE_CONFIG.profile.bio}
              </p>

              {/* Detailed Live Discord Rich Presence Card */}
              <div className="hero-stagger mt-8" style={{ transitionDelay: '250ms' }}>
                <DiscordRpcCard
                  lanyard={lanyard}
                  connected={lanyardConnected}
                  copied={copiedDiscord}
                  onCopyHandle={copyDiscordUsername}
                />
              </div>

              {/* Primary Jump Actions */}
              <div
                className="hero-stagger mt-8 flex flex-wrap items-center gap-3"
                style={{ transitionDelay: '320ms' }}
              >
                <button
                  type="button"
                  onClick={() => jumpToChapter('cernia')}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 bg-ink px-6 font-mono text-xs font-semibold tracking-[0.18em] text-canvas uppercase transition-opacity hover:opacity-85"
                >
                  <span>EXPLORE CERNIA</span>
                  <span aria-hidden="true">↓</span>
                </button>
                <button
                  type="button"
                  onClick={() => jumpToChapter('osu')}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 border border-white/20 px-6 font-mono text-xs tracking-[0.18em] text-ink uppercase transition-colors hover:border-white/55"
                >
                  <span>OSU! PROFILE</span>
                </button>
              </div>

              <p
                className="hero-stagger mt-7 font-mono text-[10px] tracking-[0.25em] text-muted/65 uppercase"
                style={{ transitionDelay: '380ms' }}
              >
                + CLICK ANYWHERE FOR HIT-CIRCLE // HOVER LETTERS OR PORTRAIT
              </p>
            </div>

            {/* Right 5 Cols: Monochrome-to-Chroma Portrait Plate with Subtle Scroll Parallax */}
            <div className="lg:col-span-5">
              <div ref={portraitParallaxRef} className="will-change-transform">
                <div className="portrait-unveil">
                  <MangaShutterFrame
                    src={SITE_CONFIG.artwork.portrait}
                    alt="c0mplex featured portrait"
                    frameLabel={SITE_CONFIG.artwork.frameLabel}
                    frameMeta={SITE_CONFIG.artwork.frameMeta}
                    className="mx-auto max-w-sm lg:max-w-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 00:15 - CERNIA DEDICATED FEATURE SPREAD
           ================================================================ */}
        <section
          id="cernia"
          ref={(el) => {
            chapterRefs.current.cernia = el
          }}
          data-inview={chapters.cernia?.inView ? 'true' : 'false'}
          data-dir={chapters.cernia?.dir ?? 'down'}
          className="scroll-chapter relative scroll-mt-8 py-20 sm:py-24"
        >
          <div
            aria-hidden="true"
            className="chapter-divider absolute inset-x-0 top-0 h-px bg-white/12"
          />
          <div className="chapter-item">
            <CerniaSpotlight />
          </div>
        </section>

        {/* ================================================================
            CHAPTER 00:30 - FULL-WIDTH OSU! TELEMETRY & TOOLKIT
           ================================================================ */}
        <section
          id="osu"
          ref={(el) => {
            chapterRefs.current.osu = el
          }}
          data-inview={chapters.osu?.inView ? 'true' : 'false'}
          data-dir={chapters.osu?.dir ?? 'down'}
          className="scroll-chapter relative scroll-mt-8 py-20 sm:py-24"
        >
          <div
            aria-hidden="true"
            className="chapter-divider absolute inset-x-0 top-0 h-px bg-white/12"
          />
          <div className="chapter-item flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.28em] text-muted uppercase">
                TC 00:30 // RHYTHM TELEMETRY
              </p>
              <h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
                osu!standard
              </h2>
            </div>
            <p className="max-w-md text-sm text-muted">
              Live player telemetry synced via osu! API v2 alongside daily developer tools.
            </p>
          </div>

          <div className="chapter-item chapter-delay-1 mt-10">
            <OsuCard profile={osuProfile} />
          </div>
        </section>

        {/* ================================================================
            CHAPTER 00:45 - PROJECTS INDEX & DIRECT CHANNELS
           ================================================================ */}
        <section
          id="archive"
          ref={(el) => {
            chapterRefs.current.archive = el
          }}
          data-inview={chapters.archive?.inView ? 'true' : 'false'}
          data-dir={chapters.archive?.dir ?? 'down'}
          className="scroll-chapter relative scroll-mt-8 py-20 sm:py-24"
        >
          <div
            aria-hidden="true"
            className="chapter-divider absolute inset-x-0 top-0 h-px bg-white/12"
          />
          <div className="space-y-16">
            {/* Projects Table */}
            <div className="chapter-item">
              <p className="font-mono text-[10px] tracking-[0.28em] text-muted uppercase">
                TC 00:45 // INDEX & CHANNELS
              </p>
              <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  Projects Index
                </h2>
                <p className="text-sm text-muted">
                  Other tools and experiments built outside Cernia.
                </p>
              </div>

              <div className="mt-6">
                <ProjectsSection />
              </div>
            </div>

            {/* Direct Channels Grid */}
            <div className="chapter-item chapter-delay-1">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                    Direct Channels
                  </h2>
                  <p className="mt-1.5 text-sm text-muted">
                    Fastest reach is Discord - or follow updates across platforms below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={copyDiscordUsername}
                  className="cursor-pointer border border-white/20 px-4 py-2 font-mono text-[11px] tracking-[0.2em] text-ink uppercase transition-colors hover:border-white/55 hover:bg-ink hover:text-canvas"
                >
                  {copiedDiscord ? 'COPIED' : `COPY HANDLE: @${SITE_CONFIG.discord.username}`}
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 border-l border-t border-white/12 sm:grid-cols-2 lg:grid-cols-4">
                {/* Discord Primary Cell */}
                <a
                  href={SITE_CONFIG.discord.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col justify-between border-b border-r border-white/12 bg-panel p-5 transition-colors hover:bg-panel-2"
                >
                  <div className="flex items-center justify-between">
                    <SocialIcon id="discord" className="h-4 w-4 text-ink" />
                    <span className="font-mono text-xs text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink">
                      ↗
                    </span>
                  </div>
                  <div className="mt-8">
                    <p className="font-display text-lg font-semibold text-ink">Discord</p>
                    <p className="mt-0.5 font-mono text-xs text-muted">
                      @{SITE_CONFIG.discord.username}
                    </p>
                  </div>
                </a>

                {/* Dynamic Socials from src/config.ts */}
                {SITE_CONFIG.socials.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex flex-col justify-between border-b border-r border-white/12 bg-panel p-5 transition-colors hover:bg-panel-2"
                  >
                    <div className="flex items-center justify-between">
                      <SocialIcon id={item.id} className="h-4 w-4 text-ink" />
                      <span className="font-mono text-xs text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink">
                        ↗
                      </span>
                    </div>
                    <div className="mt-8">
                      <p className="font-display text-lg font-semibold text-ink">
                        {item.label}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-xs text-muted">
                        {item.handle}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Minimal Editorial Colophon */}
            <footer className="chapter-item chapter-delay-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-6 font-mono text-[10px] tracking-[0.26em] text-muted uppercase">
              <span>C0MPLEX.SITE // LOCAL CRAFT</span>
              <a
                href={SITE_CONFIG.cernia.webUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ink"
              >
                BOT.C0MPLEX.SITE ↗
              </a>
            </footer>
          </div>
        </section>
      </main>

      {/* Fixed Bottom Timecode & Beatmap Scrubber Rail */}
      <TimecodeScrubber
        scrollProgress={scrollProgress}
        scrollDir={scrollDir}
        isScrolling={isScrolling}
        activeChapter={activeChapter}
        onJump={jumpToChapter}
        status={status}
      />
    </div>
  )
}
