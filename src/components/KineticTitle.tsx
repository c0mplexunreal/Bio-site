import { useEffect, useRef, useState } from 'react'

interface KineticTitleProps {
  text: string
  ready: boolean
}

const SCRAMBLE_POOL = '0123456789ABCDEFX'

/**
 * Original cinema split-reel kinetic typography for the c0mplex masthead:
 * - Masked vertical slot-in reveal with brief timecode glyph lock-in on entrance
 * - Per-character vertical reel flip + subtle neighboring wave lift on hover
 * - Smooth sliding 1px playhead cursor bar tracking the active glyph
 * - Click to trigger a synchronized wave roll across the entire wordmark
 */
export function KineticTitle({ text, ready }: KineticTitleProps) {
  const chars = Array.from(text)
  const [displayChars, setDisplayChars] = useState<string[]>(chars)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [waving, setWaving] = useState(false)
  const [underline, setUnderline] = useState({ left: 0, width: 0, visible: false })
  const containerRef = useRef<HTMLHeadingElement | null>(null)
  const charRefs = useRef<Array<HTMLSpanElement | null>>([])
  const waveTimerRef = useRef<number | null>(null)

  // Brief crisp glyph lock-in when entrance curtain unveils
  useEffect(() => {
    if (!ready) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setDisplayChars(chars)
      return
    }

    let raf = 0
    const start = performance.now()
    const totalMs = 540

    const animate = (now: number) => {
      const elapsed = now - start
      const next = chars.map((ch, idx) => {
        const settleAt = 160 + idx * 52
        if (elapsed >= settleAt) return ch
        const step = Math.floor((elapsed + idx * 31) / 38)
        return SCRAMBLE_POOL[step % SCRAMBLE_POOL.length]
      })
      setDisplayChars(next)
      if (elapsed < totalMs + chars.length * 52) {
        raf = window.requestAnimationFrame(animate)
      } else {
        setDisplayChars(chars)
      }
    }

    raf = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(raf)
  }, [ready, text])

  useEffect(() => {
    return () => {
      if (waveTimerRef.current) window.clearTimeout(waveTimerRef.current)
    }
  }, [])

  const focusChar = (index: number) => {
    setHoveredIdx(index)
    const span = charRefs.current[index]
    const root = containerRef.current
    if (!span || !root) return
    const sRect = span.getBoundingClientRect()
    const rRect = root.getBoundingClientRect()
    setUnderline({
      left: sRect.left - rRect.left,
      width: sRect.width,
      visible: true,
    })
  }

  const clearFocus = () => {
    setHoveredIdx(null)
    setUnderline((prev) => ({ ...prev, visible: false }))
  }

  const triggerWave = () => {
    if (waveTimerRef.current) window.clearTimeout(waveTimerRef.current)
    setWaving(false)
    window.requestAnimationFrame(() => {
      setWaving(true)
      waveTimerRef.current = window.setTimeout(() => setWaving(false), 780)
    })
  }

  return (
    <h1
      ref={containerRef}
      aria-label={text}
      onPointerLeave={clearFocus}
      onClick={triggerWave}
      className="relative mt-4 inline-flex cursor-pointer select-none items-baseline pb-2 font-display text-6xl font-bold tracking-[-0.04em] leading-[0.95] text-ink sm:text-8xl lg:text-[6.8rem]"
    >
      {chars.map((char, idx) => {
        const isHovered = hoveredIdx === idx
        const dist = hoveredIdx === null ? 99 : Math.abs(hoveredIdx - idx)
        const neighborLift =
          dist === 1 ? '-translate-y-1.5' : dist === 2 ? '-translate-y-0.5' : 'translate-y-0'

        return (
          <span
            key={idx}
            ref={(el) => {
              charRefs.current[idx] = el
            }}
            onPointerEnter={() => focusChar(idx)}
            className={`relative inline-block overflow-hidden align-bottom transition-transform duration-300 ease-out ${neighborLift} ${
              waving ? 'kinetic-wave-char' : ''
            }`}
            style={{
              animationDelay: waving ? `${idx * 38}ms` : undefined,
            }}
          >
            {/* Entrance Masked Slot Wrapper */}
            <span
              className="block transition-[transform,opacity] duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transitionDelay: `${70 + idx * 42}ms`,
                transform: ready ? 'translateY(0%)' : 'translateY(112%)',
                opacity: ready ? 1 : 0,
              }}
            >
              {/* Primary Solid Glyph */}
              <span
                className={`block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isHovered ? '-translate-y-full' : 'translate-y-0'
                }`}
              >
                {displayChars[idx] ?? char}
              </span>

              {/* Twin Kinetic Reel Glyph Rolling In From Below on Hover */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isHovered ? 'translate-y-0' : 'translate-y-full'
                }`}
                style={{
                  WebkitTextStroke: '1.6px #f4f4f6',
                  color: 'transparent',
                }}
              >
                {char}
              </span>
            </span>
          </span>
        )
      })}

      {/* Smooth Sliding 1px Playhead Underline Tracking Active Letter */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 h-[2px] bg-ink transition-[left,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          left: `${underline.left}px`,
          width: `${underline.width}px`,
          opacity: underline.visible ? 1 : 0,
        }}
      />
    </h1>
  )
}
