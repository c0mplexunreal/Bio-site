import type { DiscordStatus } from '../hooks/useLanyard'

interface TimecodeScrubberProps {
  scrollProgress: number
  scrollDir: 'down' | 'up'
  isScrolling: boolean
  activeChapter: string
  onJump: (id: string) => void
  status: DiscordStatus
}

const CHAPTERS = [
  { id: 'intro', tc: '00:00', label: 'INTRO' },
  { id: 'cernia', tc: '00:15', label: 'CERNIA' },
  { id: 'osu', tc: '00:30', label: 'OSU!' },
  { id: 'archive', tc: '00:45', label: 'ARCHIVE' },
] as const

const STATUS_LED: Record<DiscordStatus, string> = {
  online: 'bg-emerald-400',
  idle: 'bg-amber-400',
  dnd: 'bg-rose-400',
  offline: 'bg-white/30',
}

function formatTimecode(progress: number): string {
  const totalSec = Math.max(0, Math.min(45, progress * 45))
  const secs = Math.floor(totalSec)
  const frames = Math.floor((totalSec - secs) * 24)
  return `00:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`
}

/**
 * Fixed bottom timeline/beatmap scrubber rail:
 * Live scrolling timecode + directional motion indicator + clickable chapters + 1px playhead.
 */
export function TimecodeScrubber({
  scrollProgress,
  scrollDir,
  isScrolling,
  activeChapter,
  onJump,
  status,
}: TimecodeScrubberProps) {
  const pct = Math.max(0, Math.min(100, scrollProgress * 100))

  return (
    <header className="fixed inset-x-0 bottom-0 z-40 border-t border-white/12 bg-canvas/90 backdrop-blur-md">
      {/* Live 1px Playhead Progress Rail */}
      <div aria-hidden="true" className="relative h-px w-full bg-white/10">
        <div
          className="h-full bg-ink transition-[width] duration-75"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Live Timecode + Directional Scroll Indicator + Presence LED */}
        <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.16em] text-ink">
          <span className={`h-1.5 w-1.5 rounded-full ${STATUS_LED[status]}`} />
          <span className="tabular-nums">{formatTimecode(scrollProgress)}</span>
          <span
            aria-hidden="true"
            className={`inline-block w-3 text-center text-[9px] transition-opacity duration-200 ${
              isScrolling ? 'text-ink opacity-100' : 'text-muted/45 opacity-60'
            }`}
          >
            {isScrolling ? (scrollDir === 'down' ? '▼' : '▲') : '·'}
          </span>
          <span className="hidden text-muted/60 sm:inline">/ 00:45:00</span>
        </div>

        {/* Chapter Markers */}
        <nav aria-label="Timeline chapters" className="flex items-center gap-1 sm:gap-2">
          {CHAPTERS.map((ch) => {
            const isActive = activeChapter === ch.id
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onJump(ch.id)}
                className={`cursor-pointer px-2 py-1 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors sm:px-2.5 ${
                  isActive
                    ? 'bg-ink font-semibold text-canvas'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <span className="hidden md:inline">{ch.tc} </span>
                <span>{ch.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Minimal Domain Stamp */}
        <span className="hidden font-mono text-[10px] tracking-[0.22em] text-muted uppercase sm:inline">
          C0MPLEX.SITE
        </span>
      </div>
    </header>
  )
}
