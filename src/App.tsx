import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SITE_CONFIG } from './config'
import { useLanyard, type DiscordStatus } from './hooks/useLanyard'
import { useOsuStats } from './hooks/useOsuStats'
import { bindEditorialGlare, bindMagnetic, canAnimate, gsap } from './motion'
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

const CHAPTERS = [
  { id: 'intro', tc: '00:00', num: '00', label: 'INTRO' },
  { id: 'cernia', tc: '00:15', num: '15', label: 'CERNIA' },
  { id: 'osu', tc: '00:30', num: '30', label: 'OSU!' },
  { id: 'archive', tc: '00:45', num: '45', label: 'ARCHIVE' },
] as const

export default function App() {
  const [entranceReady, setEntranceReady] = useState(false)
  const [copiedDiscord, setCopiedDiscord] = useState(false)
  const [chapterIdx, setChapterIdx] = useState(0)
  const [transitionDir, setTransitionDir] = useState<'down' | 'up'>('down')
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [pulseSeq, setPulseSeq] = useState(0)
  const [scrubberProgress, setScrubberProgress] = useState(0)

  const stageRef = useRef<HTMLDivElement | null>(null)
  const activeScrollRef = useRef<HTMLDivElement | null>(null)
  const flashStampRef = useRef<HTMLDivElement | null>(null)
  const progressObjRef = useRef({ p: 0 })
  const lockRef = useRef(false)
  const chapterIdxRef = useRef(0)
  const touchStartYRef = useRef<number | null>(null)

  chapterIdxRef.current = chapterIdx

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

  const goToChapter = useCallback((nextIdx: number) => {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, nextIdx))
    const cur = chapterIdxRef.current
    if (clamped === cur || lockRef.current) return

    const dir: 'down' | 'up' = clamped > cur ? 'down' : 'up'
    setTransitionDir(dir)
    setPulseSeq((n) => n + 1)

    const targetProgress = clamped / (CHAPTERS.length - 1)
    gsap.to(progressObjRef.current, {
      p: targetProgress,
      duration: 0.72,
      ease: 'expo.out',
      overwrite: 'auto',
      onUpdate: () => setScrubberProgress(progressObjRef.current.p),
    })

    if (!canAnimate()) {
      setChapterIdx(clamped)
      return
    }

    lockRef.current = true
    setIsTransitioning(true)

    const stage = stageRef.current
    const stamp = flashStampRef.current

    if (stamp) {
      stamp.textContent = CHAPTERS[clamped].tc
      gsap.fromTo(
        stamp,
        { opacity: 0, scale: 0.86, y: dir === 'down' ? 40 : -40 },
        {
          opacity: 0.14,
          scale: 1,
          y: 0,
          duration: 0.28,
          ease: 'expo.out',
          onComplete: () => {
            gsap.to(stamp, { opacity: 0, scale: 1.08, duration: 0.44, ease: 'power2.in' })
          },
        },
      )
    }

    if (stage) {
      gsap.to(stage, {
        opacity: 0,
        yPercent: dir === 'down' ? -9 : 9,
        scale: 0.94,
        rotateX: dir === 'down' ? 5 : -5,
        duration: 0.3,
        ease: 'power3.in',
        onComplete: () => {
          setChapterIdx(clamped)
          window.setTimeout(() => {
            lockRef.current = false
            setIsTransitioning(false)
          }, 420)
        },
      })
    } else {
      setChapterIdx(clamped)
      window.setTimeout(() => {
        lockRef.current = false
        setIsTransitioning(false)
      }, 420)
    }
  }, [])

  const jumpToChapterById = useCallback(
    (id: string) => {
      const idx = CHAPTERS.findIndex((c) => c.id === id)
      if (idx >= 0) goToChapter(idx)
    },
    [goToChapter],
  )

  // Wheel, Keyboard & Touch-Swipe Chapter Paging (respects internal chapter scroll on short screens)
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (lockRef.current) {
        e.preventDefault()
        return
      }
      if (Math.abs(e.deltaY) < 16) return

      const scroller = activeScrollRef.current
      if (scroller) {
        const atTop = scroller.scrollTop <= 4
        const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4
        if (e.deltaY > 0 && !atBottom) return
        if (e.deltaY < 0 && !atTop) return
      }

      if (e.deltaY > 0 && chapterIdxRef.current < CHAPTERS.length - 1) {
        e.preventDefault()
        goToChapter(chapterIdxRef.current + 1)
      } else if (e.deltaY < 0 && chapterIdxRef.current > 0) {
        e.preventDefault()
        goToChapter(chapterIdxRef.current - 1)
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        goToChapter(chapterIdxRef.current + 1)
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        goToChapter(chapterIdxRef.current - 1)
      } else if (e.key === 'Home') {
        e.preventDefault()
        goToChapter(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        goToChapter(CHAPTERS.length - 1)
      }
    }

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null
    }

    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null || lockRef.current) return
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current
      const deltaY = touchStartYRef.current - endY
      touchStartYRef.current = null
      if (Math.abs(deltaY) < 48) return

      const scroller = activeScrollRef.current
      if (scroller) {
        const atTop = scroller.scrollTop <= 4
        const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4
        if (deltaY > 0 && !atBottom) return
        if (deltaY < 0 && !atTop) return
      }

      if (deltaY > 0) goToChapter(chapterIdxRef.current + 1)
      else goToChapter(chapterIdxRef.current - 1)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [goToChapter])

  // High-impact GSAP Entrance Choreography + Magnetic + Optical Glare on every Chapter switch
  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    if (activeScrollRef.current) {
      activeScrollRef.current.scrollTop = 0
    }

    const cleanups: (() => void)[] = []
    stage.querySelectorAll<HTMLElement>('[data-bio-magnetic]').forEach((el) => {
      cleanups.push(bindMagnetic(el, 7))
    })
    stage.querySelectorAll<HTMLElement>('.editorial-glare').forEach((el) => {
      cleanups.push(bindEditorialGlare(el))
    })

    if (!canAnimate() || (chapterIdx === 0 && !entranceReady)) {
      gsap.set(stage, { opacity: 1, yPercent: 0, scale: 1, rotateX: 0 })
      return () => cleanups.forEach((fn) => fn())
    }

    const sign = transitionDir === 'down' ? 1 : -1
    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage,
        {
          opacity: 0,
          yPercent: sign * 9,
          scale: 0.95,
          rotateX: sign * -5,
        },
        {
          opacity: 1,
          yPercent: 0,
          scale: 1,
          rotateX: 0,
          duration: 0.62,
          ease: 'expo.out',
          clearProps: 'transform',
        },
      )

      const dividers = stage.querySelectorAll<HTMLElement>('[data-ch-divider]')
      if (dividers.length > 0) {
        gsap.fromTo(
          dividers,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.78,
            ease: 'expo.out',
            transformOrigin: 'left center',
          },
        )
      }

      const masks = stage.querySelectorAll<HTMLElement>('[data-ch-mask]')
      if (masks.length > 0) {
        gsap.fromTo(
          masks,
          {
            clipPath: sign > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
            y: sign * 28,
            opacity: 0.25,
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            opacity: 1,
            duration: 0.78,
            stagger: 0.08,
            ease: 'expo.out',
            clearProps: 'clipPath,transform',
          },
        )
      }

      const items = stage.querySelectorAll<HTMLElement>('[data-ch-item]')
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { opacity: 0, y: sign * 40, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.68,
            stagger: 0.065,
            ease: 'expo.out',
            clearProps: 'transform',
          },
        )
      }

      const staggers = stage.querySelectorAll<HTMLElement>('[data-gs-stagger]')
      if (staggers.length > 0) {
        gsap.fromTo(
          staggers,
          { opacity: 0, y: sign * 22, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.52,
            delay: 0.12,
            stagger: 0.036,
            ease: 'expo.out',
            clearProps: 'transform',
          },
        )
      }
    }, stage)

    return () => {
      ctx.revert()
      cleanups.forEach((fn) => fn())
    }
  }, [chapterIdx, entranceReady, transitionDir])

  const status: DiscordStatus = lanyard?.discord_status ?? 'offline'
  const activeChapterObj = CHAPTERS[chapterIdx]

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-canvas text-ink">
      {/* Cinema Timecode Shutter Entrance Curtain */}
      <IntroCurtain onRevealStart={() => setEntranceReady(true)} />

      {/* Interactive Beatmap + Timeline Background Canvas */}
      <BeatmapField
        audioActive={Boolean(lanyard?.listening_to_spotify)}
        progress={scrubberProgress}
        pulseSeq={pulseSeq}
        pulseDir={transitionDir}
      />

      {/* Giant Ghost Timecode Stamp Flashing Briefly on Chapter Transition */}
      <div
        ref={flashStampRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center font-display text-[24vw] font-bold tracking-[-0.06em] text-ink opacity-0 select-none"
      >
        00:00
      </div>

      {/* Right-Edge Vertical Cinema Chapter Reel Indicator (Desktop) */}
      <aside
        aria-label="Chapter indicator"
        className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
      >
        {CHAPTERS.map((ch, idx) => {
          const active = idx === chapterIdx
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => goToChapter(idx)}
              className="group flex cursor-pointer items-center gap-2.5 py-0.5 font-mono text-[10px] tracking-[0.22em] uppercase"
            >
              <span
                className={`transition-all duration-300 ${
                  active
                    ? 'translate-x-0 text-ink opacity-100'
                    : 'translate-x-1 text-muted opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                }`}
              >
                {ch.num}
              </span>
              <span
                className={`block transition-all duration-300 ${
                  active
                    ? 'h-6 w-[3px] bg-ink shadow-[0_0_12px_rgba(244,244,246,0.65)]'
                    : 'h-3 w-[2px] bg-white/20 group-hover:h-4 group-hover:bg-white/60'
                }`}
              />
            </button>
          )
        })}
      </aside>

      {/* FULL-VIEWPORT PAGED CHAPTER STAGE */}
      <div
        className="relative z-10 h-[calc(100dvh-3rem)] w-full"
        style={{ perspective: '1200px' }}
      >
        <div
          ref={stageRef}
          className="h-full w-full will-change-transform"
        >
          <div
            ref={activeScrollRef}
            className="flex h-full w-full flex-col overflow-x-hidden overflow-y-auto px-5 py-6 sm:px-8 sm:py-8"
          >
            <main className="mx-auto my-auto w-full max-w-6xl">
              {/* ================================================================
                  CHAPTER 0 - 00:00 INTRO (MAGAZINE COVER SPREAD)
                 ================================================================ */}
              {chapterIdx === 0 && (
                <section id="intro" className="w-full py-2">
                  <div className="relative pb-3">
                    <div
                      data-ch-item
                      className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.26em] text-muted uppercase"
                    >
                      <span>TC 00:00 // PERSONAL DOSSIER</span>
                      <span>
                        {SITE_CONFIG.profile.location} // {SITE_CONFIG.osu.modeLabel.toUpperCase()}
                      </span>
                    </div>
                    <div
                      data-ch-divider
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-px bg-white/14"
                    />
                  </div>

                  <div className="mt-8 grid items-center gap-8 lg:mt-10 lg:grid-cols-12 lg:gap-12">
                    <div className="lg:col-span-7">
                      <p
                        data-ch-item
                        className="font-mono text-xs tracking-[0.22em] text-muted uppercase"
                      >
                        {SITE_CONFIG.profile.role}
                      </p>

                      <KineticTitle
                        text={SITE_CONFIG.profile.displayName}
                        ready={entranceReady}
                      />

                      <p
                        data-ch-item
                        className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
                      >
                        {SITE_CONFIG.profile.bio}
                      </p>

                      <div data-ch-item className="mt-6">
                        <DiscordRpcCard
                          lanyard={lanyard}
                          connected={lanyardConnected}
                          copied={copiedDiscord}
                          onCopyHandle={copyDiscordUsername}
                        />
                      </div>

                      <div data-ch-item className="mt-7 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          data-bio-magnetic
                          onClick={() => goToChapter(1)}
                          className="inline-flex h-11 cursor-pointer items-center gap-2 bg-ink px-6 font-mono text-xs font-semibold tracking-[0.18em] text-canvas uppercase transition-opacity hover:opacity-85"
                        >
                          <span>EXPLORE CERNIA</span>
                          <span aria-hidden="true">↓</span>
                        </button>
                        <button
                          type="button"
                          data-bio-magnetic
                          onClick={() => goToChapter(2)}
                          className="inline-flex h-11 cursor-pointer items-center gap-2 border border-white/20 px-6 font-mono text-xs tracking-[0.18em] text-ink uppercase transition-colors hover:border-white/55"
                        >
                          <span>OSU! PROFILE</span>
                        </button>
                      </div>

                      <p
                        data-ch-item
                        className="mt-5 font-mono text-[10px] tracking-[0.25em] text-muted/65 uppercase"
                      >
                        SCROLL OR USE ↑ ↓ TO SWITCH CHAPTERS
                      </p>
                    </div>

                    <div className="lg:col-span-5">
                      <div data-ch-mask>
                        <MangaShutterFrame
                          src={SITE_CONFIG.artwork.portrait}
                          alt="c0mplex featured portrait"
                          frameLabel={SITE_CONFIG.artwork.frameLabel}
                          frameMeta={SITE_CONFIG.artwork.frameMeta}
                          className="mx-auto max-w-xs sm:max-w-sm lg:max-w-none"
                        />
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* ================================================================
                  CHAPTER 1 - 00:15 CERNIA FEATURE SPREAD
                 ================================================================ */}
              {chapterIdx === 1 && (
                <section id="cernia" className="w-full py-2">
                  <div className="relative mb-6 pb-3">
                    <div
                      data-ch-item
                      className="flex items-center justify-between font-mono text-[10px] tracking-[0.26em] text-muted uppercase"
                    >
                      <span>CHAPTER 02 // TC 00:15</span>
                      <button
                        type="button"
                        onClick={() => goToChapter(2)}
                        className="cursor-pointer text-ink hover:underline"
                      >
                        NEXT: OSU! ↓
                      </button>
                    </div>
                    <div
                      data-ch-divider
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-px bg-white/14"
                    />
                  </div>

                  <div data-ch-mask>
                    <CerniaSpotlight />
                  </div>
                </section>
              )}

              {/* ================================================================
                  CHAPTER 2 - 00:30 OSU! TELEMETRY
                 ================================================================ */}
              {chapterIdx === 2 && (
                <section id="osu" className="w-full py-2">
                  <div className="relative mb-6 pb-3">
                    <div
                      data-ch-item
                      className="flex flex-wrap items-end justify-between gap-4"
                    >
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.28em] text-muted uppercase">
                          CHAPTER 03 // TC 00:30
                        </p>
                        <h2 className="mt-1.5 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
                          osu!standard
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => goToChapter(3)}
                        className="cursor-pointer font-mono text-[10px] tracking-[0.24em] text-ink uppercase hover:underline"
                      >
                        NEXT: ARCHIVE ↓
                      </button>
                    </div>
                    <div
                      data-ch-divider
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-px bg-white/14"
                    />
                  </div>

                  <div data-ch-mask>
                    <OsuCard profile={osuProfile} active={chapterIdx === 2} />
                  </div>
                </section>
              )}

              {/* ================================================================
                  CHAPTER 3 - 00:45 PROJECTS & LINKS
                 ================================================================ */}
              {chapterIdx === 3 && (
                <section id="archive" className="w-full space-y-10 py-2">
                  <div data-ch-item>
                    <div className="relative pb-3">
                      <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                          <p className="font-mono text-[10px] tracking-[0.28em] text-muted uppercase">
                            CHAPTER 04 // TC 00:45
                          </p>
                          <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                            Projects
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => goToChapter(0)}
                          className="cursor-pointer font-mono text-[10px] tracking-[0.24em] text-muted uppercase hover:text-ink"
                        >
                          BACK TO TOP ↑
                        </button>
                      </div>
                      <div
                        data-ch-divider
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-px bg-white/14"
                      />
                    </div>

                    <div className="mt-5">
                      <ProjectsSection />
                    </div>
                  </div>

                  <div data-ch-item>
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                          Links
                        </h2>
                        <p className="mt-1 text-sm text-muted">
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

                    <div className="mt-5 grid grid-cols-1 border-l border-t border-white/12 sm:grid-cols-2 lg:grid-cols-4">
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
                        <div className="mt-7">
                          <p className="font-display text-lg font-semibold text-ink">Discord</p>
                          <p className="mt-0.5 font-mono text-xs text-muted">
                            @{SITE_CONFIG.discord.username}
                          </p>
                        </div>
                      </a>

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
                          <div className="mt-7">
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

                  <footer
                    data-ch-item
                    className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-5 font-mono text-[10px] tracking-[0.26em] text-muted uppercase"
                  >
                    <span>C0MPLEX.SITE // PERSONAL DOSSIER</span>
                    <a
                      href={SITE_CONFIG.cernia.webUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="transition-colors hover:text-ink"
                    >
                      BOT.C0MPLEX.SITE ↗
                    </a>
                  </footer>
                </section>
              )}
            </main>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Timecode & Beatmap Scrubber Rail */}
      <TimecodeScrubber
        scrollProgress={scrubberProgress}
        scrollDir={transitionDir}
        isScrolling={isTransitioning}
        activeChapter={activeChapterObj.id}
        onJump={jumpToChapterById}
        status={status}
      />
    </div>
  )
}
