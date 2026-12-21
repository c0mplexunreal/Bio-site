import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SITE_CONFIG } from './config'
import { useLanyard, type DiscordStatus } from './hooks/useLanyard'
import { useOsuStats } from './hooks/useOsuStats'
import { bindEditorialGlare, bindMagnetic, canAnimate, gsap, ScrollTrigger } from './motion'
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

export default function App() {
  const [entranceReady, setEntranceReady] = useState(false)
  const [copiedDiscord, setCopiedDiscord] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [scrollDir, setScrollDir] = useState<'down' | 'up'>('down')
  const [isScrolling, setIsScrolling] = useState(false)
  const [activeChapter, setActiveChapter] = useState('intro')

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

  // Continuous magnetic buttons + optical silver glare on dark editorial panels
  useEffect(() => {
    const root = mainRef.current
    if (!root || !canAnimate()) return
    const cleanups: (() => void)[] = []
    root.querySelectorAll<HTMLElement>('[data-bio-magnetic]').forEach((el) => {
      cleanups.push(bindMagnetic(el, 6))
    })
    root.querySelectorAll<HTMLElement>('.editorial-glare').forEach((el) => {
      cleanups.push(bindEditorialGlare(el))
    })
    return () => cleanups.forEach((fn) => fn())
  }, [])

  // GSAP ScrollTrigger Choreography for all chapters (bidirectional scroll up & down)
  useLayoutEffect(() => {
    const root = mainRef.current
    if (!root || !canAnimate()) return

    const ctx = gsap.context(() => {
      // Smooth portrait scrub parallax tied to intro scroll
      if (portraitParallaxRef.current && chapterRefs.current.intro) {
        gsap.fromTo(
          portraitParallaxRef.current,
          { yPercent: -2 },
          {
            yPercent: 9,
            ease: 'none',
            scrollTrigger: {
              trigger: chapterRefs.current.intro,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.85,
            },
          },
        )
      }

      // Bidirectional chapter choreography
      ;['cernia', 'osu', 'archive'].forEach((id) => {
        const sec = chapterRefs.current[id]
        if (!sec) return

        const divider = sec.querySelector<HTMLElement>('[data-gs-divider]')
        if (divider) {
          gsap.fromTo(
            divider,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.78,
              ease: 'expo.out',
              transformOrigin: 'left center',
              scrollTrigger: {
                trigger: sec,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
              },
            },
          )
        }

        const blocks = sec.querySelectorAll<HTMLElement>('[data-gs-reveal]')
        if (blocks.length > 0) {
          gsap.fromTo(
            blocks,
            { opacity: 0, y: 32, scale: 0.985 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.68,
              stagger: 0.09,
              ease: 'expo.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: sec,
                start: 'top 86%',
                toggleActions: 'play none none reverse',
              },
            },
          )
        }

        const chips = sec.querySelectorAll<HTMLElement>('[data-gs-stagger]')
        if (chips.length > 0) {
          gsap.fromTo(
            chips,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.48,
              stagger: 0.032,
              ease: 'expo.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: sec,
                start: 'top 80%',
                toggleActions: 'play none none reverse',
              },
            },
          )
        }
      })

      ScrollTrigger.refresh()
    }, root)

    return () => ctx.revert()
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
                  data-bio-magnetic
                  onClick={() => jumpToChapter('cernia')}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 bg-ink px-6 font-mono text-xs font-semibold tracking-[0.18em] text-canvas uppercase transition-opacity hover:opacity-85"
                >
                  <span>EXPLORE CERNIA</span>
                  <span aria-hidden="true">↓</span>
                </button>
                <button
                  type="button"
                  data-bio-magnetic
                  onClick={() => jumpToChapter('osu')}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 border border-white/20 px-6 font-mono text-xs tracking-[0.18em] text-ink uppercase transition-colors hover:border-white/55"
                >
                  <span>OSU! PROFILE</span>
                </button>
              </div>

              <p
                className="hero-stagger mt-6 font-mono text-[10px] tracking-[0.25em] text-muted/65 uppercase"
                style={{ transitionDelay: '380ms' }}
              >
                + CLICK ANYWHERE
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
          className="relative scroll-mt-8 py-20 sm:py-24"
        >
          <div
            data-gs-divider
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-white/12"
          />
          <div data-gs-reveal>
            <CerniaSpotlight />
          </div>
        </section>

        {/* ================================================================
            CHAPTER 00:30 - FULL-WIDTH OSU! TELEMETRY
           ================================================================ */}
        <section
          id="osu"
          ref={(el) => {
            chapterRefs.current.osu = el
          }}
          className="relative scroll-mt-8 py-20 sm:py-24"
        >
          <div
            data-gs-divider
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-white/12"
          />
          <div data-gs-reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.28em] text-muted uppercase">
                TC 00:30 // OSU!
              </p>
              <h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
                osu!standard
              </h2>
            </div>
            <p className="max-w-md text-sm text-muted">
              Live player profile &amp; stats.
            </p>
          </div>

          <div data-gs-reveal className="mt-10">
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
          className="relative scroll-mt-8 py-20 sm:py-24"
        >
          <div
            data-gs-divider
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-white/12"
          />
          <div className="space-y-16">
            {/* Projects Table */}
            <div data-gs-reveal>
              <p className="font-mono text-[10px] tracking-[0.28em] text-muted uppercase">
                TC 00:45 // ARCHIVE &amp; LINKS
              </p>
              <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  Projects
                </h2>
                <p className="text-sm text-muted">Other builds.</p>
              </div>

              <div className="mt-6">
                <ProjectsSection />
              </div>
            </div>

            {/* Direct Channels Grid */}
            <div data-gs-reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                    Links
                  </h2>
                  <p className="mt-1.5 text-sm text-muted">
                    Find me on Discord or socials below.
                  </p>
                </div>

                <button
                  type="button"
                  data-bio-magnetic
                  onClick={copyDiscordUsername}
                  className="cursor-pointer border border-white/20 px-4 py-2 font-mono text-[11px] tracking-[0.2em] text-ink uppercase transition-colors hover:border-white/55 hover:bg-ink hover:text-canvas"
                >
                  {copiedDiscord ? 'COPIED' : `COPY HANDLE: @${SITE_CONFIG.discord.username}`}
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 border-l border-t border-white/12 sm:grid-cols-2 lg:grid-cols-4">
                {/* Discord Primary Cell */}
                <a
                  data-gs-stagger
                  href={SITE_CONFIG.discord.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-glare group flex flex-col justify-between border-b border-r border-white/12 bg-panel p-5 transition-colors hover:bg-panel-2"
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
                    data-gs-stagger
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="editorial-glare group flex flex-col justify-between border-b border-r border-white/12 bg-panel p-5 transition-colors hover:bg-panel-2"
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
            <footer data-gs-reveal className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-6 font-mono text-[10px] tracking-[0.26em] text-muted uppercase">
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
