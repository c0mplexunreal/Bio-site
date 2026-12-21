import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { SITE_CONFIG } from '../config'
import { canAnimate, gsap } from '../motion'

export function CerniaSpotlight() {
  const { cernia } = SITE_CONFIG
  const slides = cernia.gallery
  const [activeIdx, setActiveIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const slideStageRef = useRef<HTMLDivElement | null>(null)
  const barRef = useRef<HTMLDivElement | null>(null)
  const lightboxRef = useRef<HTMLDivElement | null>(null)
  const dirRef = useRef(1)
  const mountedRef = useRef(false)

  const goSlide = useCallback(
    (nextIdx: number) => {
      setActiveIdx((prev) => {
        const wrapped = (nextIdx + slides.length) % slides.length
        if (wrapped === prev) return prev
        dirRef.current = wrapped > prev ? 1 : -1
        return wrapped
      })
    },
    [slides.length],
  )

  const stepSlide = useCallback(
    (delta: number) => {
      dirRef.current = delta >= 0 ? 1 : -1
      setActiveIdx((prev) => (prev + delta + slides.length) % slides.length)
    },
    [slides.length],
  )

  // Auto-advance progress bar (pauses cleanly on hover or while inspecting in Lightbox)
  useEffect(() => {
    const bar = barRef.current
    if (paused || lightboxOpen || slides.length <= 1) {
      if (bar) {
        gsap.killTweensOf(bar)
        gsap.set(bar, { scaleX: 0 })
      }
      return
    }
    if (bar && canAnimate()) {
      gsap.killTweensOf(bar)
      const tw = gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 5.2,
          ease: 'none',
          transformOrigin: 'left center',
          onComplete: () => {
            dirRef.current = 1
            setActiveIdx((i) => (i + 1) % slides.length)
          },
        },
      )
      return () => {
        tw.kill()
      }
    }
    const timer = window.setTimeout(() => {
      dirRef.current = 1
      setActiveIdx((i) => (i + 1) % slides.length)
    }, 5200)
    return () => window.clearTimeout(timer)
  }, [activeIdx, paused, lightboxOpen, slides.length])

  // Directional editorial wipe + smooth slide reveal (matched % units on all 4 inset edges)
  useLayoutEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true
      return
    }
    const el = slideStageRef.current
    if (!el || !canAnimate()) return
    const sign = dirRef.current
    gsap.killTweensOf(el)
    const fromClip = sign > 0 ? 'inset(0% 0% 0% 10%)' : 'inset(0% 10% 0% 0%)'
    const tw = gsap.fromTo(
      el,
      {
        opacity: 0.28,
        scale: 1.028,
        x: sign * 20,
        clipPath: fromClip,
      },
      {
        opacity: 1,
        scale: 1,
        x: 0,
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.48,
        ease: 'expo.out',
        overwrite: 'auto',
        clearProps: 'clipPath,transform,opacity',
      },
    )
    return () => {
      tw.kill()
    }
  }, [activeIdx])

  // Lightbox entrance & keyboard/wheel isolation so bio chapter deck stays locked while inspecting
  useEffect(() => {
    if (!lightboxOpen) return

    const onKeyCapture = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopImmediatePropagation()
        setLightboxOpen(false)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        e.stopImmediatePropagation()
        stepSlide(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        e.stopImmediatePropagation()
        stepSlide(-1)
      }
    }

    const onWheelCapture = (e: WheelEvent) => {
      e.preventDefault()
      e.stopImmediatePropagation()
    }

    window.addEventListener('keydown', onKeyCapture, true)
    window.addEventListener('wheel', onWheelCapture, { capture: true, passive: false })
    return () => {
      window.removeEventListener('keydown', onKeyCapture, true)
      window.removeEventListener('wheel', onWheelCapture, true)
    }
  }, [lightboxOpen, stepSlide])

  useLayoutEffect(() => {
    if (!lightboxOpen || !canAnimate()) return
    const el = lightboxRef.current
    if (!el) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, scale: 0.96, y: 12 },
        { opacity: 1, scale: 1, y: 0, duration: 0.36, ease: 'expo.out', clearProps: 'transform' },
      )
    }, el)
    return () => ctx.revert()
  }, [lightboxOpen])

  const current = slides[activeIdx]

  return (
    <div className="editorial-glare border border-white/12 bg-panel">
      {/* Top Spread Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3 font-mono text-[10px] tracking-[0.25em] text-muted uppercase sm:px-7">
        <span>TC 00:15 // FEATURED</span>
        <span className="inline-flex items-center gap-2 text-ink">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          LIVE - BOT.C0MPLEX.SITE
        </span>
      </div>

      {/* 12-Column Editorial Spread */}
      <div className="grid lg:grid-cols-12">
        {/* Left 5 Cols: Identity, Description, Specs & Actions */}
        <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5 lg:border-r lg:border-white/10">
          <div>
            <div className="group/logo flex items-center gap-3.5">
              <div className="relative shrink-0">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 rounded-2xl bg-sky-400/15 opacity-0 blur-xl transition-opacity duration-500 group-hover/logo:opacity-100"
                />
                <div className="relative h-14 w-14 rounded-2xl bg-gradient-to-b from-white/25 via-white/10 to-white/[0.03] p-[3px] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.9)]">
                  <div className="relative h-full w-full overflow-hidden rounded-[13px] bg-[#0a0c12]">
                    <img
                      src={cernia.logoPath}
                      alt={cernia.name}
                      loading="eager"
                      className="h-full w-full object-cover grayscale contrast-[1.08] transition-all duration-500 ease-out group-hover/logo:scale-105 group-hover/logo:grayscale-0"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-[13px] ring-1 ring-inset ring-white/15"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  {cernia.name}
                </h2>
                <p className="mt-0.5 font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                  {cernia.tagline}
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              {cernia.description}
            </p>

            {/* 2x2 Spec Grid */}
            <div className="mt-4 grid grid-cols-2 border-l border-t border-white/10">
              {cernia.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="border-b border-r border-white/10 bg-canvas/40 px-3 py-2.5"
                >
                  <p className="font-mono text-[9px] tracking-[0.22em] text-muted uppercase">
                    {spec.label}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-medium text-ink">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <a
              data-bio-magnetic
              href={cernia.webUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 bg-ink px-5 font-mono text-xs font-semibold tracking-[0.18em] text-canvas uppercase transition-opacity hover:opacity-85"
            >
              <span>OPEN STUDIO</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              data-bio-magnetic
              href={cernia.supportServerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 border border-white/20 px-4 font-mono text-xs tracking-[0.18em] text-ink uppercase transition-colors hover:border-white/55"
            >
              <span>SUPPORT</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        {/* Right 7 Cols: High-Craft Real-Screenshot Album Showcase */}
        <div
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          className="flex flex-col justify-between border-t border-white/10 bg-canvas/60 p-4 sm:p-5 lg:col-span-7 lg:border-t-0"
        >
          {/* Showcase Header Controls */}
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
            <span className="flex items-center gap-2">
              <span>ALBUM // {current.code} / 0{slides.length}</span>
              <span className="hidden text-white/25 sm:inline">-</span>
              <span className="hidden text-ink/80 sm:inline">{paused ? 'PAUSED' : 'AUTO'}</span>
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Inspect full screenshot"
                className="flex h-6 cursor-pointer items-center gap-1.5 border border-white/15 bg-panel px-2 text-[9px] tracking-[0.16em] text-muted transition-colors hover:border-white/50 hover:text-ink"
              >
                <svg className="h-3 w-3" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M6 2H2v4M10 2h4v4M6 14H2v-4M10 14h4v-4" />
                </svg>
                <span className="hidden sm:inline">ZOOM</span>
              </button>
              <button
                type="button"
                onClick={() => stepSlide(-1)}
                aria-label="Previous showcase slide"
                className="flex h-6 w-6 cursor-pointer items-center justify-center border border-white/15 bg-panel text-ink transition-colors hover:border-white/50 hover:bg-ink hover:text-canvas"
              >
                &lt;
              </button>
              <button
                type="button"
                onClick={() => stepSlide(1)}
                aria-label="Next showcase slide"
                className="flex h-6 w-6 cursor-pointer items-center justify-center border border-white/15 bg-panel text-ink transition-colors hover:border-white/50 hover:bg-ink hover:text-canvas"
              >
                &gt;
              </button>
            </div>
          </div>

          {/* Browser-Framed High-Res Screenshot Viewport */}
          <div className="group/album relative mt-2.5 overflow-hidden border border-white/15 bg-[#060a12] shadow-[0_20px_50px_-24px_rgba(0,0,0,0.95)]">
            {/* Minimalist Cinema Browser Chrome */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#0b111d] px-3 py-1.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-white/20 transition-colors duration-500 group-hover/album:bg-rose-400/80" />
                <span className="h-2 w-2 rounded-full bg-white/20 transition-colors duration-500 group-hover/album:bg-amber-300/80" />
                <span className="h-2 w-2 rounded-full bg-white/20 transition-colors duration-500 group-hover/album:bg-emerald-400/80" />
              </div>

              <div className="flex min-w-0 items-center gap-1.5 rounded-sm border border-white/8 bg-black/45 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-muted">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400/90" />
                <span className="truncate">{current.route}</span>
              </div>

              <span className="hidden font-mono text-[9px] tracking-[0.2em] text-muted/75 uppercase sm:inline">
                HOVER COLOR
              </span>
            </div>

            {/* Interactive Screenshot Stage */}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Inspect ${current.title} screenshot in fullscreen`}
              className="relative block aspect-[16/10] max-h-[340px] w-full cursor-zoom-in overflow-hidden bg-[#060a12] text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            >
              <div ref={slideStageRef} className="h-full w-full">
                <img
                  src={current.image}
                  alt={`Cernia - ${current.title}`}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover object-top grayscale-[80%] contrast-[1.06] transition-[filter,transform] duration-700 ease-out group-hover/album:scale-[1.02] group-hover/album:grayscale-0 group-hover/album:contrast-100"
                />
              </div>

              {/* Subtle bottom vignette + inspect cue */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/75 via-black/20 to-transparent opacity-80 transition-opacity duration-500 group-hover/album:opacity-100"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 bottom-2 inline-flex items-center gap-1.5 border border-white/20 bg-black/75 px-2 py-0.5 font-mono text-[9px] tracking-[0.18em] text-ink uppercase opacity-0 backdrop-blur-sm transition-all duration-300 group-hover/album:opacity-100"
              >
                CLICK TO EXPAND
              </span>
            </button>

            {/* Auto-Advance Progress Hairline */}
            <div aria-hidden="true" className="h-[2px] w-full bg-white/10">
              <div ref={barRef} className="h-full w-full origin-left bg-ink" />
            </div>
          </div>

          {/* Caption, Feature Pills & Cinematic Filmstrip */}
          <div className="mt-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-sm font-bold tracking-tight text-ink sm:text-base">
                  {current.title}
                </h3>
                <div className="hidden flex-wrap gap-1 sm:flex">
                  {current.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="border border-white/12 bg-panel px-1.5 py-0.5 font-mono text-[9px] tracking-[0.04em] text-ink/80"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <a
                href={current.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase transition-colors hover:text-ink"
              >
                OPEN ROUTE ↗
              </a>
            </div>

            <p className="text-xs leading-snug text-muted">{current.caption}</p>

            {/* Visual Miniature Screenshot Filmstrip */}
            <div className="grid grid-cols-4 gap-2">
              {slides.map((s, idx) => {
                const active = idx === activeIdx
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goSlide(idx)}
                    aria-label={`View ${s.title}`}
                    className={`group/thumb relative aspect-[16/10] cursor-pointer overflow-hidden border text-left transition-all duration-300 ${
                      active
                        ? 'border-white/80 bg-panel ring-1 ring-white/25'
                        : 'border-white/12 bg-panel/60 opacity-65 hover:border-white/40 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={s.image}
                      alt={s.title}
                      loading="eager"
                      decoding="async"
                      className={`h-full w-full object-cover object-top transition-all duration-500 ease-out ${
                        active
                          ? 'scale-[1.02] grayscale-0'
                          : 'grayscale group-hover/thumb:scale-[1.04] group-hover/thumb:grayscale-0'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-black/90 via-black/55 to-transparent"
                    />
                    <span
                      className={`absolute top-1 left-1 px-1 py-0.5 font-mono text-[8px] font-semibold leading-none ${
                        active ? 'bg-ink text-canvas' : 'bg-black/75 text-white/80'
                      }`}
                    >
                      {s.code}
                    </span>
                    <span className="absolute inset-x-1.5 bottom-1 truncate font-mono text-[8px] tracking-[0.04em] text-white/95">
                      {s.title}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Ruler Ticks */}
      <div aria-hidden="true" className="ruler-ticks-x h-2 w-full border-t border-white/10 opacity-65" />

      {/* Fullscreen Lightbox Portal */}
      {lightboxOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Cernia Showcase - ${current.title}`}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/88 p-4 backdrop-blur-md sm:p-8"
          >
            <div
              ref={lightboxRef}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border border-white/20 bg-[#070b13] shadow-[0_32px_100px_rgba(0,0,0,0.95)]"
            >
              {/* Lightbox Chrome Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-white/12 bg-[#0b111d] px-4 py-2.5 font-mono text-[10px] tracking-[0.2em] uppercase">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="text-ink">
                    {current.code} / 0{slides.length}
                  </span>
                  <span className="text-white/25">-</span>
                  <span className="truncate text-muted">{current.route}</span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={current.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hidden border border-white/20 px-2.5 py-1 text-ink transition-colors hover:border-white/60 sm:inline-flex"
                  >
                    OPEN LIVE ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => stepSlide(-1)}
                    aria-label="Previous slide"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center border border-white/15 bg-panel text-ink transition-colors hover:bg-ink hover:text-canvas"
                  >
                    &lt;
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSlide(1)}
                    aria-label="Next slide"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center border border-white/15 bg-panel text-ink transition-colors hover:bg-ink hover:text-canvas"
                  >
                    &gt;
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close fullscreen preview"
                    className="flex h-7 cursor-pointer items-center justify-center border border-white/25 bg-ink px-2.5 font-semibold text-canvas transition-opacity hover:opacity-85"
                  >
                    ESC
                  </button>
                </div>
              </div>

              {/* Full-Color High-DPI Image */}
              <div className="relative flex-1 overflow-auto bg-[#060a12]">
                <img
                  src={current.image}
                  alt={`Cernia - ${current.title}`}
                  className="block h-auto w-full object-contain"
                />
              </div>

              {/* Lightbox Footer Caption */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 bg-[#0b111d] px-4 py-3">
                <div>
                  <p className="font-display text-sm font-bold text-ink">{current.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{current.caption}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {current.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="border border-white/15 bg-black/40 px-2 py-0.5 font-mono text-[10px] text-ink/90"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
