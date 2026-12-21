import { useEffect, useRef, useState } from 'react'

interface MangaShutterFrameProps {
  src: string
  alt: string
  frameLabel: string
  frameMeta: string
  className?: string
}

/**
 * Editorial 3:4 portrait frame:
 * - Monochrome B&W at rest
 * - On hover, a continuous physics-driven radial color iris expands smoothly from
 *   the cursor across the entire artwork, accompanied by a luminous optical ring
 *   that always completes its motion cleanly without abrupt CSS cutoffs.
 */
export function MangaShutterFrame({
  src,
  alt,
  frameLabel,
  frameMeta,
  className = '',
}: MangaShutterFrameProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const colorLayerRef = useRef<HTMLDivElement | null>(null)
  const monoImgRef = useRef<HTMLImageElement | null>(null)
  const colorImgRef = useRef<HTMLImageElement | null>(null)
  const ringRef = useRef<HTMLDivElement | null>(null)
  const meterRef = useRef<HTMLDivElement | null>(null)
  const [chromaActive, setChromaActive] = useState(false)

  const stateRef = useRef({
    hovered: false,
    reveal: 0,
    ox: 50,
    oy: 50,
    tx: 50,
    ty: 50,
    tiltX: 0,
    tiltY: 0,
    targetTiltX: 0,
    targetTiltY: 0,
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

      const targetReveal = s.hovered ? 1 : 0
      const speed = s.hovered ? 5.2 : 3.8

      if (reducedMotion) {
        s.reveal = targetReveal
      } else {
        // Exponential damping guarantees smooth uninterrupted motion in both directions
        s.reveal += (targetReveal - s.reveal) * (1 - Math.exp(-speed * dt))
        if (Math.abs(targetReveal - s.reveal) < 0.001) {
          s.reveal = targetReveal
        }
      }

      // Smoothly follow pointer coordinates inside the frame
      const posEase = 1 - Math.exp(-9 * dt)
      s.ox += (s.tx - s.ox) * posEase
      s.oy += (s.ty - s.oy) * posEase
      s.tiltX += (s.targetTiltX - s.tiltX) * posEase
      s.tiltY += (s.targetTiltY - s.tiltY) * posEase

      // Optical wave pulse always finishes 0 -> 1 completely once triggered
      if (s.ringActive) {
        s.ringPulse += dt * 1.15
        if (s.ringPulse >= 1) {
          s.ringPulse = 1
          s.ringActive = false
        }
      }

      // Ease-out curve for the color iris radius (0% -> 148% covers opposite corner)
      const eased = 1 - Math.pow(1 - s.reveal, 2.4)
      const radiusPct = eased * 148
      const scale = 1 + eased * 0.036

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

      // Smooth luminous ring sweeping outward without interrupting mid-flight
      if (ringRef.current) {
        if (s.ringActive || (s.reveal > 0.01 && s.reveal < 0.985)) {
          const vp = viewportRef.current
          const diag = vp ? Math.hypot(vp.clientWidth, vp.clientHeight) : 600
          const waveProgress = s.ringActive ? 1 - Math.pow(1 - s.ringPulse, 2.2) : eased
          const ringDiameter = waveProgress * diag * 2.05
          const ringOpacity = s.ringActive
            ? Math.sin(s.ringPulse * Math.PI) * 0.55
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
    const s = stateRef.current
    s.tx = px
    s.ty = py
    if (snapOrigin) {
      s.ox = px
      s.oy = py
    }
    s.targetTiltX = ((px - 50) / 50) * -6
    s.targetTiltY = ((py - 50) / 50) * -6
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
    setChromaActive(false)
  }

  if (!src) return null

  return (
    <figure
      className={`relative overflow-hidden border border-white/12 bg-panel transition-colors duration-500 ${
        chromaActive ? 'border-white/30' : 'border-white/12'
      } ${className}`}
    >
      {/* Top Cinema Frame Registration Bar */}
      <figcaption className="flex items-center justify-between border-b border-white/10 px-3.5 py-2.5 font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
        <span>{frameLabel}</span>
        <span className="inline-flex items-center gap-2">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
              chromaActive ? 'bg-pink-300' : 'bg-white/35'
            }`}
          />
          <span className={chromaActive ? 'text-ink' : 'text-muted/80'}>
            {chromaActive ? 'CHROMA' : frameMeta}
          </span>
        </span>
      </figcaption>

      {/* Interactive Dual-Layer Optical Color Iris Viewport */}
      <div
        ref={viewportRef}
        onPointerEnter={handleEnter}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        className="relative aspect-[3/4] w-full cursor-pointer overflow-hidden bg-[#0a0a0d] select-none"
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
            className="h-full w-full object-cover object-center saturate-[1.06] will-change-transform"
          />
        </div>

        {/* Luminous Aperture Wave Ring (always completes full sweep) */}
        <div
          ref={ringRef}
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/75 opacity-0 shadow-[0_0_24px_rgba(255,255,255,0.45)]"
        />

        {/* Subtle Dark Edge Vignette so Light Artwork Integrates Seamlessly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_48px_rgba(7,7,8,0.55)]"
        />

        {/* Corner Registration Crop Marks */}
        <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-white/55" />
        <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-white/55" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-white/55" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-white/55" />
      </div>

      {/* Bottom Chroma Reveal Progress Hairline + Ruler Ticks */}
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
  )
}
