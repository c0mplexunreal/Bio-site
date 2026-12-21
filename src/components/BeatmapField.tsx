import { useEffect, useRef, type MutableRefObject } from 'react'
import type { AudioReactiveFrame } from '../hooks/useSiteAudio'

interface ChapterBeam {
  born: number
  dir: 'down' | 'up'
}

interface BeatmapFieldProps {
  /** Active chapter index (0..3) for subtle matching accent tint on scan beam & playhead */
  chapterIdx?: number
  /** Raises bottom waveform energy when listening to Spotify */
  audioActive?: boolean
  /** Normalized chapter timeline progress (0..1) */
  progress?: number
  /** Increments on every chapter transition to trigger scan beam & waveform surge */
  pulseSeq?: number
  /** Travel direction of last chapter transition */
  pulseDir?: 'down' | 'up'
  /** Real-time Web Audio Analyser ref for live spectrum waveform */
  audioReactiveRef?: MutableRefObject<AudioReactiveFrame>
}

const CHAPTER_BEAM_RGB: Array<[number, number, number]> = [
  [244, 244, 246], // 00:00 INTRO - Silver
  [125, 211, 252], // 00:15 CERNIA - Cryo Blue
  [249, 168, 212], // 00:30 OSU! - Sakura Rose
  [244, 244, 246], // 00:45 ARCHIVE - Silver
]

/**
 * Razor-sharp 2D editorial HUD overlay layered above DnaWebGLScene:
 * - Architectural left/right cinema timeline rails & millimeter ticks
 * - Traveling chapter playhead blip + directional scan beam on chapter transition
 * - Bottom acoustic hairline waveform reacting to Spotify and chapter transitions
 */
