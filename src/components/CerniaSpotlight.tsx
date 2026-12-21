import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SITE_CONFIG } from '../config'
import { canAnimate, gsap } from '../motion'

function SlideArtwork({ id }: { id: string }) {
  if (id === 'studio') {
    return (
      <div className="flex h-full w-full gap-2.5 bg-[#070d17] p-3.5 font-mono text-[9px] text-slate-300">
        <div className="flex w-16 shrink-0 flex-col justify-between rounded border border-sky-400/20 bg-[#0c1524] p-2">
          <div className="space-y-1.5">
            <div className="h-2 w-10 rounded-xs bg-sky-400/70" />
            <div className="h-1.5 w-full rounded-xs bg-sky-400/25" />
            <div className="h-1.5 w-9 rounded-xs bg-white/10" />
            <div className="h-1.5 w-11 rounded-xs bg-white/10" />
            <div className="h-1.5 w-8 rounded-xs bg-white/10" />
          </div>
          <div className="h-1.5 w-10 rounded-xs bg-white/15" />
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex-1 rounded border border-sky-400/25 bg-[#0c1524] p-2.5">
            <div className="flex items-center gap-1.5 text-[8px] text-sky-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>ONLINE // STUDIO</span>
            </div>
            <div className="mt-2 h-2.5 w-3/4 rounded-xs bg-white/85" />
            <div className="mt-1.5 h-1.5 w-1/2 rounded-xs bg-white/25" />
            <div className="mt-3 flex gap-1.5">
              <span className="rounded bg-blue-600 px-2 py-0.5 text-[8px] font-semibold text-white">DOWNLOAD</span>
              <span className="rounded border border-white/15 px-2 py-0.5 text-[8px] text-slate-300">EDIT</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {['01 DL', '02 EDIT', '03 KIT'].map((label) => (
              <div
                key={label}
                className="rounded border border-white/10 bg-[#0c1524] px-2 py-1.5 text-[8px] text-sky-300"
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (id === 'download') {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#070d17] p-3.5 font-mono text-[9px]">
        <div className="flex items-center justify-between rounded border border-sky-400/35 bg-[#0c1524] px-2.5 py-1.5 text-slate-300">
          <span className="truncate text-[8px] text-sky-300">https://youtu.be/4k-60fps...</span>
          <span className="rounded bg-sky-400/20 px-1.5 py-0.5 text-[8px] text-sky-300">4K</span>
        </div>

        <div className="relative my-2 flex flex-1 items-center gap-3 overflow-hidden rounded border border-sky-400/30 bg-[#0c1524] p-2.5">
          <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded border border-sky-400/40 bg-gradient-to-br from-sky-500/25 via-blue-700/20 to-slate-950">
            <span className="absolute top-1 left-1 h-2 w-2 border-t border-l border-sky-300" />
            <span className="absolute right-1 bottom-1 h-2 w-2 border-r border-b border-sky-300" />
            <span className="absolute inset-0 flex items-center justify-center text-[8px] tracking-widest text-sky-200">
              SCAN
            </span>
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="h-2 w-4/5 rounded-xs bg-white/80" />
            <div className="flex flex-wrap gap-1">
              <span className="rounded bg-sky-400/20 px-1.5 py-0.5 text-[8px] text-sky-300">2160p</span>
              <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-[8px] text-emerald-300">60 FPS</span>
              <span className="rounded bg-white/10 px-1.5 py-0.5 text-[8px] text-slate-300">MP4</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 text-[8px] text-slate-400">
          {['YouTube', 'TikTok', 'IG', 'X', 'Spotify', 'Pixiv'].map((p) => (
            <span key={p} className="rounded border border-white/10 bg-[#0c1524] px-1.5 py-0.5">
              {p}
            </span>
          ))}
        </div>
      </div>
    )
  }

  if (id === 'editor') {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#070d17] p-3.5 font-mono text-[9px]">
        <div className="flex flex-1 items-center justify-center gap-4 rounded border border-white/10 bg-[#040812] p-2.5">
          <div className="relative h-24 w-14 overflow-hidden rounded border-2 border-sky-400 bg-gradient-to-b from-sky-400/30 via-indigo-500/20 to-slate-900">
            <div className="absolute inset-y-0 left-1/3 w-px bg-white/35" />
            <div className="absolute inset-y-0 left-2/3 w-px bg-white/35" />
            <div className="absolute inset-x-0 top-1/3 h-px bg-white/35" />
            <div className="absolute inset-x-0 top-2/3 h-px bg-white/35" />
            <span className="absolute inset-x-1 bottom-1.5 rounded bg-black/70 py-0.5 text-center text-[7px] font-bold text-white">
              9:16
            </span>
          </div>
          <div className="space-y-1.5 text-[8px]">
            <span className="inline-block rounded border border-sky-400/40 bg-sky-400/15 px-2 py-0.5 text-sky-300">
              DRAG CROP 50/50
            </span>
            <div className="flex gap-1">
              <span className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">TONE</span>
              <span className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">FADE</span>
              <span className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">SNAP</span>
            </div>
            <div className="text-slate-400">00:02.4 - 00:14.8</div>
          </div>
        </div>

        <div className="mt-2 space-y-1">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div className="absolute inset-y-0 left-[18%] w-[56%] rounded-full bg-sky-400/80" />
            <div className="absolute inset-y-0 left-[44%] w-0.5 bg-white" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-2 bg-[#070d17] p-3.5 font-mono text-[9px]">
      <div className="flex flex-col justify-between rounded border border-sky-400/25 bg-[#0c1524] p-2.5">
        <span className="text-sky-300">EMOJI</span>
        <span className="text-[8px] text-slate-400">128px · &lt;=256 KB</span>
      </div>
      <div className="flex flex-col justify-between rounded border border-emerald-400/25 bg-[#0c1524] p-2.5">
        <span className="text-emerald-300">STICKER APNG</span>
        <span className="text-[8px] text-slate-400">320px · &lt;=512 KB</span>
      </div>
      <div className="flex flex-col justify-between rounded border border-amber-400/25 bg-[#0c1524] p-2.5">
        <span className="text-amber-300">VISUALIZER</span>
        <span className="text-[8px] text-slate-400">Wave / Bars MP4</span>
      </div>
      <div className="flex flex-col justify-between rounded border border-white/15 bg-[#0c1524] p-2.5">
        <span className="text-white">IMAGE TOOLS</span>
        <span className="text-[8px] text-slate-400">EXIF · Collage</span>
      </div>
    </div>
  )
}

export function CerniaSpotlight() {
  const { cernia } = SITE_CONFIG
  const slides = cernia.gallery
  const [activeIdx, setActiveIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})
  const slideStageRef = useRef<HTMLDivElement | null>(null)
  const barRef = useRef<HTMLDivElement | null>(null)
  const dirRef = useRef(1)

  const goSlide = (nextIdx: number) => {
    const wrapped = (nextIdx + slides.length) % slides.length
    if (wrapped === activeIdx) return
    dirRef.current = nextIdx > activeIdx ? 1 : -1
    setActiveIdx(wrapped)
  }

  // Smooth GSAP slide & progress bar auto-advance (pauses cleanly on hover)
  useEffect(() => {
    if (paused || slides.length <= 1) return
    const bar = barRef.current
    if (bar && canAnimate()) {
      const tw = gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 4.5,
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
    }, 4500)
    return () => window.clearTimeout(timer)
  }, [activeIdx, paused, slides.length])

  useLayoutEffect(() => {
    const el = slideStageRef.current
    if (!el || !canAnimate()) return
    const sign = dirRef.current
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          opacity: 0,
          x: sign * 28,
          clipPath: sign > 0 ? 'inset(0 0 0 12%)' : 'inset(0 12% 0 0)',
        },
        {
          opacity: 1,
          x: 0,
          clipPath: 'inset(0 0 0 0%)',
          duration: 0.48,
          ease: 'expo.out',
          clearProps: 'clipPath,transform',
        },
      )
    }, el)
    return () => ctx.revert()
  }, [activeIdx])

  const current = slides[activeIdx]
  const hasRealImg = Boolean(current.image) && !failedImages[current.id]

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
        {/* Left 6 Cols: Identity, Description, Specs & Actions */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-white/10">
          <div>
            <div className="group/logo flex items-center gap-4">
              <div className="relative shrink-0">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 rounded-2xl bg-sky-400/15 opacity-0 blur-xl transition-opacity duration-500 group-hover/logo:opacity-100"
                />
                <div className="relative h-16 w-16 rounded-2xl bg-gradient-to-b from-white/25 via-white/10 to-white/[0.03] p-[3px] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.9)]">
                  <div className="relative h-full w-full overflow-hidden rounded-[13px] bg-[#0a0c12]">
                    <img
                      src={cernia.logoPath}
                      alt={cernia.name}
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
                <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
                  {cernia.name}
                </h2>
                <p className="mt-1 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
                  {cernia.tagline}
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
              {cernia.description}
            </p>

            {/* 2x2 Spec Grid */}
            <div className="mt-6 grid grid-cols-2 border-l border-t border-white/10">
              {cernia.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="border-b border-r border-white/10 bg-canvas/40 px-4 py-3"
                >
                  <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
                    {spec.label}
                  </p>
                  <p className="mt-1 font-mono text-xs font-medium text-ink sm:text-sm">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              data-bio-magnetic
              href={cernia.webUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 bg-ink px-6 font-mono text-xs font-semibold tracking-[0.18em] text-canvas uppercase transition-opacity hover:opacity-85"
            >
              <span>OPEN STUDIO</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              data-bio-magnetic
              href={cernia.supportServerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 border border-white/20 px-5 font-mono text-xs tracking-[0.18em] text-ink uppercase transition-colors hover:border-white/55"
            >
              <span>SUPPORT</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        {/* Right 6 Cols: Interactive Cernia Album Showcase */}
        <div
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          className="flex flex-col justify-between border-t border-white/10 bg-canvas/55 p-6 sm:p-8 lg:col-span-6 lg:border-t-0"
        >
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.24em] text-muted uppercase">
            <span>
              SHOWCASE // {current.code} / 0{slides.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => goSlide(activeIdx - 1)}
                aria-label="Previous showcase slide"
                className="flex h-7 w-7 cursor-pointer items-center justify-center border border-white/15 bg-panel text-ink transition-colors hover:border-white/50 hover:bg-ink hover:text-canvas"
              >
                &lt;
              </button>
              <button
                type="button"
                onClick={() => goSlide(activeIdx + 1)}
                aria-label="Next showcase slide"
                className="flex h-7 w-7 cursor-pointer items-center justify-center border border-white/15 bg-panel text-ink transition-colors hover:border-white/50 hover:bg-ink hover:text-canvas"
              >
                &gt;
              </button>
            </div>
          </div>

          {/* Showcase Frame Viewport */}
          <div className="group/album relative mt-4 overflow-hidden border border-white/12 bg-panel">
            <div ref={slideStageRef} className="aspect-[16/10] w-full overflow-hidden">
              {hasRealImg ? (
                <img
                  src={current.image}
                  alt={current.title}
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [current.id]: true }))
                  }
                  className="h-full w-full object-cover grayscale transition-all duration-500 ease-out group-hover/album:scale-[1.03] group-hover/album:grayscale-0"
                />
              ) : (
                <div className="h-full w-full grayscale transition-all duration-500 ease-out group-hover/album:grayscale-0">
                  <SlideArtwork id={current.id} />
                </div>
              )}
            </div>

            {/* Auto-advance progress hairline */}
            <div aria-hidden="true" className="h-[2px] w-full bg-white/10">
              <div ref={barRef} className="h-full w-full origin-left bg-ink" />
            </div>
          </div>

          {/* Caption + Slide Selector Strip */}
          <div className="mt-4 space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-base font-bold text-ink">{current.title}</h3>
              <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                {paused ? 'PAUSED' : 'AUTO'}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted">{current.caption}</p>

            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {slides.map((s, idx) => {
                const active = idx === activeIdx
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goSlide(idx)}
                    className={`cursor-pointer border px-2 py-1.5 text-left font-mono text-[10px] transition-colors ${
                      active
                        ? 'border-white/55 bg-ink font-semibold text-canvas'
                        : 'border-white/12 bg-panel text-muted hover:border-white/35 hover:text-ink'
                    }`}
                  >
                    <span className="block">{s.code}</span>
                    <span className="mt-0.5 block truncate text-[9px] opacity-80">{s.title}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Ruler Ticks */}
      <div aria-hidden="true" className="ruler-ticks-x h-2 w-full border-t border-white/10 opacity-65" />
    </div>
  )
}
