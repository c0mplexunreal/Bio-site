import { useEffect, useRef } from 'react'

interface ChapterBeam {
  born: number
  dir: 'down' | 'up'
}

interface RibbonPulse {
  xNorm: number
  yNorm: number
  born: number
}

interface BeatmapFieldProps {
  /** Raises ribbon and waveform energy when listening to Spotify */
  audioActive?: boolean
  /** Normalized chapter timeline progress (0..1) */
  progress?: number
  /** Increments on every chapter transition to trigger canvas energy surge */
  pulseSeq?: number
  /** Travel direction of last chapter transition */
  pulseDir?: 'down' | 'up'
}

interface RibbonSpec {
  yRatio: number
  freq1: number
  freq2: number
  speed: number
  amp: number
  phaseOffset: number
  alpha: number
  width: number
}

const RIBBONS: RibbonSpec[] = [
  { yRatio: 0.24, freq1: 2.2, freq2: 4.9, speed: 0.52, amp: 24, phaseOffset: 0.0, alpha: 0.055, width: 0.9 },
  { yRatio: 0.35, freq1: 2.8, freq2: 6.1, speed: -0.44, amp: 32, phaseOffset: 1.3, alpha: 0.085, width: 1.15 },
  { yRatio: 0.48, freq1: 1.9, freq2: 4.3, speed: 0.62, amp: 38, phaseOffset: 2.6, alpha: 0.115, width: 1.25 },
  { yRatio: 0.54, freq1: 3.3, freq2: 7.4, speed: -0.56, amp: 26, phaseOffset: 3.9, alpha: 0.07, width: 0.85 },
  { yRatio: 0.68, freq1: 2.4, freq2: 5.5, speed: 0.48, amp: 30, phaseOffset: 5.1, alpha: 0.09, width: 1.05 },
  { yRatio: 0.79, freq1: 3.0, freq2: 6.8, speed: -0.38, amp: 20, phaseOffset: 0.8, alpha: 0.05, width: 0.8 },
]

/**
 * Interactive motion-graphics background:
 * - Architectural cinema timeline rails & graduation marks on desktop edges
 * - Layered monochrome Flow Ribbons drifting smoothly, bending subtly around the pointer
 *   and surging with energy on chapter transitions, clicks or Spotify playback
 * - Horizontal scan beam on chapter transitions + bottom acoustic hairline waveform
 */
