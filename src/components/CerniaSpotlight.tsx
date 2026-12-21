import { SITE_CONFIG } from '../config'

const MODES = [
  '4K 60FPS DOWNLOAD',
  'BROWSER TIMELINE EDITOR',
  'DISCORD <8MB COMPRESS',
] as const

export function CerniaSpotlight() {
  const { cernia } = SITE_CONFIG

  return (
    <div className="border border-white/12 bg-panel">
      {/* Top Spread Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3 font-mono text-[10px] tracking-[0.25em] text-muted uppercase sm:px-7">
        <span>TC 00:15 // FLAGSHIP PROJECT</span>
        <span className="inline-flex items-center gap-2 text-ink">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          PRODUCTION - BOT.C0MPLEX.SITE
        </span>
      </div>

      {/* 12-Column Editorial Spread */}
      <div className="grid lg:grid-cols-12">
        {/* Left 7 Cols: Narrative, Spec Table & Actions */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-white/10">
          <div>
            <div className="group/logo flex items-center gap-4">
              {/* Refined Layered Studio App Icon Badge */}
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

            <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              {cernia.description}
            </p>

            {/* 2x2 Architectural Spec Grid */}
            <div className="mt-7 grid grid-cols-2 border-l border-t border-white/10">
              {cernia.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="border-b border-r border-white/10 bg-canvas/40 px-4 py-3.5"
                >
                  <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
                    {spec.label}
                  </p>
                  <p className="mt-1.5 font-mono text-xs font-medium text-ink sm:text-sm">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={cernia.webUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 bg-ink px-6 font-mono text-xs font-semibold tracking-[0.18em] text-canvas uppercase transition-opacity hover:opacity-85"
            >
              <span>OPEN CERNIA STUDIO</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href={cernia.supportServerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 border border-white/20 px-5 font-mono text-xs tracking-[0.18em] text-ink uppercase transition-colors hover:border-white/55"
            >
              <span>SUPPORT SERVER</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        {/* Right 5 Cols: Pipeline Spec Plate */}
        <div className="flex flex-col justify-between border-t border-white/10 bg-canvas/55 p-6 sm:p-8 lg:col-span-5 lg:border-t-0">
          <div>
            <p className="font-mono text-[10px] tracking-[0.26em] text-muted uppercase">
              01-03 // CORE WORKFLOWS
            </p>
            <ol className="mt-4 divide-y divide-white/10 border-y border-white/10">
              {MODES.map((mode, index) => (
                <li
                  key={mode}
                  className="flex items-center justify-between py-3.5 font-mono text-xs text-ink"
                >
                  <span className="text-muted">0{index + 1}</span>
                  <span className="tracking-[0.14em] uppercase">{mode}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-8">
            <p className="font-mono text-[10px] tracking-[0.26em] text-muted uppercase">
              SUPPORTED PIPELINES
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {cernia.platforms.map((platform) => (
                <span
                  key={platform}
                  className="border border-white/12 bg-panel px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:border-white/35 hover:text-ink"
                >
                  {platform}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Ruler Ticks */}
      <div aria-hidden="true" className="ruler-ticks-x h-2 w-full border-t border-white/10 opacity-65" />
    </div>
  )
}
