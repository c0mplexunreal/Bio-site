import { useEffect, useRef } from 'react'

interface ChapterBeam {
  born: number
  dir: 'down' | 'up'
}

interface BioPulse {
  uOrigin: number
  born: number
}

interface ProjectedPoint {
  sx: number
  sy: number
  z: number
  scale: number
  depth01: number // 0 = far back, 1 = close front
  edgeFade: number
  pulseBoost: number
}

interface RenderOp {
  z: number
  draw: (ctx: CanvasRenderingContext2D) => void
}

interface BeatmapFieldProps {
  /** Raises helix energy and bottom waveform when listening to Spotify */
  audioActive?: boolean
  /** Normalized chapter timeline progress (0..1) */
  progress?: number
  /** Increments on every chapter transition to trigger 3D spin surge */
  pulseSeq?: number
  /** Travel direction of last chapter transition */
  pulseDir?: 'down' | 'up'
}

const HELIX_STEPS = 54
const FOV = 920
const CAMERA_Z = 280

/**
 * Monochrome 3D Double-Helix DNA Wave + Cinema Timeline Background:
 * - True 3D perspective double-helix running horizontally with depth-sorted
 *   backbone strands, hydrogen-bond base-pair rungs and foreground-glowing nucleotide nodes
 * - Interactive 3D pitch/yaw tilt following pointer + bio-electric signal wave on click
 * - Smooth angular spin surge on chapter transitions + Spotify energy boost
 * - Preserves left/right cinema timeline rails, transition scan beam and bottom waveform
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
  const pulsesRef = useRef<BioPulse[]>([])
  const surgeRef = useRef(0)
  const spinDirRef = useRef(1)

  audioActiveRef.current = audioActive
  targetProgressRef.current = progress

  useEffect(() => {
    if (pulseSeq <= 0) return
    surgeRef.current = 1.0
    spinDirRef.current = pulseDir === 'down' ? 1 : -1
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
      nx: 0,
      ny: 0,
      tx: 0,
      ty: 0,
      u: 0.5,
      tu: 0.5,
      active: 0,
      targetActive: 0,
    }

    let smoothProgress = targetProgressRef.current
    let virtualOffset = smoothProgress * 1800
    let smoothVelocity = 0
    let spinPhase = 0
    let driftPhase = 0
    let wavePhase = 0

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.tx = (e.clientX / Math.max(width, 1) - 0.5) * 2
      pointer.ty = (e.clientY / Math.max(height, 1) - 0.5) * 2
      pointer.tu = Math.max(0, Math.min(1, e.clientX / Math.max(width, 1)))
      pointer.targetActive = 1
    }

    const onPointerLeave = () => {
      pointer.tx = 0
      pointer.ty = 0
      pointer.targetActive = 0
    }

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return
      pulsesRef.current.push({
        uOrigin: Math.max(0, Math.min(1, e.clientX / Math.max(width, 1))),
        born: performance.now(),
      })
      if (pulsesRef.current.length > 4) pulsesRef.current.shift()
    }

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })

    let raf = 0

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Smooth timeline coupling + 3D inertia
      const prevProg = smoothProgress
      smoothProgress += (targetProgressRef.current - smoothProgress) * 0.14
      const progDelta = (smoothProgress - prevProg) * 1800
      virtualOffset += progDelta
      smoothVelocity += (progDelta - smoothVelocity) * 0.16
      surgeRef.current *= 0.935
      if (surgeRef.current < 0.004) surgeRef.current = 0

      pointer.nx += (pointer.tx - pointer.nx) * 0.075
      pointer.ny += (pointer.ty - pointer.ny) * 0.075
      pointer.u += (pointer.tu - pointer.u) * 0.1
      pointer.active += (pointer.targetActive - pointer.active) * 0.06

      const speedMag = Math.min(48, Math.abs(smoothVelocity) + surgeRef.current * 24)
      const audioBoost = audioActiveRef.current ? 1 : 0

      spinPhase +=
        0.011 +
        audioBoost * 0.007 +
        surgeRef.current * 0.085 * spinDirRef.current
      driftPhase += 0.0085 + surgeRef.current * 0.025
      wavePhase += 0.026 + smoothVelocity * 0.006 + surgeRef.current * 0.09

      // Prune expired bio-electric click signals
      for (let i = pulsesRef.current.length - 1; i >= 0; i--) {
        if (now - pulsesRef.current[i].born > 1250) {
          pulsesRef.current.splice(i, 1)
        }
      }

      // 1. 3D Perspective Double-Helix DNA Wave
      const railMargin = width >= 1024 ? Math.max(36, Math.min(84, width * 0.055)) : 12
      const spanWidth = Math.max(320, width - railMargin * 2 - 24)
      const halfSpan = spanWidth * 0.5
      const cx = width * 0.5
      const cy = height * 0.49 + (smoothProgress - 0.5) * -28

      // Helix radius adapts cleanly to screen height and blooms slightly on transitions
      const baseRadius = Math.max(46, Math.min(118, height * 0.132))
      const radius = baseRadius * (1 + surgeRef.current * 0.24 + audioBoost * 0.08)

      // 3D Camera Rotation Angles driven by mouse + slight editorial slant
      const rotX = 0.24 + pointer.ny * 0.34
      const rotY = pointer.nx * 0.22 + (smoothProgress - 0.5) * 0.14
      const rotZ = -0.075 + pointer.nx * 0.045

      const cosX = Math.cos(rotX)
      const sinX = Math.sin(rotX)
      const cosY = Math.cos(rotY)
      const sinY = Math.sin(rotY)
      const cosZ = Math.cos(rotZ)
      const sinZ = Math.sin(rotZ)

      const project3D = (
        x: number,
        y: number,
        z: number,
        edgeFade: number,
        pulseBoost: number,
      ): ProjectedPoint => {
        // Rotate Z (gentle editorial tilt)
        const xz = x * cosZ - y * sinZ
        const yz = x * sinZ + y * cosZ
        // Rotate Y (mouse horizontal yaw)
        const xy = xz * cosY + z * sinY
        const zy = -xz * sinY + z * cosY
        // Rotate X (mouse vertical pitch)
        const yx = yz * cosX - zy * sinX
        const zx = yz * sinX + zy * cosX

        const depth = Math.max(120, FOV + zx + CAMERA_Z)
        const scale = FOV / depth
        const depth01 = Math.max(0, Math.min(1, 0.5 - zx / (radius * 2.4)))

        return {
          sx: cx + xy * scale,
          sy: cy + yx * scale,
          z: zx,
          scale,
          depth01,
          edgeFade,
          pulseBoost,
        }
      }

      const strandA: ProjectedPoint[] = new Array(HELIX_STEPS)
      const strandB: ProjectedPoint[] = new Array(HELIX_STEPS)

      for (let i = 0; i < HELIX_STEPS; i++) {
        const u = i / (HELIX_STEPS - 1)
        const x = (u - 0.5) * spanWidth
        const edgeFade = Math.pow(Math.sin(u * Math.PI), 0.72)

        // Compute bio-electric click signal energy at this station
        let pulseBoost = 0
        for (let p = 0; p < pulsesRef.current.length; p++) {
          const pulse = pulsesRef.current[p]
          const age = (now - pulse.born) / 1250
          const dist = Math.abs(u - pulse.uOrigin)
          const front = age * 0.92
          const band = Math.exp(-Math.pow((dist - front) * 14, 2))
          pulseBoost = Math.max(pulseBoost, (1 - age) * band)
        }

        // Gentle organic S-curve floating undulation + cursor local lift
        const pointerDist = u - pointer.u
        const cursorLift =
          pointer.active > 0.01
            ? Math.exp(-(pointerDist * pointerDist) * 18) * pointer.ny * -24 * pointer.active
            : 0
        const carrierY =
          Math.sin(u * Math.PI * 2.1 + driftPhase) * (height * 0.045) + cursorLift
        const carrierZ = Math.cos(u * Math.PI * 1.8 - driftPhase * 0.8) * 32

        // Local radius micro-swell on bio-electric pulse or Spotify beat
        const localR =
          radius *
          (0.86 + 0.14 * Math.sin(u * Math.PI)) *
          (1 + pulseBoost * 0.22 + (audioBoost ? Math.sin(u * 16 - wavePhase) * 0.06 : 0))

        // 2.65 full helical turns across viewport
        const theta = u * Math.PI * 5.3 + spinPhase + smoothProgress * Math.PI * 1.4

        const ay = carrierY + Math.sin(theta) * localR
        const az = carrierZ + Math.cos(theta) * localR
        const by = carrierY + Math.sin(theta + Math.PI) * localR
        const bz = carrierZ + Math.cos(theta + Math.PI) * localR

        // Slight axial compression near edges for graceful framing
        const xFramed = x * (0.94 + 0.06 * edgeFade)
        strandA[i] = project3D(xFramed, ay, az, edgeFade, pulseBoost)
        strandB[i] = project3D(xFramed, by, bz, edgeFade, pulseBoost)
      }

      // Collect all 3D primitives for true back-to-front Painter's Algorithm sorting
      const ops: RenderOp[] = []
      const surgeLight = surgeRef.current * 0.14 + audioBoost * 0.04

      // Backbone segments (Strand A & Strand B)
      for (let i = 0; i < HELIX_STEPS - 1; i++) {
        const a0 = strandA[i]
        const a1 = strandA[i + 1]
        const avgZA = (a0.z + a1.z) * 0.5
        ops.push({
          z: avgZA,
          draw: (c) => {
            const d = (a0.depth01 + a1.depth01) * 0.5
            const ef = (a0.edgeFade + a1.edgeFade) * 0.5
            const pb = Math.max(a0.pulseBoost, a1.pulseBoost)
            const alpha = (0.055 + d * 0.25 + surgeLight * d + pb * 0.36) * ef
            c.strokeStyle = `rgba(244, 244, 246, ${Math.min(0.75, alpha).toFixed(3)})`
            c.lineWidth = (0.65 + d * 1.55 + pb * 0.85) * ((a0.scale + a1.scale) * 0.5)
            c.beginPath()
            c.moveTo(a0.sx, a0.sy)
            c.lineTo(a1.sx, a1.sy)
            c.stroke()
          },
        })

        const b0 = strandB[i]
        const b1 = strandB[i + 1]
        const avgZB = (b0.z + b1.z) * 0.5
        ops.push({
          z: avgZB,
          draw: (c) => {
            const d = (b0.depth01 + b1.depth01) * 0.5
            const ef = (b0.edgeFade + b1.edgeFade) * 0.5
            const pb = Math.max(b0.pulseBoost, b1.pulseBoost)
            const alpha = (0.048 + d * 0.21 + surgeLight * d + pb * 0.32) * ef
            c.strokeStyle = `rgba(232, 234, 242, ${Math.min(0.68, alpha).toFixed(3)})`
            c.lineWidth = (0.6 + d * 1.35 + pb * 0.75) * ((b0.scale + b1.scale) * 0.5)
            c.beginPath()
            c.moveTo(b0.sx, b0.sy)
            c.lineTo(b1.sx, b1.sy)
            c.stroke()
          },
        })
      }

      // Base-pair rungs (every 2nd station for crisp biological spacing) + nucleotide nodes
      for (let i = 1; i < HELIX_STEPS - 1; i++) {
        const a = strandA[i]
        const b = strandB[i]

        if (i % 2 === 0) {
          const midZ = (a.z + b.z) * 0.5
          ops.push({
            z: midZ + 0.1,
            draw: (c) => {
              const ef = a.edgeFade
              const pb = a.pulseBoost
              const alphaA = (0.055 + a.depth01 * 0.19 + surgeLight * 0.7 + pb * 0.32) * ef
              const alphaB = (0.055 + b.depth01 * 0.19 + surgeLight * 0.7 + pb * 0.32) * ef
              const mx = (a.sx + b.sx) * 0.5
              const my = (a.sy + b.sy) * 0.5

              // Split rung at center with a tiny hydrogen-bond split for genuine DNA feel
              const dx = b.sx - a.sx
              const dy = b.sy - a.sy
              const len = Math.hypot(dx, dy)
              if (len < 6) return
              const gap = Math.min(4.2, len * 0.085)
              const ux = (dx / len) * gap
              const uy = (dy / len) * gap

              const rungGrad = c.createLinearGradient(a.sx, a.sy, b.sx, b.sy)
              rungGrad.addColorStop(0, `rgba(244, 244, 246, ${Math.min(0.58, alphaA).toFixed(3)})`)
              rungGrad.addColorStop(
                0.5,
                `rgba(244, 244, 246, ${Math.min(0.46, (alphaA + alphaB) * 0.44).toFixed(3)})`,
              )
              rungGrad.addColorStop(1, `rgba(244, 244, 246, ${Math.min(0.58, alphaB).toFixed(3)})`)

              c.strokeStyle = rungGrad
              c.lineWidth = 0.65 + ((a.depth01 + b.depth01) * 0.5) * 0.65 + pb * 0.55
              c.beginPath()
              c.moveTo(a.sx, a.sy)
              c.lineTo(mx - ux, my - uy)
              c.moveTo(mx + ux, my + uy)
              c.lineTo(b.sx, b.sy)
              c.stroke()
            },
          })

          // Nucleotide nodes at rung endpoints
          const drawNode = (pt: ProjectedPoint, isPrimary: boolean) => {
            ops.push({
              z: pt.z - 0.2,
              draw: (c) => {
                const r = (1.25 + pt.depth01 * 2.45 + pt.pulseBoost * 1.5) * pt.scale
                const coreAlpha =
                  ((isPrimary ? 0.16 : 0.13) +
                    pt.depth01 * (isPrimary ? 0.48 : 0.38) +
                    surgeLight +
                    pt.pulseBoost * 0.45) *
                  pt.edgeFade

                // Soft bloom halo on foreground nodes or bio-pulse
                if (pt.depth01 > 0.46 || pt.pulseBoost > 0.08) {
                  const haloR = r * (3.4 + pt.pulseBoost * 2.2)
                  const haloAlpha = Math.min(
                    0.44,
                    ((pt.depth01 - 0.4) * 0.34 + pt.pulseBoost * 0.38) * pt.edgeFade,
                  )
                  const g = c.createRadialGradient(pt.sx, pt.sy, 0, pt.sx, pt.sy, haloR)
                  g.addColorStop(0, `rgba(255, 255, 255, ${haloAlpha.toFixed(3)})`)
                  g.addColorStop(1, 'rgba(255, 255, 255, 0)')
                  c.fillStyle = g
                  c.beginPath()
                  c.arc(pt.sx, pt.sy, haloR, 0, Math.PI * 2)
                  c.fill()
                }

                c.fillStyle = `rgba(255, 255, 255, ${Math.min(0.92, coreAlpha).toFixed(3)})`
                c.beginPath()
                c.arc(pt.sx, pt.sy, r, 0, Math.PI * 2)
                c.fill()
              },
            })
          }

          drawNode(a, true)
          drawNode(b, false)
        }
      }

      // Painter's sort: largest Z (furthest back) first -> smallest Z (closest front) last
      ops.sort((o1, o2) => o2.z - o1.z)
      for (let i = 0; i < ops.length; i++) {
        ops[i].draw(ctx)
      }

      // 2. Architectural left/right cinema frame rails on wide viewports
      if (width >= 1024) {
        const margin = railMargin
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
        const alpha = (1 - age) * 0.16
        const beamY = b.dir === 'down' ? eased * height : (1 - eased) * height
        const beamGrad = ctx.createLinearGradient(0, beamY - 28, 0, beamY + 28)
        beamGrad.addColorStop(0, 'rgba(244,244,246,0)')
        beamGrad.addColorStop(0.5, `rgba(244,244,246,${alpha.toFixed(3)})`)
        beamGrad.addColorStop(1, 'rgba(244,244,246,0)')
        ctx.fillStyle = beamGrad
        ctx.fillRect(0, beamY - 28, width, 56)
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

      // Keep halfSpan reference clean
      void halfSpan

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

    window.removeEventListener('resize', resize)
    window.addEventListener('resize', handleResize, { passive: true })

    // Draw initial frame synchronously so the 3D DNA helix is immediately visible
    draw(performance.now())

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', handleResize)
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
