import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

export function canAnimate(): boolean {
  if (typeof window === 'undefined') return false
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Interruptible continuous magnetic pull on pointer hover.
 */
export function bindMagnetic(el: HTMLElement, strength = 6): () => void {
  if (!canAnimate()) return () => {}
  if (window.matchMedia('(pointer: coarse)').matches) return () => {}

  const xTo = gsap.quickTo(el, 'x', { duration: 0.42, ease: 'power3.out' })
  const yTo = gsap.quickTo(el, 'y', { duration: 0.42, ease: 'power3.out' })

  const onMove = (e: PointerEvent) => {
    const rect = el.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const relX = (e.clientX - rect.left) / rect.width - 0.5
    const relY = (e.clientY - rect.top) / rect.height - 0.5
    xTo(relX * strength * 2)
    yTo(relY * strength * 2)
  }

  const onLeave = () => {
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.65,
      ease: 'elastic.out(1, 0.55)',
      overwrite: 'auto',
    })
  }

  el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerleave', onLeave)

  return () => {
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerleave', onLeave)
    gsap.killTweensOf(el)
    gsap.set(el, { x: 0, y: 0 })
  }
}

/**
 * Continuous rAF-damped monochrome optical glare following cursor across panels.
 */
export function bindEditorialGlare(el: HTMLElement): () => void {
  if (!canAnimate()) return () => {}
  if (window.matchMedia('(pointer: coarse)').matches) return () => {}

  let targetX = 50
  let targetY = 50
  let curX = 50
  let curY = 50
  let rafId = 0
  let active = false

  const step = () => {
    curX += (targetX - curX) * 0.14
    curY += (targetY - curY) * 0.14
    el.style.setProperty('--gx', `${curX.toFixed(2)}%`)
    el.style.setProperty('--gy', `${curY.toFixed(2)}%`)
    if (active || Math.abs(targetX - curX) > 0.1 || Math.abs(targetY - curY) > 0.1) {
      rafId = window.requestAnimationFrame(step)
    } else {
      rafId = 0
    }
  }

  const onMove = (e: PointerEvent) => {
    const rect = el.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    targetX = ((e.clientX - rect.left) / rect.width) * 100
    targetY = ((e.clientY - rect.top) / rect.height) * 100
    active = true
    el.setAttribute('data-glare', '1')
    if (!rafId) rafId = window.requestAnimationFrame(step)
  }

  const onLeave = () => {
    active = false
    el.removeAttribute('data-glare')
    if (!rafId) rafId = window.requestAnimationFrame(step)
  }

  el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerleave', onLeave)

  return () => {
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerleave', onLeave)
    if (rafId) window.cancelAnimationFrame(rafId)
    el.removeAttribute('data-glare')
  }
}
