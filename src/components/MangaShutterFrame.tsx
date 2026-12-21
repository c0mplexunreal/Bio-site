import { useEffect, useRef, useState } from 'react'

interface MangaShutterFrameProps {
  src: string
  alt: string
  frameLabel: string
  frameMeta?: string
  className?: string
}

/**
 * Editorial 3:4 interactive portrait frame:
 * - Monochrome B&W at rest with physics-driven radial color iris on hover
 * - True 3D holographic card tilt (rotateX/rotateY) with floating viewfinder
 *   crop marks (+Z) and a pearlescent specular sheen tracking the cursor
 * - Click triggers a subtle optical camera shutter flash and toggles full-color lock
 */
export function MangaShutterFrame({
  src,
  alt,
  frameLabel,
  className = '',
}: MangaShutterFrameProps) {
  const figureRef = useRef<HTMLElement | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const colorLayerRef = useRef<HTMLDivElement | null>(null)
  const monoImgRef = useRef<HTMLImageElement | null>(null)
  const colorImgRef = useRef<HTMLImageElement | null>(null)
  const sheenRef = useRef<HTMLDivElement | null>(null)
  const flashRef = useRef<HTMLDivElement | null>(null)
  const ringRef = useRef<HTMLDivElement | null>(null)
  const meterRef = useRef<HTMLDivElement | null>(null)

  const [chromaActive, setChromaActive] = useState(false)
  const [locked, setLocked] = useState(false)

  const stateRef = useRef({
    hovered: false,
    locked: false,
    reveal: 0,
    ox: 50,
    oy: 50,
    tx: 50,
    ty: 50,
    tiltX: 0,
    tiltY: 0,
    targetTiltX: 0,
    targetTiltY: 0,
    rotX: 0,
    rotY: 0,
    targetRotX: 0,
    targetRotY: 0,
    recoil: 0,
    flash: 0,
    ringPulse: 0,
    ringActive: false,
  })

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      const s = stateRef.current

      const targetReveal = s.hovered || s.locked ? 1 : 0
      const speed = targetReveal > s.reveal ? 5.4 : 3.9

      if (reducedMotion) {
        s.reveal = targetReveal
      } else {
        s.reveal += (targetReveal - s.reveal) * (1 - Math.exp(-speed * dt))
        if (Math.abs(targetReveal - s.reveal) < 0.001) {
          s.reveal = targetReveal
        }
      }

      const posEase = 1 - Math.exp(-9.5 * dt)
      s.ox += (s.tx - s.ox) * posEase
      s.oy += (s.ty - s.oy) * posEase
      s.tiltX += (s.targetTiltX - s.tiltX) * posEase
      s.tiltY += (s.targetTiltY - s.tiltY) * posEase
      s.rotX += (s.targetRotX - s.rotX) * posEase
      s.rotY += (s.targetRotY - s.rotY) * posEase

      // Elastic shutter click recoil & optical flash decay
      s.recoil *= Math.exp(-14 * dt)
      if (s.recoil < 0.0005) s.recoil = 0
      s.flash *= Math.exp(-10 * dt)
      if (s.flash < 0.002) s.flash = 0

      if (s.ringActive) {
        s.ringPulse += dt * 1.25
        if (s.ringPulse >= 1) {
          s.ringPulse = 1
          s.ringActive = false
        }
      }

      const eased = 1 - Math.pow(1 - s.reveal, 2.4)
      const radiusPct = eased * 148
      const scale = 1 + eased * 0.036

      // 3D holographic card tilt + subtle click shutter recoil
      if (figureRef.current && !reducedMotion) {
        const cardScale = 1 - s.recoil * 0.018
        figureRef.current.style.transform = `rotateX(${s.rotX.toFixed(2)}deg) rotateY(${s.rotY.toFixed(2)}deg) scale(${cardScale.toFixed(4)})`
      }

      if (colorLayerRef.current) {
        colorLayerRef.current.style.clipPath = `circle(${radiusPct.toFixed(2)}% at ${s.ox.toFixed(1)}% ${s.oy.toFixed(1)}%)`
        colorLayerRef.current.style.opacity = s.reveal > 0.002 ? '1' : '0'
      }

      const imgTransform = `translate3d(${s.tiltX.toFixed(2)}px, ${s.tiltY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
      if (monoImgRef.current) {
        monoImgRef.current.style.transform = imgTransform
      }
      if (colorImgRef.current) {
        colorImgRef.current.style.transform = imgTransform
      }

      // Pearlescent holographic specular sheen gliding smoothly across the portrait
      if (sheenRef.current) {
        const sheenOp = s.hovered ? 0.58 : s.locked ? 0.22 : 0
        sheenRef.current.style.opacity = sheenOp.toFixed(3)
        sheenRef.current.style.background = `radial-gradient(circle at ${s.ox.toFixed(1)}% ${s.oy.toFixed(1)}%, rgba(255,255,255,0.34) 0%, rgba(214,234,255,0.12) 28%, rgba(255,214,238,0.06) 46%, transparent 72%)`
      }

      // Camera shutter flash overlay
      if (flashRef.current) {
        flashRef.current.style.opacity = (s.flash * 0.58).toFixed(3)
      }

      // Luminous aperture wave ring
      if (ringRef.current) {
        if (s.ringActive || (s.reveal > 0.01 && s.reveal < 0.985)) {
          const vp = viewportRef.current
          const diag = vp ? Math.hypot(vp.clientWidth, vp.clientHeight) : 600
          const waveProgress = s.ringActive ? 1 - Math.pow(1 - s.ringPulse, 2.2) : eased
          const ringDiameter = waveProgress * diag * 2.05
          const ringOpacity = s.ringActive
            ? Math.sin(s.ringPulse * Math.PI) * 0.65
            : Math.sin(s.reveal * Math.PI) * 0.35

          ringRef.current.style.opacity = ringOpacity.toFixed(3)
          ringRef.current.style.width = `${ringDiameter.toFixed(1)}px`
          ringRef.current.style.height = `${ringDiameter.toFixed(1)}px`
          ringRef.current.style.left = `${s.ox.toFixed(1)}%`
          ringRef.current.style.top = `${s.oy.toFixed(1)}%`
        } else {
          ringRef.current.style.opacity = '0'
        }
      }

      if (meterRef.current) {
        meterRef.current.style.transform = `scaleX(${eased.toFixed(4)})`
      }

      raf = window.requestAnimationFrame(tick)
    }

    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [])

  const updatePointer = (clientX: number, clientY: number, snapOrigin = false) => {
    const vp = viewportRef.current
    if (!vp) return
    const rect = vp.getBoundingClientRect()
    const px = Math.max(0, Math.min(100, ((clientX - rect.left) / Math.max(rect.width, 1)) * 100))
    const py = Math.max(0, Math.min(100, ((clientY - rect.top) / Math.max(rect.height, 1)) * 100))
    const nx = (px - 50) / 50
    const ny = (py - 50) / 50
    const s = stateRef.current
    s.tx = px
    s.ty = py
    if (snapOrigin) {
      s.ox = px
      s.oy = py
    }
    s.targetTiltX = nx * -7
    s.targetTiltY = ny * -7
    s.targetRotX = -ny * 8.5
    s.targetRotY = nx * 10.5
  }

  const handleEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current
    updatePointer(e.clientX, e.clientY, s.reveal < 0.05)
    s.hovered = true
    s.ringPulse = 0
    s.ringActive = true
    setChromaActive(true)
  }

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updatePointer(e.clientX, e.clientY, false)
  }

  const handleLeave = () => {
    const s = stateRef.current
    s.hovered = false
    s.targetTiltX = 0
    s.targetTiltY = 0
    s.targetRotX = 0
    s.targetRotY = 0
    setChromaActive(false)
  }

  const handleShutterClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const s = stateRef.current
    updatePointer(e.clientX, e.clientY, false)
    const nextLocked = !s.locked
    s.locked = nextLocked
    s.recoil = 1
    s.flash = 1
    s.ringPulse = 0
    s.ringActive = true
    setLocked(nextLocked)
  }

  if (!src) return null

  const lit = chromaActive || locked

  return (
    <div style={{ perspective: '980px' }} className={className}>
      <figure
        ref={figureRef}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative overflow-hidden border bg-panel transition-[border-color,box-shadow] duration-500 will-change-transform ${
          locked
            ? 'border-white/40 shadow-[0_0_38px_-12px_rgba(255,255,255,0.28),0_26px_60px_-24px_rgba(0,0,0,0.95)]'
            : lit
              ? 'border-white/30 shadow-[0_24px_56px_-24px_rgba(0,0,0,0.95)]'
              : 'border-white/12'
        }`}
      >
        {/* Top Cinema Frame Registration Bar (clean minimal) */}
        <figcaption className="flex items-center justify-between border-b border-white/10 px-3.5 py-2.5 font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
          <span>{frameLabel}</span>
          {locked && (
            <span className="inline-flex items-center gap-1.5 text-[9px] tracking-[0.2em] text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-ink shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
              LOCKED
            </span>
          )}
        </figcaption>

        {/* Interactive 3D Dual-Layer Optical Color Iris & Shutter Viewport */}
        <div
          ref={viewportRef}
          onPointerEnter={handleEnter}
          onPointerMove={handleMove}
          onPointerLeave={handleLeave}
          onClick={handleShutterClick}
          role="button"
          tabIndex={0}
          aria-pressed={locked}
          aria-label={locked ? 'Unlock portrait color mode' : 'Lock portrait full color mode'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              const s = stateRef.current
              const nextLocked = !s.locked
              s.locked = nextLocked
              s.recoil = 1
              s.flash = 1
              s.ringPulse = 0
              s.ringActive = true
              setLocked(nextLocked)
            }
          }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative aspect-[3/4] w-full cursor-pointer overflow-hidden bg-[#0a0a0d] select-none focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
        >
          {/* Base Layer: High-Contrast Monochrome B&W */}
          <img
            ref={monoImgRef}
            src={src}
            alt={alt}
            draggable={false}
            className="h-full w-full object-cover object-center grayscale contrast-[1.12] brightness-[0.92] will-change-transform"
          />

          {/* Top Layer: Full Vibrant Color Revealed Smoothly via Radial Iris */}
          <div
            ref={colorLayerRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden opacity-0 will-change-[clip-path]"
            style={{ clipPath: 'circle(0% at 50% 50%)' }}
          >
            <img
              ref={colorImgRef}
              src={src}
              alt=""
              draggable={false}
              className="h-full w-full object-cover object-center saturate-[1.08] will-change-transform"
            />
          </div>

          {/* Pearlescent Holographic Specular Sheen gliding with 3D tilt */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-300"
          />

          {/* Optical Camera Shutter Flash Overlay */}
          <div
            ref={flashRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white opacity-0"
          />

          {/* Luminous Aperture Wave Ring */}
          <div
            ref={ringRef}
            aria-hidden="true"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80 opacity-0 shadow-[0_0_26px_rgba(255,255,255,0.55)]"
          />

          {/* Subtle Dark Edge Vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_48px_rgba(7,7,8,0.55)]"
          />

          {/* Floating 3D Viewfinder Corner Crop Marks (+Z parallax plane) */}
          <div
            aria-hidden="true"
            style={{ transform: 'translateZ(24px)' }}
            className="pointer-events-none absolute inset-0"
          >
            <span className="absolute top-3 left-3 h-3.5 w-3.5 border-t border-l border-white/65" />
            <span className="absolute top-3 right-3 h-3.5 w-3.5 border-t border-r border-white/65" />
            <span className="absolute bottom-3 left-3 h-3.5 w-3.5 border-b border-l border-white/65" />
            <span className="absolute right-3 bottom-3 h-3.5 w-3.5 border-r border-b border-white/65" />
          </div>
        </div>

        {/* Bottom Progress Hairline + Ruler Ticks */}
        <div className="relative border-t border-white/10">
          <div
            ref={meterRef}
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px origin-left bg-ink will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
          <div aria-hidden="true" className="ruler-ticks-x h-2 w-full opacity-70" />
        </div>
      </figure>
    </div>
  )
}
