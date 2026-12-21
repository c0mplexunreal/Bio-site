import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react'

export interface AudioReactiveFrame {
  playing: boolean
  /** Low-end kick / sub-bass energy (0..1) */
  bass: number
  /** Mid-range melody / snare energy (0..1) */
  mid: number
  /** High-frequency synth / hi-hat shimmer (0..1) */
  high: number
  /** Overall RMS-like loudness level (0..1) */
  level: number
  /** Live FFT frequency bins (64 values, 0..255) for waveform visualization */
  bins: Uint8Array
}

export interface SiteAudioController {
  playing: boolean
  muted: boolean
  volume: number
  currentTime: number
  duration: number
  play: () => Promise<boolean>
  pause: () => void
  toggle: () => Promise<void>
  seek: (seconds: number) => void
  setVolume: (next: number) => void
  toggleMute: () => void
  reactiveRef: MutableRefObject<AudioReactiveFrame>
}

const FFT_SIZE = 256
const BIN_COUNT = FFT_SIZE / 2 // 128

/**
 * Manages background soundtrack playback plus a real-time Web Audio AnalyserNode
 * feeding zero-rerender 60fps bass/mid/high/spectrum data into the 3D DNA shader
 * and bottom acoustic waveform.
 */
export function useSiteAudio(src: string, initialVolume = 0.45): SiteAudioController {
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolumeState] = useState(initialVolume)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  const audioElRef = useRef<HTMLAudioElement | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const rawBinsRef = useRef<Uint8Array<ArrayBuffer>>(new Uint8Array(new ArrayBuffer(BIN_COUNT)))

  const reactiveRef = useRef<AudioReactiveFrame>({
    playing: false,
    bass: 0,
    mid: 0,
    high: 0,
    level: 0,
    bins: new Uint8Array(64),
  })

  // Create persistent audio element once
  useEffect(() => {
    const audio = new Audio(src)
    audio.loop = true
    audio.preload = 'none'
    audio.crossOrigin = 'anonymous'
    audio.volume = initialVolume
    audioElRef.current = audio

    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration)
    }
    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime)
    }
    const onPlay = () => {
      setPlaying(true)
      reactiveRef.current.playing = true
    }
    const onPause = () => {
      setPlaying(false)
      reactiveRef.current.playing = false
    }

    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)

    return () => {
      audio.pause()
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.src = ''
      audioElRef.current = null
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close()
      }
      audioCtxRef.current = null
      analyserRef.current = null
    }
  }, [src, initialVolume])

  // Real-time 60fps FFT analysis loop (runs only while playing or decaying to zero)
  useEffect(() => {
    let raf = 0

    const tick = () => {
      const frame = reactiveRef.current
      const analyser = analyserRef.current
      const audio = audioElRef.current
      const isLive = Boolean(audio && !audio.paused && !audio.muted)

      if (analyser && isLive) {
        const raw = rawBinsRef.current
        analyser.getByteFrequencyData(raw)

        let bassSum = 0
        for (let i = 1; i <= 8; i++) bassSum += raw[i]
        const rawBass = Math.pow(bassSum / (8 * 255), 1.35)

        let midSum = 0
        for (let i = 9; i <= 36; i++) midSum += raw[i]
        const rawMid = midSum / (28 * 255)

        let highSum = 0
        for (let i = 37; i <= 80; i++) highSum += raw[i]
        const rawHigh = highSum / (44 * 255)

        frame.bass =
          rawBass > frame.bass
            ? frame.bass + (rawBass - frame.bass) * 0.52
            : frame.bass + (rawBass - frame.bass) * 0.16
        frame.mid += (rawMid - frame.mid) * 0.25
        frame.high += (rawHigh - frame.high) * 0.25
        frame.level = Math.min(1, frame.bass * 0.55 + frame.mid * 0.35 + frame.high * 0.2)

        for (let i = 0; i < 64; i++) {
          frame.bins[i] = raw[i]
        }
        raf = window.requestAnimationFrame(tick)
      } else {
        frame.bass *= 0.86
        frame.mid *= 0.86
        frame.high *= 0.86
        frame.level *= 0.86
        let remaining = frame.bass + frame.mid + frame.high + frame.level
        for (let i = 0; i < 64; i++) {
          frame.bins[i] = Math.floor(frame.bins[i] * 0.82)
          remaining += frame.bins[i]
        }
        if (remaining > 0.01) {
          raf = window.requestAnimationFrame(tick)
        } else {
          frame.bass = 0
          frame.mid = 0
          frame.high = 0
          frame.level = 0
        }
      }
    }

    if (playing || reactiveRef.current.level > 0) {
      raf = window.requestAnimationFrame(tick)
    }
    return () => window.cancelAnimationFrame(raf)
  }, [playing])

  const ensureAnalyser = useCallback(() => {
    const audio = audioElRef.current
    if (!audio || audioCtxRef.current) return
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return
      const ctx = new Ctx()
      const source = ctx.createMediaElementSource(audio)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = FFT_SIZE
      analyser.smoothingTimeConstant = 0.74
      source.connect(analyser)
      analyser.connect(ctx.destination)
      audioCtxRef.current = ctx
      analyserRef.current = analyser
    } catch {
      // Fallback: play audio cleanly without analyser if restricted
    }
  }, [])

  const play = useCallback(async () => {
    const audio = audioElRef.current
    if (!audio) return false
    ensureAnalyser()
    try {
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        await audioCtxRef.current.resume()
      }
      await audio.play()
      return true
    } catch {
      return false
    }
  }, [ensureAnalyser])

  const pause = useCallback(() => {
    audioElRef.current?.pause()
  }, [])

  const toggle = useCallback(async () => {
    const audio = audioElRef.current
    if (!audio) return
    if (audio.paused) {
      await play()
    } else {
      pause()
    }
  }, [play, pause])

  const seek = useCallback((seconds: number) => {
    const audio = audioElRef.current
    if (!audio || !Number.isFinite(audio.duration)) return
    const clamped = Math.max(0, Math.min(audio.duration, seconds))
    audio.currentTime = clamped
    setCurrentTime(clamped)
  }, [])

  const setVolume = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(1, next))
    setVolumeState(clamped)
    const audio = audioElRef.current
    if (audio) {
      audio.volume = clamped
      if (clamped > 0 && audio.muted) {
        audio.muted = false
        setMuted(false)
      }
    }
  }, [])

  const toggleMute = useCallback(() => {
    const audio = audioElRef.current
    if (!audio) return
    const nextMuted = !audio.muted
    audio.muted = nextMuted
    setMuted(nextMuted)
  }, [])

  return {
    playing,
    muted,
    volume,
    currentTime,
    duration,
    play,
    pause,
    toggle,
    seek,
    setVolume,
    toggleMute,
    reactiveRef,
  }
}
