import { useEffect, useRef } from 'react'

interface HitCircle {
  x: number
  y: number
  born: number
  combo: number
}

interface BeatmapFieldProps {
  /** Raises bottom waveform energy when listening to Spotify */
  audioActive?: boolean
}

/**
 * Original interactive background built from c0mplex's osu! + media timeline identity:
 * - Razor-thin architectural timeline rails & millimeter marks coupled to scroll velocity
 * - Subtle monochrome osu! approach-circle reticle following pointer on desktop
 * - Click anywhere to spawn a crisp 1px monochrome hit-circle + contracting approach ring
 * - Subtle acoustic hairline waveform reacting to scroll momentum and Spotify playback
 */
export function BeatmapField({ audioActive = false }: BeatmapFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const audioActiveRef = useRef(audioActive)
  audioActiveRef.current = audioActive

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

    let lastScrollY = window.scrollY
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

      // Live damped scroll velocity (positive = scrolling down, negative = scrolling up)
      const currentY = window.scrollY
      const rawDelta = currentY - lastScrollY
      lastScrollY = currentY
      smoothVelocity += (rawDelta - smoothVelocity) * 0.14
      const speedMag = Math.min(40, Math.abs(smoothVelocity))
      wavePhase += 0.022 + smoothVelocity * 0.0045

      // 1. Subtle architectural left/right cinema frame rails on wide viewports
      if (width >= 1024) {
        const margin = Math.max(36, Math.min(84, width * 0.055))
        const railAlpha = 0.045 + Math.min(0.08, speedMag * 0.0025)
        ctx.strokeStyle = `rgba(255, 255, 255, ${railAlpha.toFixed(3)})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(margin + 0.5, 0)
        ctx.lineTo(margin + 0.5, height)
        ctx.moveTo(width - margin + 0.5, 0)
        ctx.lineTo(width - margin + 0.5, height)
        ctx.stroke()

        // Vertical timeline graduation ticks scrolling bidirectionally with page momentum
        const scrollShift = ((currentY * 0.4) % 24 + 24) % 24
        const tickAlpha = 0.09 + Math.min(0.16, speedMag * 0.005)
        ctx.strokeStyle = `rgba(255, 255, 255, ${tickAlpha.toFixed(3)})`
        ctx.beginPath()
        for (let y = -scrollShift; y < height; y += 24) {
          const idx = Math.round((y + scrollShift) / 24)
          const major = idx % 4 === 0
          const len = major ? 9 + Math.min(4, speedMag * 0.12) : 4
          ctx.moveTo(margin, Math.round(y) + 0.5)
          ctx.lineTo(margin + len, Math.round(y) + 0.5)
          ctx.moveTo(width - margin, Math.round(y) + 0.5)
          ctx.lineTo(width - margin - len, Math.round(y) + 0.5)
        }
        ctx.stroke()

        // Traveling scroll playhead blip on left rail
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - height)
        const playheadY = 24 + (currentY / maxScroll) * (height - 96)
        ctx.fillStyle = 'rgba(244, 244, 246, 0.55)'
        ctx.fillRect(margin - 1.5, playheadY - 8, 3, 16)
      }

      // 2. Subtle acoustic hairline waveform reacting to scroll speed and Spotify
      const waveY = height - 66
      const baseAmp = audioActiveRef.current ? 10.5 : 3.8
      const amp = baseAmp + Math.min(14, speedMag * 0.45)
      const waveAlpha = (audioActiveRef.current ? 0.14 : 0.055) + Math.min(0.14, speedMag * 0.004)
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

      // 3. Restrained monochrome osu! reticle tracking cursor (desktop mouse only)
      if (pointer.active && !reducedMotion) {
        pointer.x += (pointer.tx - pointer.x) * 0.18
        pointer.y += (pointer.ty - pointer.y) * 0.18

        ctx.save()
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.13)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, 18, 0, Math.PI * 2)
        ctx.stroke()

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'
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

      // 4. Click-spawned monochrome osu! hit-circle + approach ring
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i]
        const age = (now - h.born) / 680
        if (age >= 1) {
          hits.splice(i, 1)
          continue
        }

        const ease = 1 - Math.pow(1 - age, 3)
        const alpha = (1 - age) * 0.42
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
