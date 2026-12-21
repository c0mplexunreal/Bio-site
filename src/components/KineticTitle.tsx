import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { canAnimate, gsap } from '../motion'

interface KineticTitleProps {
  text: string
  ready: boolean
}

const SCRAMBLE_POOL = '0123456789ABCDEFX'

/**
 * GSAP cinema split-reel kinetic typography for the c0mplex masthead:
 * - Masked 3D rotateX + Y slot-in entrance with timecode glyph lock-in
 * - Per-character vertical reel flip + elastic neighbor lift on hover
 * - GSAP sliding playhead cursor bar tracking active letter smoothly
 * - Click anywhere on title to trigger an interruptible elastic wave roll
 */
export function KineticTitle({ text, ready }: KineticTitleProps) {
  const chars = Array.from(text)
  const [displayChars, setDisplayChars] = useState<string[]>(chars)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const containerRef = useRef<HTMLHeadingElement | null>(null)
  const charRefs = useRef<Array<HTMLSpanElement | null>>([])
  const underlineRef = useRef<HTMLSpanElement | null>(null)

  // Brief crisp glyph lock-in when entrance curtain unveils
  useEffect(() => {
    if (!ready) return
    if (!canAnimate()) {
      setDisplayChars(chars)
      return
    }

    let raf = 0
    const start = performance.now()
    const totalMs = 520

    const animate = (now: number) => {
      const elapsed = now - start
      const next = chars.map((ch, idx) => {
        const settleAt = 150 + idx * 50
        if (elapsed >= settleAt) return ch
        const step = Math.floor((elapsed + idx * 31) / 36)
        return SCRAMBLE_POOL[step % SCRAMBLE_POOL.length]
      })
      setDisplayChars(next)
      if (elapsed < totalMs + chars.length * 50) {
        raf = window.requestAnimationFrame(animate)
      } else {
        setDisplayChars(chars)
      }
    }

    raf = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(raf)
  }, [ready, text])

  // GSAP masked 3D slot-in entrance
  useLayoutEffect(() => {
    const root = containerRef.current
    if (!root || !ready) return
    if (!canAnimate()) {
      gsap.set(root.querySelectorAll('[data-kt-slot]'), { yPercent: 0, rotateX: 0, opacity: 1 })
      return
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-kt-slot]',
        { yPercent: 115, rotateX: -42, opacity: 0 },
        {
          yPercent: 0,
          rotateX: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.042,
          ease: 'expo.out',
          clearProps: 'transform',
        },
      )
    }, root)
    return () => ctx.revert()
  }, [ready])

  const focusChar = (index: number) => {
    setHoveredIdx(index)
    const span = charRefs.current[index]
    const root = containerRef.current
    const bar = underlineRef.current
    if (!span || !root || !bar) return
    const sRect = span.getBoundingClientRect()
    const rRect = root.getBoundingClientRect()
    gsap.to(bar, {
      x: sRect.left - rRect.left,
      width: sRect.width,
      opacity: 1,
      duration: 0.36,
      ease: 'expo.out',
      overwrite: 'auto',
    })
  }

  const clearFocus = () => {
    setHoveredIdx(null)
    if (underlineRef.current) {
      gsap.to(underlineRef.current, { opacity: 0, duration: 0.25, ease: 'power2.out', overwrite: 'auto' })
    }
  }

  const triggerWave = () => {
    if (!canAnimate()) return
    const els = charRefs.current.filter((x): x is HTMLSpanElement => Boolean(x))
    gsap.fromTo(
      els,
      { yPercent: 0, rotateZ: 0 },
      {
        yPercent: -16,
        rotateZ: -3,
        duration: 0.22,
        stagger: 0.032,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
        overwrite: 'auto',
      },
    )
  }

  return (
    <h1
      ref={containerRef}
      aria-label={text}
      onPointerLeave={clearFocus}
      onClick={triggerWave}
      style={{ perspective: '700px' }}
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
            className={`relative inline-block overflow-hidden align-bottom transition-transform duration-300 ease-out ${neighborLift}`}
          >
            <span
              data-kt-slot
              className="block will-change-transform"
              style={ready ? undefined : { opacity: 0, transform: 'translateY(115%)' }}
            >
              <span
                className={`block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isHovered ? '-translate-y-full' : 'translate-y-0'
                }`}
              >
                {displayChars[idx] ?? char}
              </span>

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

      {/* GSAP Smooth Sliding Playhead Underline */}
      <span
        ref={underlineRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-ink opacity-0"
      />
    </h1>
  )
}