export function BeatmapField({
  audioActive = false,
  progress = 0,
  pulseSeq = 0,
  pulseDir = 'down',
}: BeatmapFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const audioActiveRef = useRef(audioActive)
  const targetProgressRef = useRef(progress)
  const beamsRef = useRef<ChapterBeam[]>([])
  const pulsesRef = useRef<RibbonPulse[]>([])
  const surgeRef = useRef(0)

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

    const pointer = {
      x: width * 0.5,
      y: height * 0.5,
      tx: width * 0.5,
      ty: height * 0.5,
      energy: 0,
      targetEnergy: 0,
    }

    let smoothProgress = targetProgressRef.current
    let virtualOffset = smoothProgress * 1800
    let smoothVelocity = 0
    let flowClock = 0
    let wavePhase = 0

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.tx = e.clientX
      pointer.ty = e.clientY
      pointer.targetEnergy = 1
    }

    const onPointerLeave = () => {
      pointer.targetEnergy = 0
    }

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return
      pulsesRef.current.push({
        xNorm: e.clientX / Math.max(width, 1),
        yNorm: e.clientY / Math.max(height, 1),
        born: performance.now(),
      })
      if (pulsesRef.current.length > 5) pulsesRef.current.shift()
    }

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })

    let raf = 0

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Smoothly couple timeline rails, flow ribbons & waveform to chapter progress + surge
      const prevProg = smoothProgress
      smoothProgress += (targetProgressRef.current - smoothProgress) * 0.14
      const progDelta = (smoothProgress - prevProg) * 1800
      virtualOffset += progDelta
      smoothVelocity += (progDelta - smoothVelocity) * 0.16
      surgeRef.current *= 0.935
      if (surgeRef.current < 0.004) surgeRef.current = 0

      pointer.x += (pointer.tx - pointer.x) * 0.08
      pointer.y += (pointer.ty - pointer.y) * 0.08
      pointer.energy += (pointer.targetEnergy - pointer.energy) * 0.06

      const speedMag = Math.min(48, Math.abs(smoothVelocity) + surgeRef.current * 24)
      const audioBoost = audioActiveRef.current ? 1 : 0
      flowClock += 0.012 + surgeRef.current * 0.045 + audioBoost * 0.009
      wavePhase += 0.026 + smoothVelocity * 0.006 + surgeRef.current * 0.09

      // Prune expired click wave pulses
      for (let i = pulsesRef.current.length - 1; i >= 0; i--) {
        if (now - pulsesRef.current[i].born > 1100) {
          pulsesRef.current.splice(i, 1)
        }
      }

      // 1. Silky Monochrome Flow Ribbons across the viewport
      const ribbonMargin = width >= 1024 ? Math.max(36, Math.min(84, width * 0.055)) : 0
      const drawStart = ribbonMargin
      const drawWidth = Math.max(1, width - ribbonMargin * 2)
      const segStep = Math.max(14, Math.floor(drawWidth / 72))
      const ptrXNorm = (pointer.x - drawStart) / drawWidth

      for (let r = 0; r < RIBBONS.length; r++) {
        const spec = RIBBONS[r]
        const baseY =
          spec.yRatio * height +
          (smoothProgress - 0.5) * (r % 2 === 0 ? -42 : 42)
        const dynamicAmp =
          spec.amp * (1 + surgeRef.current * 0.85 + audioBoost * 0.42)
        const strokeAlpha = Math.min(
          0.32,
          spec.alpha + surgeRef.current * 0.12 + audioBoost * 0.045,
        )

        const grad = ctx.createLinearGradient(drawStart, 0, drawStart + drawWidth, 0)
        grad.addColorStop(0, 'rgba(244, 244, 246, 0)')
        grad.addColorStop(0.14, `rgba(244, 244, 246, ${strokeAlpha.toFixed(3)})`)
        grad.addColorStop(0.5, `rgba(255, 255, 255, ${(strokeAlpha * 1.25).toFixed(3)})`)
        grad.addColorStop(0.86, `rgba(244, 244, 246, ${strokeAlpha.toFixed(3)})`)
        grad.addColorStop(1, 'rgba(244, 244, 246, 0)')

        ctx.strokeStyle = grad
        ctx.lineWidth = spec.width
        ctx.beginPath()

        const phase = flowClock * spec.speed + spec.phaseOffset + smoothProgress * 2.4
        let first = true

        for (let sx = 0; sx <= drawWidth + segStep; sx += segStep) {
          const x = Math.min(drawWidth, sx)
          const nx = x / drawWidth
          const envelope = Math.sin(nx * Math.PI)

          let yOff =
            (Math.sin(nx * Math.PI * spec.freq1 + phase) * 0.65 +
              Math.cos(nx * Math.PI * spec.freq2 - phase * 0.75) * 0.35) *
            dynamicAmp *
            envelope

          // Subtle fluid deflection around the mouse cursor (no circles)
          if (pointer.energy > 0.01) {
            const dx = nx - ptrXNorm
            const xFalloff = Math.exp(-(dx * dx) * 14)
            const dy = pointer.y - baseY
            const yFalloff = Math.exp(-(dy * dy) / (height * height * 0.09))
            yOff -= dy * 0.22 * xFalloff * yFalloff * pointer.energy
          }

          // Click-triggered traveling wave ripple along the ribbon
          for (let p = 0; p < pulsesRef.current.length; p++) {
            const pulse = pulsesRef.current[p]
            const age = (now - pulse.born) / 1100
            const dist = Math.abs(nx - pulse.xNorm)
            const waveFront = age * 0.85
            const band = Math.exp(-Math.pow((dist - waveFront) * 11, 2))
            const yProx = Math.exp(-Math.pow((spec.yRatio - pulse.yNorm) * 2.8, 2))
            yOff += Math.sin((dist - waveFront) * 24) * 26 * (1 - age) * band * yProx
          }

          const px = drawStart + x
          const py = baseY + yOff
          if (first) {
            ctx.moveTo(px, py)
            first = false
          } else {
            ctx.lineTo(px, py)
          }
        }
        ctx.stroke()
      }

      // 2. Architectural left/right cinema frame rails on wide viewports
      if (width >= 1024) {
        const margin = ribbonMargin
        const railAlpha = 0.05 + Math.min(0.14, speedMag * 0.0035)
        ctx.strokeStyle = `rgba(255, 255, 255, ${railAlpha.toFixed(3)})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(margin + 0.5, 0)
        ctx.lineTo(margin + 0.5, height)
        ctx.moveTo(width - margin + 0.5, 0)
        ctx.lineTo(width - margin + 0.5, height)
        ctx.stroke()

        // Vertical timeline graduation ticks surging smoothly between chapters
        const scrollShift = ((virtualOffset * 0.5) % 24 + 24) % 24
        const tickAlpha = 0.1 + Math.min(0.24, speedMag * 0.006)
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

        // Traveling chapter playhead blip on left rail
        const playheadY = 28 + Math.max(0, Math.min(1, smoothProgress)) * (height - 104)
        ctx.fillStyle = `rgba(244, 244, 246, ${(0.55 + surgeRef.current * 0.45).toFixed(2)})`
        ctx.fillRect(margin - 1.5, playheadY - 10, 3, 20)
      }

      // 3. Chapter transition horizontal scan beam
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
        const beamGrad = ctx.createLinearGradient(0, beamY - 30, 0, beamY + 30)
        beamGrad.addColorStop(0, 'rgba(244,244,246,0)')
        beamGrad.addColorStop(0.5, `rgba(244,244,246,${alpha.toFixed(3)})`)
        beamGrad.addColorStop(1, 'rgba(244,244,246,0)')
        ctx.fillStyle = beamGrad
        ctx.fillRect(0, beamY - 30, width, 60)
      }

      // 4. Acoustic hairline waveform reacting to Spotify and chapter transitions
      const waveY = height - 66
      const baseAmp = audioActiveRef.current ? 11 : 4.2
      const amp = baseAmp + Math.min(24, speedMag * 0.65)
      const waveAlpha = (audioActiveRef.current ? 0.16 : 0.065) + Math.min(0.22, speedMag * 0.005)
      ctx.strokeStyle = `rgba(255, 255, 255, ${waveAlpha.toFixed(3)})`
      ctx.lineWidth = 1
      ctx.beginPath()
      const step = Math.max(8, Math.floor(width / 110))
      for (let x = 0; x <= width; x += step) {
        const nx = x / Math.max(width, 1)
        const envelope = Math.sin(nx * Math.PI)
        const yOff =
          (Math.sin(nx * 18 - wavePhase) * 0.62 +
            Math.cos(nx * 31 + wavePhase * 0.72) * 0.38) *
          amp *
          envelope
        const py = waveY + yOff
        if (x === 0) ctx.moveTo(x, py)
        else ctx.lineTo(x, py)
      }
      ctx.stroke()

      if (!reducedMotion) {
        raf = window.requestAnimationFrame(draw)
      }
    }

    raf = window.requestAnimationFrame(draw)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
