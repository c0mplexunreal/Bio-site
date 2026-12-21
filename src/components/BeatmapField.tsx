import { useEffect, useRef } from 'react'

interface HitCircle {
  x: number
  y: number
  born: number
  combo: number
}

interface ChapterWave {
  born: number
  dir: 'down' | 'up'
}

interface BeatmapFieldProps {
  /** Raises bottom waveform energy when listening to Spotify */
  audioActive?: boolean
  /** Normalized chapter timeline progress (0..1) */
  progress?: number
  /** Increments on every chapter transition to trigger canvas energy surge */
  pulseSeq?: number
  /** Travel direction of last chapter transition */
  pulseDir?: 'down' | 'up'
}

/**
 * Interactive background built from c0mplex's osu! + cinema timeline identity:
 * - Architectural timeline rails & millimeter marks surging on every chapter transition
 * - Expanding optical shockwave + waveform energy spike when paging chapters
 * - Monochrome osu! approach-circle reticle following pointer on desktop
 * - Click anywhere to spawn a crisp 1px monochrome hit-circle + contracting approach ring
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
  const wavesRef = useRef<ChapterWave[]>([])
  const surgeRef = useRef(0)

  audioActiveRef.current = audioActive
  targetProgressRef.current = progress

  useEffect(() => {
    if (pulseSeq <= 0) return
    surgeRef.current = 1.0
    wavesRef.current.push({ born: performance.now(), dir: pulseDir })
    if (wavesRef.current.length > 4) wavesRef.current.shift()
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

    const pointer = { x: -200, y: -200, tx: -200, ty: -200, active: false }
    const hits: HitCircle[] = []
    let comboCounter = 1

    let smoothProgress = targetProgressRef.current
    let virtualOffset = smoothProgress * 1800
    let smoothVelocity = 0
    let wavePhase = 0

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.tx = e.clientX
      pointer.ty = e.clientY
      if (!pointer.active) {
        pointer.x = e.clientX
        pointer.y = e.clientY
        pointer.active = true
      }
    }

    const onPointerLeave = () => {
      pointer.active = false
    }

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return
      hits.push({
        x: e.clientX,
        y: e.clientY,
        born: performance.now(),
        combo: comboCounter,
      })
      comboCounter = comboCounter >= 9 ? 1 : comboCounter + 1
      if (hits.length > 8) hits.shift()
    }

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })

    let raf = 0

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Smoothly couple timeline rails & waveform to chapter progress + transition surge
      const prevProg = smoothProgress
      smoothProgress += (targetProgressRef.current - smoothProgress) * 0.14
      const progDelta = (smoothProgress - prevProg) * 1800
      virtualOffset += progDelta
      smoothVelocity += (progDelta - smoothVelocity) * 0.16
      surgeRef.current *= 0.93
      if (surgeRef.current < 0.005) surgeRef.current = 0

      const speedMag = Math.min(48, Math.abs(smoothVelocity) + surgeRef.current * 24)
      wavePhase += 0.026 + smoothVelocity * 0.006 + surgeRef.current * 0.09

      // 1. Architectural left/right cinema frame rails on wide viewports
      if (width >= 1024) {
        const margin = Math.max(36, Math.min(84, width * 0.055))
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

      // 2. Chapter transition shockwave rings & scan beam
      for (let i = wavesRef.current.length - 1; i >= 0; i--) {
        const w = wavesRef.current[i]
        const age = (now - w.born) / 720
        if (age >= 1) {
          wavesRef.current.splice(i, 1)
          continue
        }
        const eased = 1 - Math.pow(1 - age, 3)
        const alpha = (1 - age) * 0.24
        const maxR = Math.hypot(width, height) * 0.62

        ctx.save()
        ctx.strokeStyle = `rgba(244, 244, 246, ${alpha.toFixed(3)})`
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.arc(width * 0.5, height * 0.5, 40 + eased * maxR, 0, Math.PI * 2)
        ctx.stroke()

        const beamY = w.dir === 'down' ? eased * height : (1 - eased) * height
        const beamGrad = ctx.createLinearGradient(0, beamY - 28, 0, beamY + 28)
        beamGrad.addColorStop(0, 'rgba(244,244,246,0)')
        beamGrad.addColorStop(0.5, `rgba(244,244,246,${(alpha * 0.55).toFixed(3)})`)
        beamGrad.addColorStop(1, 'rgba(244,244,246,0)')
        ctx.fillStyle = beamGrad
        ctx.fillRect(0, beamY - 28, width, 56)
        ctx.restore()
      }

      // 3. Acoustic hairline waveform reacting to Spotify and chapter transitions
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

      // 4. Restrained monochrome osu! reticle tracking cursor
      if (pointer.active && !reducedMotion) {
        pointer.x += (pointer.tx - pointer.x) * 0.18
        pointer.y += (pointer.ty - pointer.y) * 0.18

        ctx.save()
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, 18, 0, Math.PI * 2)
        ctx.stroke()

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)'
        ctx.beginPath()
        ctx.moveTo(pointer.x - 23, pointer.y)
        ctx.lineTo(pointer.x - 16, pointer.y)
        ctx.moveTo(pointer.x + 16, pointer.y)
        ctx.lineTo(pointer.x + 23, pointer.y)
        ctx.moveTo(pointer.x, pointer.y - 23)
        ctx.lineTo(pointer.x, pointer.y - 16)
        ctx.moveTo(pointer.x, pointer.y + 16)
        ctx.lineTo(pointer.x, pointer.y + 23)
        ctx.stroke()
        ctx.restore()
      }

      // 5. Click-spawned monochrome osu! hit-circle + approach ring
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i]
        const age = (now - h.born) / 680
        if (age >= 1) {
          hits.splice(i, 1)
          continue
        }

        const ease = 1 - Math.pow(1 - age, 3)
        const alpha = (1 - age) * 0.45
        const baseR = 16 + ease * 10

        ctx.save()
        ctx.strokeStyle = `rgba(244, 244, 246, ${alpha.toFixed(3)})`
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.arc(h.x, h.y, baseR, 0, Math.PI * 2)
        ctx.stroke()

        const approachR = 54 - ease * 36
        if (approachR > baseR) {
          ctx.strokeStyle = `rgba(244, 244, 246, ${(alpha * 0.65).toFixed(3)})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(h.x, h.y, approachR, 0, Math.PI * 2)
          ctx.stroke()
        }

        ctx.fillStyle = `rgba(244, 244, 246, ${(alpha * 0.9).toFixed(3)})`
        ctx.font = '500 10px "JetBrains Mono", monospace'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(h.combo), h.x, h.y + 0.5)
        ctx.restore()
      }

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
