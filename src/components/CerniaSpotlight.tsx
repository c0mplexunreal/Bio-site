import { SITE_CONFIG } from '../config'

export function CerniaSpotlight() {
  const { cernia } = SITE_CONFIG

  return (
    <div className="editorial-glare border border-white/12 bg-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3 font-mono text-[10px] tracking-[0.25em] text-muted uppercase sm:px-7">
        <span>TC 00:15 // ACTIVE PROJECT</span>
        <span className="inline-flex items-center gap-2 text-ink">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.75)]" />
          {cernia.status}
        </span>
      </div>

      <div className="grid lg:grid-cols-12">
        <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5 lg:border-r lg:border-white/10">
          <div>
            <div className="group/logo flex items-center gap-3.5">
              <div className="relative shrink-0">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 rounded-2xl bg-sky-400/22 opacity-70 blur-xl transition-opacity duration-500 group-hover/logo:opacity-100"
                />
                <div className="relative h-14 w-14 rounded-2xl bg-gradient-to-b from-sky-300/35 via-white/15 to-white/[0.04] p-[3px] shadow-[0_0_24px_-6px_rgba(125,211,252,0.35),0_12px_28px_-10px_rgba(0,0,0,0.9)]">
                  <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[13px] bg-[#0a0c12] p-2.5 text-ink">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 174 174"
                      fill="currentColor"
                      aria-label={cernia.name}
                      className="h-full w-full transition-transform duration-500 ease-out group-hover/logo:scale-105"
                    >
                      <path d="M 80.0,47.5 L 74.0,46.5 L 63.0,62.5 L 47.0,52.5 L 66.0,23.5 L 100.0,32.5 L 95.0,50.5 Z" />
                      <path d="M 152.0,43.5 L 150.0,51.5 L 141.0,66.5 L 129.0,78.5 L 118.0,85.5 L 116.0,85.5 L 98.0,67.5 L 106.0,54.5 L 116.0,44.5 L 127.0,38.5 L 135.0,36.5 L 152.0,37.5 L 154.0,38.5 Z" />
                      <path d="M 76.0,60.5 L 76.0,51.5 L 78.0,51.5 L 114.0,86.5 L 114.0,151.5 L 111.0,150.5 L 72.0,103.5 Z" />
                      <path d="M 14.0,84.5 L 24.0,76.5 L 35.0,72.5 L 48.0,71.5 L 61.0,73.5 L 71.0,77.5 L 69.0,102.5 L 55.0,105.5 L 31.0,102.5 L 10.0,91.5 Z" />
                      <path d="M 120.0,116.5 L 118.0,116.5 L 118.0,91.5 L 122.0,89.5 L 132.0,87.5 L 144.0,88.5 L 165.0,99.5 L 163.0,103.5 L 146.0,112.5 Z" />
                      <path d="M 75.0,135.5 L 72.0,138.5 L 57.0,144.5 L 41.0,146.5 L 44.0,132.5 L 52.0,119.5 L 59.0,113.5 L 70.0,108.5 L 73.0,109.5 L 87.0,126.5 L 84.0,130.5 Z" />
                    </svg>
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

            <div className="mt-5 grid grid-cols-2 border-l border-t border-white/10">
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

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <a
              data-bio-magnetic
              href={cernia.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 bg-ink px-5 font-mono text-xs font-semibold tracking-[0.18em] text-canvas uppercase transition-opacity hover:opacity-85"
            >
              <span>CERNIA-DESKTOP</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              data-bio-magnetic
              href={cernia.legacyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 border border-white/20 px-4 font-mono text-xs tracking-[0.18em] text-ink uppercase transition-colors hover:border-white/55"
            >
              <span>CERNIA-WEB</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="flex flex-col justify-between border-t border-white/10 bg-canvas/55 p-5 sm:p-6 lg:col-span-7 lg:border-t-0">
          <div className="mb-4 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
            <span>ARCHITECTURE // WINDOWS x64</span>
            <span className="text-ink/80">CARBON OLED</span>
          </div>

          <div className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
            {cernia.features.map((feat) => (
              <div
                key={feat.code}
                className="flex flex-col justify-between bg-panel p-4 transition-colors hover:bg-panel-2"
              >
                <div>
                  <span className="font-mono text-[10px] tracking-[0.2em] text-muted">
                    {feat.code}
                  </span>
                  <h3 className="mt-1 font-display text-base font-semibold text-ink">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {feat.detail}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {feat.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-white/12 bg-canvas/60 px-1.5 py-0.5 font-mono text-[9px] tracking-[0.06em] text-ink/80"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
            Cernia-Web is archived; active development has moved to Cernia-Desktop.
          </p>
        </div>
      </div>

      <div aria-hidden="true" className="ruler-ticks-x h-2 w-full border-t border-white/10 opacity-65" />
    </div>
  )
}
