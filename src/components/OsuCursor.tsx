import { useEffect, useRef } from 'react'

interface TrailNode {
  x: number
  y: number
  born: number
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, summary, [data-bio-magnetic], .cursor-pointer, .cursor-zoom-in'

const TRAIL_TTL_MS = 185
const BASE_CORE_RADIUS = 7

/**
 * osu!-style pure white glowing circular cursor with smooth interpolated cursor trail.
 * Automatically activates only on fine desktop pointers and hides cleanly on touch devices.
 */
export function OsuCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!finePointer.matches) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    document.documentElement.classList.add('osu-cursor-active')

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

    let mx = -200
    let my = -200
    let lastX = -200
    let lastY = -200
    let visible = false
    let opacity = 0
    let hovered = false
    let pressed = false
    let scale = 1
    let ringAlpha = 0
    const trail: TrailNode[] = []

    const pushInterpolatedTrail = (x: number, y: number, now: number) => {
      if (reducedMotion) return
      if (lastX < -100) {
        trail.push({ x, y, born: now })
        lastX = x
        lastY = y
        return
      }
      const dx = x - lastX
      const dy = y - lastY
      const dist = Math.hypot(dx, dy)
      if (dist < 2.5) return

      const spacing = 4.5
      const steps = Math.min(18, Math.max(1, Math.floor(dist / spacing)))
      for (let i = 1; i <= steps; i++) {
        const t = i / steps
        trail.push({
          x: lastX + dx * t,
          y: lastY + dy * t,
          born: now - (1 - t) * 14,
        })
      }
      lastX = x
      lastY = y
      if (trail.length > 72) {
        trail.splice(0, trail.length - 72)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mx = e.clientX
      my = e.clientY
      if (!visible) {
        visible = true
        lastX = mx
        lastY = my
      }
      const target = e.target as Element | null
      hovered = Boolean(target && target.closest(INTERACTIVE_SELECTOR))
      pushInterpolatedTrail(mx, my, performance.now())
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pressed = true
    }

    const onPointerUp = () => {
      pressed = false
    }

    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        visible = false
        pressed = false
      }
    }

    const onBlur = () => {
      visible = false
      pressed = false
    }

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    document.addEventListener('mouseout', onMouseOut, { passive: true })
    window.addEventListener('blur', onBlur)

    let raf = 0

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Smoothly ease cursor visibility, hover scale and click squeeze
      const targetOpacity = visible ? 1 : 0
      opacity += (targetOpacity - opacity) * 0.24

      const targetScale = pressed ? 0.8 : hovered ? 1.32 : 1
      scale += (targetScale - scale) * 0.22

      const targetRing = hovered && !pressed ? 1 : 0
      ringAlpha += (targetRing - ringAlpha) * 0.18

      // Prune expired trail nodes
      while (trail.length > 0 && now - trail[0].born > TRAIL_TTL_MS) {
        trail.shift()
      }

      if (opacity > 0.01) {
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'

        // 1. Silky osu! white glowing cursor trail
        for (let i = 0; i < trail.length; i++) {
          const node = trail[i]
          const life = 1 - (now - node.born) / TRAIL_TTL_MS
          if (life <= 0) continue

          const eased = life * life
          const r = BASE_CORE_RADIUS * (0.38 + eased * 0.78) * Math.min(1.15, scale)
          const glowR = r * 2.5
          const a = eased * 0.26 * opacity

          const g = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, glowR)
          g.addColorStop(0, `rgba(255, 255, 255, ${(a * 1.15).toFixed(3)})`)
          g.addColorStop(0.42, `rgba(255, 255, 255, ${(a * 0.48).toFixed(3)})`)
          g.addColorStop(1, 'rgba(255, 255, 255, 0)')

          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(node.x, node.y, glowR, 0, Math.PI * 2)
          ctx.fill()
        }

        // 2. Main osu! white glow aura (soft bloom)
        const coreR = BASE_CORE_RADIUS * scale
        const haloR = coreR * (hovered ? 3.9 : 3.3)
        const halo = ctx.createRadialGradient(mx, my, coreR * 0.2, mx, my, haloR)
        halo.addColorStop(0, `rgba(255, 255, 255, ${(0.88 * opacity).toFixed(3)})`)
        halo.addColorStop(0.28, `rgba(255, 255, 255, ${(0.42 * opacity).toFixed(3)})`)
        halo.addColorStop(0.62, `rgba(255, 255, 255, ${(0.14 * opacity).toFixed(3)})`)
        halo.addColorStop(1, 'rgba(255, 255, 255, 0)')

        ctx.fillStyle = halo
        ctx.beginPath()
        ctx.arc(mx, my, haloR, 0, Math.PI * 2)
        ctx.fill()

        ctx.restore()

        // 3. Pure crisp white circular osu! core + subtle specular border
        ctx.save()
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.98 * opacity).toFixed(3)})`
        ctx.shadowColor = `rgba(255, 255, 255, ${(0.95 * opacity).toFixed(3)})`
        ctx.shadowBlur = hovered ? 18 : 13
        ctx.beginPath()
        ctx.arc(mx, my, coreR, 0, Math.PI * 2)
        ctx.fill()

        // Delicate outer halo ring on interactive targets
        if (ringAlpha > 0.02) {
          ctx.shadowBlur = 0
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.42 * ringAlpha * opacity).toFixed(3)})`
          ctx.lineWidth = 1.1
          ctx.beginPath()
          ctx.arc(mx, my, coreR + 6.5, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.restore()
      }

      raf = window.requestAnimationFrame(draw)
    }

    raf = window.requestAnimationFrame(draw)

    return () => {
      window.cancelAnimationFrame(raf)
      document.documentElement.classList.remove('osu-cursor-active')
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('mouseout', onMouseOut)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[200] h-full w-full"
    />
  )
}
