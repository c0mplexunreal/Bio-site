import { useLayoutEffect, useRef, useState } from 'react'
import { canAnimate, gsap } from '../motion'

interface IntroCurtainProps {
  onRevealStart?: () => void
}

const TITLE_CHARS = ['C', '0', 'M', 'P', 'L', 'E', 'X']

/**
 * GSAP cinema shutter entrance (~1.05s total):
 * Ticks timecode 00:00:00 -> 00:00:24 with kinetic wordmark lock-in and hairline sweep,
 * then splits two obsidian shutter blades right as the hero timeline starts underneath.
 */
export function IntroCurtain({ onRevealStart }: IntroCurtainProps) {
  const [visible, setVisible] = useState(() => canAnimate())
  const rootRef = useRef<HTMLDivElement | null>(null)
  const tcRef = useRef<HTMLSpanElement | null>(null)
  const onRevealRef = useRef(onRevealStart)
  onRevealRef.current = onRevealStart

  useLayoutEffect(() => {
    if (!visible) {
      onRevealRef.current?.()
      return
    }
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      const counter = { frame: 0 }
      const tl = gsap.timeline({
        onComplete: () => setVisible(false),
      })

      tl.fromTo(
        '[data-curtain-char]',
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.42, stagger: 0.025, ease: 'expo.out' },
        0,
      )
        .to(
          counter,
          {
            frame: 24,
            duration: 0.46,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (tcRef.current) {
                tcRef.current.textContent = `TC 00:00:${String(Math.round(counter.frame)).padStart(2, '0')}`
              }
            },
          },
          0.02,
        )
        .fromTo(
          '[data-curtain-bar]',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.46, ease: 'power3.inOut' },
          0.02,
        )
        .to(
          '[data-curtain-center]',
          { opacity: 0, y: -10, duration: 0.2, ease: 'power2.in' },
          0.5,
        )
        .call(() => onRevealRef.current?.(), [], 0.54)
        .to(
          '[data-curtain-top]',
          { yPercent: -102, duration: 0.54, ease: 'expo.inOut' },
          0.54,
        )
        .to(
          '[data-curtain-bottom]',
          { yPercent: 102, duration: 0.54, ease: 'expo.inOut' },
          0.54,
        )
    }, root)

    // Hard failsafe so a throttled background tab or interrupted rAF can never trap the black curtain
    const failsafe = window.setTimeout(() => {
      onRevealRef.current?.()
      setVisible(false)
    }, 1750)

    return () => {
      window.clearTimeout(failsafe)
      ctx.revert()
    }
  }, [visible])

  if (!visible) return null

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      <div
        data-curtain-top
        className="absolute inset-x-0 top-0 h-1/2 border-b border-white/10 bg-canvas"
      />
      <div
        data-curtain-bottom
        className="absolute inset-x-0 bottom-0 h-1/2 border-t border-white/10 bg-canvas"
      />

      <div
        data-curtain-center
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-6"
      >
        <div className="mx-auto max-w-md space-y-3">
          <div className="flex items-end justify-between font-mono text-[10px] tracking-[0.28em] text-muted uppercase">
            <div className="flex overflow-hidden font-display text-sm font-bold tracking-[0.24em] text-ink">
              {TITLE_CHARS.map((ch, idx) => (
                <span key={`${ch}-${idx}`} data-curtain-char className="inline-block">
                  {ch}
                </span>
              ))}
            </div>
            <span ref={tcRef} className="tabular-nums text-ink">
              TC 00:00:00
            </span>
          </div>
          <div className="relative h-px w-full overflow-hidden bg-white/12">
            <div
              data-curtain-bar
              className="h-full w-full origin-center bg-ink"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
