import { SITE_CONFIG, type ProjectItem } from '../config'

/**
 * Editorial tabular index for past & upcoming projects outside Cernia.
 */
export function ProjectsSection() {
  const projects: readonly ProjectItem[] = SITE_CONFIG.projects

  return (
    <div className="border border-white/12 bg-panel">
      {/* Column Header Row */}
      <div className="hidden grid-cols-12 border-b border-white/10 px-5 py-3 font-mono text-[10px] tracking-[0.24em] text-muted uppercase sm:grid sm:px-6">
        <span className="col-span-2">YEAR</span>
        <span className="col-span-3">PROJECT</span>
        <span className="col-span-5">SUMMARY</span>
        <span className="col-span-2 text-right">LINK</span>
      </div>

      {projects.length === 0 ? (
        <div className="grid grid-cols-1 items-center gap-2 px-5 py-5 sm:grid-cols-12 sm:gap-4 sm:px-6">
          <span className="font-mono text-xs text-muted sm:col-span-2">2026</span>
          <span className="font-display text-base font-medium text-ink sm:col-span-3">
            Archive open
          </span>
          <span className="text-sm text-muted sm:col-span-5">
            New builds are in progress and will be indexed here once shipped.
          </span>
          <div className="sm:col-span-2 sm:text-right">
            <span className="inline-block border border-white/15 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
              STANDBY
            </span>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-white/10">
          {projects.map((item) => (
            <article
              key={item.id}
              className="grid grid-cols-1 items-center gap-2 px-5 py-5 transition-colors hover:bg-white/[0.025] sm:grid-cols-12 sm:gap-4 sm:px-6"
            >
              <span className="font-mono text-xs text-muted sm:col-span-2">
                {item.year}
              </span>
              <div className="sm:col-span-3">
                <h3 className="font-display text-base font-semibold text-ink">
                  {item.name}
                </h3>
                <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                  {item.status}
                </span>
              </div>
              <div className="sm:col-span-5">
                <p className="text-sm text-muted">{item.summary}</p>
                {item.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-white/12 px-2 py-0.5 font-mono text-[10px] text-muted uppercase"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2 sm:col-span-2 sm:justify-end">
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 border border-white/20 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-ink uppercase transition-colors hover:bg-ink hover:text-canvas"
                  >
                    OPEN ↗
                  </a>
                )}
                {item.repoUrl && (
                  <a
                    href={item.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 border border-white/15 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-muted uppercase transition-colors hover:border-white/45 hover:text-ink"
                  >
                    REPO ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
