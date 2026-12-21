import { useEffect, useState } from 'react'

interface IntroCurtainProps {
  onRevealStart?: () => void
}

/**
 * Fast, non-blocking cinema shutter entrance (~1.05s total):
 * Expands a 1px horizontal timecode playhead from center, ticks 00:00:00 -> 00:00:24,
 * then parts two matte obsidian shutter blades cleanly to unveil the dossier.
 */
export function IntroCurtain({ onRevealStart }: IntroCurtainProps) {
  const [phase, setPhase] = useState<'loading' | 'opening' | 'done'>(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'done'
    }
    return 'loading'
  })
  const [frameCount, setFrameCount] = useState(0)

  useEffect(() => {
    if (phase === 'done') {
      onRevealStart?.()
      return
    }

    let raf = 0
    const start = performance.now()
    const loadDuration = 480

    const tick = (now: number) => {
      const elapsed = now - start
      const p = Math.min(1, elapsed / loadDuration)
      setFrameCount(Math.round(p * 24))
      if (p < 1) {
        raf = window.requestAnimationFrame(tick)
      }
    }
    raf = window.requestAnimationFrame(tick)

    const openTimer = window.setTimeout(() => {
      setPhase('opening')
      onRevealStart?.()
    }, loadDuration + 40)

    const doneTimer = window.setTimeout(() => {
      setPhase('done')
    }, loadDuration + 620)

    return () => {
      window.cancelAnimationFrame(raf)
      window.clearTimeout(openTimer)
      window.clearTimeout(doneTimer)
    }
  }, [])

  if (phase === 'done') return null

  const opening = phase === 'opening'
  const progressPct = Math.min(100, (frameCount / 24) * 100)

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 overflow-hidden ${opening ? 'pointer-events-none' : 'pointer-events-auto'}`}
    >
      {/* Top Shutter Blade */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 bg-canvas transition-transform duration-[560ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
        style={{ transform: opening ? 'translateY(-100%)' : 'translateY(0%)' }}
      />

      {/* Bottom Shutter Blade */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-canvas transition-transform duration-[560ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
        style={{ transform: opening ? 'translateY(100%)' : 'translateY(0%)' }}
      />

      {/* Center Timecode Playhead Split Line */}
      <div
        className={`absolute inset-x-0 top-1/2 -translate-y-1/2 px-6 transition-opacity duration-300 ${
          opening ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="mx-auto max-w-md">
          <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.28em] text-muted uppercase">
            <span>C0MPLEX // DOSSIER</span>
            <span className="tabular-nums text-ink">
              TC 00:00:{String(frameCount).padStart(2, '0')}
            </span>
          </div>
          <div className="relative h-px w-full bg-white/12">
            <div
              className="mx-auto h-full bg-ink transition-[width] duration-75"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