export function BeatmapField({
  chapterIdx = 0,
  audioActive = false,
  progress = 0,
  pulseSeq = 0,
  pulseDir = 'down',
  audioReactiveRef,
}: BeatmapFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const chapterRef = useRef(chapterIdx)
  const audioActiveRef = useRef(audioActive)
  const targetProgressRef = useRef(progress)
  const beamsRef = useRef<ChapterBeam[]>([])
  const surgeRef = useRef(0)

  chapterRef.current = chapterIdx
  audioActiveRef.current = audioActive
  targetProgressRef.current = progress

  useEffect(() => {
    if (pulseSeq <= 0) return
    surgeRef.current = 1.0
    beamsRef.current.push({ born: performance.now(), dir: pulseDir })
    if (beamsRef.current.length > 3) beamsRef.current.shift()
  }, [pulseSeq, pulseDir])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
    }
    resize()

    let smoothProgress = targetProgressRef.current
    let virtualOffset = smoothProgress * 1800
    let smoothVelocity = 0
    let wavePhase = 0
    let cr = 244
    let cg = 244
    let cb = 246

    let raf = 0

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const prevProg = smoothProgress
      smoothProgress += (targetProgressRef.current - smoothProgress) * 0.14
      const progDelta = (smoothProgress - prevProg) * 1800
      virtualOffset += progDelta
      smoothVelocity += (progDelta - smoothVelocity) * 0.16
      surgeRef.current *= 0.935
      if (surgeRef.current < 0.004) surgeRef.current = 0

      const [tr, tg, tb] = CHAPTER_BEAM_RGB[chapterRef.current] ?? CHAPTER_BEAM_RGB[0]
      cr += (tr - cr) * 0.08
      cg += (tg - cg) * 0.08
      cb += (tb - cb) * 0.08
      const rgb = `${Math.round(cr)}, ${Math.round(cg)}, ${Math.round(cb)}`

      const speedMag = Math.min(48, Math.abs(smoothVelocity) + surgeRef.current * 24)
      wavePhase += 0.026 + smoothVelocity * 0.006 + surgeRef.current * 0.09

      // 1. Architectural left/right cinema frame rails on wide viewports
      if (width >= 1024) {
        const margin = Math.max(36, Math.min(84, width * 0.055))
        const railAlpha = 0.055 + Math.min(0.14, speedMag * 0.0035)
        ctx.strokeStyle = `rgba(255, 255, 255, ${railAlpha.toFixed(3)})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(margin + 0.5, 0)
        ctx.lineTo(margin + 0.5, height)
        ctx.moveTo(width - margin + 0.5, 0)
        ctx.lineTo(width - margin + 0.5, height)
        ctx.stroke()

        const scrollShift = ((virtualOffset * 0.5) % 24 + 24) % 24
        const tickAlpha = 0.11 + Math.min(0.24, speedMag * 0.006)
        ctx.strokeStyle = `rgba(255, 255, 255, ${tickAlpha.toFixed(3)})`
        ctx.beginPath()
        for (let y = -scrollShift; y < height; y += 24) {
          const idx = Math.round((y + scrollShift) / 24)
          const major = idx % 4 === 0
          const len = major ? 10 + Math.min(7, speedMag * 0.18) : 4
          ctx.moveTo(margin, Math.round(y) + 0.5)
          ctx.lineTo(margin + len, Math.round(y) + 0.5)
          ctx.moveTo(width - margin, Math.round(y) + 0.5)
          ctx.lineTo(width - margin - len, Math.round(y) + 0.5)
        }
        ctx.stroke()

        const playheadY = 28 + Math.max(0, Math.min(1, smoothProgress)) * (height - 104)
        const liveBass = audioReactiveRef?.current?.bass ?? 0
        const phHalf = 10 + liveBass * 14
        ctx.fillStyle = `rgba(${rgb}, ${Math.min(1, 0.65 + surgeRef.current * 0.35 + liveBass * 0.35).toFixed(2)})`
        ctx.fillRect(margin - 1.5, playheadY - phHalf, 3, phHalf * 2)
      }

      // 2. Chapter transition horizontal scan beam
      for (let i = beamsRef.current.length - 1; i >= 0; i--) {
        const b = beamsRef.current[i]
        const age = (now - b.born) / 680
        if (age >= 1) {
          beamsRef.current.splice(i, 1)
          continue
        }
        const eased = 1 - Math.pow(1 - age, 3)
        const alpha = (1 - age) * 0.18
        const beamY = b.dir === 'down' ? eased * height : (1 - eased) * height
        const beamGrad = ctx.createLinearGradient(0, beamY - 28, 0, beamY + 28)
        beamGrad.addColorStop(0, `rgba(${rgb}, 0)`)
        beamGrad.addColorStop(0.5, `rgba(${rgb}, ${alpha.toFixed(3)})`)
        beamGrad.addColorStop(1, `rgba(${rgb}, 0)`)
        ctx.fillStyle = beamGrad
        ctx.fillRect(0, beamY - 28, width, 56)
      }

      // 3. Acoustic hairline waveform reacting live to Web Audio FFT bins, Spotify and chapter transitions
      const live = audioReactiveRef?.current
      const liveLevel = live ? live.level : 0
      const liveBass = live ? live.bass : 0
      const waveY = height - 66
      const baseAmp = audioActiveRef.current ? 11 : 4.2
      const amp = baseAmp + Math.min(24, speedMag * 0.65) + liveBass * 18
      const waveAlpha = Math.min(
        0.58,
        (audioActiveRef.current ? 0.18 : 0.075) + Math.min(0.22, speedMag * 0.005) + liveLevel * 0.36,
      )
      ctx.strokeStyle = `rgba(${rgb}, ${waveAlpha.toFixed(3)})`
      ctx.lineWidth = 1 + liveBass * 0.9
      ctx.beginPath()
      const step = Math.max(8, Math.floor(width / 110))
      for (let x = 0; x <= width; x += step) {
        const nx = x / Math.max(width, 1)
        const envelope = Math.sin(nx * Math.PI)
        // Symmetric mirror index from center so bass punches strongest in center & highs shimmer at edges
        const centerDist = Math.abs(nx - 0.5) * 2
        let fftOffset = 0
        if (live && liveLevel > 0.01) {
          const binIdx = Math.min(48, Math.floor(centerDist * 42))
          const binNorm = live.bins[binIdx] / 255
          const signWave = Math.sin(nx * 28 - wavePhase * 1.45)
          fftOffset = binNorm * signWave * 30 * envelope
        }
        const yOff =
          (Math.sin(nx * 18 - wavePhase) * 0.62 +
            Math.cos(nx * 31 + wavePhase * 0.72) * 0.38) *
            amp *
            envelope +
          fftOffset
        const py = waveY + yOff
        if (x === 0) ctx.moveTo(x, py)
        else ctx.lineTo(x, py)
      }
      ctx.stroke()

      if (!reducedMotion) {
        raf = window.requestAnimationFrame(draw)
      }
    }

    const handleResize = () => {
      resize()
      if (reducedMotion) {
        draw(performance.now())
      }
    }

    window.addEventListener('resize', handleResize, { passive: true })
    draw(performance.now())

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  )
}
