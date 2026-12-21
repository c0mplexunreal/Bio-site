import { useEffect, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { AudioReactiveFrame } from '../hooks/useSiteAudio'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

interface DnaWebGLSceneProps {
  /** Active chapter index (0..3) controlling 3D camera rig & dynamic accent tint */
  chapterIdx: number
  /** Normalized chapter timeline progress (0..1) */
  progress: number
  /** Increments on every chapter transition to trigger 3D rotational spin surge */
  pulseSeq: number
  /** Travel direction of last chapter transition */
  pulseDir: 'down' | 'up'
  /** Raises bioluminescent breathing when listening to Spotify */
  audioActive: boolean
  /** Real-time Web Audio Analyser ref for live bass/kick reactivity */
  audioReactiveRef?: MutableRefObject<AudioReactiveFrame>
}

interface CameraPreset {
  pos: [number, number, number]
  lookAt: [number, number, number]
  roll: number
  accentHex: number
  secondaryHex: number
  bloomStrength: number
}

const CHAPTER_PRESETS: CameraPreset[] = [
  // 00:00 INTRO - Wide editorial hero vista, pure silver platinum
  {
    pos: [0.35, 0.15, 10.6],
    lookAt: [0.0, 0.0, 0.0],
    roll: -0.15,
    accentHex: 0xeef2ff,
    secondaryHex: 0xa5b4cf,
    bloomStrength: 0.96,
  },
  // 00:15 CERNIA - Sweeping low-angle close-up, cryo ice-blue accent
  {
    pos: [-3.4, -1.5, 7.8],
    lookAt: [0.85, 0.08, 0.0],
    roll: 0.12,
    accentHex: 0x67e8f9,
    secondaryHex: 0x0ea5e9,
    bloomStrength: 1.12,
  },
  // 00:30 OSU! - Energetic diagonal longitudinal fly-along, delicate sakura rose accent
  {
    pos: [3.75, 1.7, 7.4],
    lookAt: [-0.85, -0.12, 0.0],
    roll: -0.22,
    accentHex: 0xf9a8d4,
    secondaryHex: 0xf472b6,
    bloomStrength: 1.1,
  },
  // 00:45 ARCHIVE - Calm elevated panoramic overview, pure silver monochrome
  {
    pos: [0.0, 2.55, 12.2],
    lookAt: [0.0, -0.18, 0.0],
    roll: 0.05,
    accentHex: 0xf4f4f6,
    secondaryHex: 0xa1a1aa,
    bloomStrength: 0.9,
  },
]

const DNA_VERTEX_SHADER = /* glsl */ `
  attribute vec4 aParam; // x: u [0..1], y: phase/bridgeT, z: radialJitter, w: kind (0=A, 1=B, 2=rung, 3=spore)
  attribute vec3 aSeed;  // x: sizeSeed, y: twinklePhase, z: angleJitter

  uniform float uTime;
  uniform float uSpin;
  uniform float uSurge;
  uniform float uAudio;
  uniform float uBass;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uHoldEnergy;
  uniform vec2 uPulses[6]; // x: uOrigin [0..1], y: normalized age (0..1.05 active, >=2 inactive)

  varying float vDepth;
  varying float vKind;
  varying float vEnergy;
  varying float vEdgeFade;
  varying float vTwinkle;

  const float PI = 3.14159265359;

  void main() {
    float u = aParam.x;
    float p2 = aParam.y;
    float jitter = aParam.z;
    float kind = aParam.w;
    vKind = kind;

    // 6-slot simultaneous bio-electric wave ring buffer (overlapping pulses never interrupt each other)
    float pulseBoost = 0.0;
    if (kind < 2.5) {
      for (int i = 0; i < 6; i++) {
        float age = uPulses[i].y;
        if (age < 1.05) {
          float dist = abs(u - uPulses[i].x);
          float front = age * 1.08;
          float band = exp(-pow((dist - front) * 10.5, 2.0));
          pulseBoost += (1.0 - min(age, 1.0)) * band;
        }
      }
      pulseBoost = clamp(pulseBoost, 0.0, 1.75);
    }

    vec3 pos = vec3(0.0);
    float edgeFade = 1.0;

    if (kind < 2.5) {
      float x = (u - 0.5) * 21.8;
      edgeFade = pow(sin(clamp(u, 0.0, 1.0) * PI), 0.58);

      float carrierY = sin(u * PI * 2.2 + uTime * 0.42) * 0.72
                     + cos(u * PI * 4.1 - uTime * 0.28) * 0.22;
      float carrierZ = cos(u * PI * 1.9 - uTime * 0.34) * 0.68;

      float ptrU = uPointer.x * 0.5 + 0.5;
      float ptrProx = exp(-pow((u - ptrU) * 4.5, 2.0));
      carrierY += -uPointer.y * (0.62 + uHoldEnergy * 0.55) * ptrProx;
      pulseBoost = clamp(pulseBoost + uHoldEnergy * ptrProx * 0.85, 0.0, 1.85);

      float baseRadius = (1.72 + 0.28 * sin(u * PI))
                       * (1.0 + uSurge * 0.22 + uBass * 0.42 + pulseBoost * 0.24 + uAudio * 0.11 * sin(u * 18.0 - uTime * 3.8));
      float theta = u * PI * 6.0 + uSpin;

      if (kind < 1.5) {
        float strandAngle = theta + (kind > 0.5 ? PI : 0.0);
        vec3 center = vec3(
          x,
          carrierY + sin(strandAngle) * baseRadius,
          carrierZ + cos(strandAngle) * baseRadius
        );

        float orbitA = aSeed.z * PI * 2.0 + uTime * (0.55 + aSeed.x * 0.45);
        float tubeR = jitter * (1.0 + uSurge * 0.45 + uBass * 0.85 + pulseBoost * 0.6);
        vec3 radial = vec3(
          cos(orbitA) * tubeR * 0.55,
          sin(orbitA) * tubeR,
          cos(orbitA + 1.1) * tubeR
        );
        pos = center + radial;
      } else {
        vec3 posA = vec3(x, carrierY + sin(theta) * baseRadius, carrierZ + cos(theta) * baseRadius);
        vec3 posB = vec3(x, carrierY + sin(theta + PI) * baseRadius, carrierZ + cos(theta + PI) * baseRadius);
        float bridgeT = p2;
        pos = mix(posA, posB, bridgeT * 0.5 + 0.5);
        float vib = sin(uTime * 2.8 + aSeed.y * 12.0) * (0.03 + uAudio * 0.08 + uBass * 0.22 + pulseBoost * 0.08);
        pos.y += vib;
        pos.z += cos(uTime * 2.4 + aSeed.y * 10.0) * jitter * 0.4;
      }
    } else {
      pos = position;
      pos.x += sin(uTime * 0.18 + aSeed.y * 6.28) * 0.65;
      pos.y += cos(uTime * 0.22 + aSeed.z * 6.28) * 0.55;
      pos.z += sin(uTime * 0.16 + aSeed.x * 6.28) * 0.45;
      edgeFade = 0.72;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(1.6, -mvPosition.z);
    vDepth = clamp(1.0 - (dist - 3.8) / 13.0, 0.0, 1.0);
    vEdgeFade = edgeFade;
    vEnergy = clamp(uSurge * 0.68 + uBass * 1.15 + pulseBoost * 1.2 + uAudio * 0.35, 0.0, 1.85);
    vTwinkle = 0.74 + 0.26 * sin(uTime * (1.8 + aSeed.x * 2.4) + aSeed.y * 18.0);

    float baseSize = kind < 1.5
      ? (22.0 + aSeed.x * 26.0)
      : (kind < 2.5 ? (15.5 + aSeed.x * 13.5) : (14.0 + aSeed.x * 28.0));

    float sizeScale = 1.0 + uBass * 0.62 + pulseBoost * 0.8 + uSurge * 0.3;
    gl_PointSize = clamp((baseSize * sizeScale * uPixelRatio) / dist, 1.8, 42.0);
  }
`

const DNA_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAccentColor;
  uniform vec3 uSecondaryColor;

  varying float vDepth;
  varying float vKind;
  varying float vEnergy;
  varying float vEdgeFade;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Balanced bioluminescent glow: incandescent HDR core + creamy halo with pitch-dark obsidian contrast
    float sharpness = mix(5.4, 13.5, vDepth);
    float core = exp(-d * d * sharpness * 2.2);
    float halo = exp(-d * d * 6.0) * 0.44;
    float shape = core + halo;

    vec3 pureCore = vec3(1.0, 1.0, 1.0);
    vec3 tint = mix(uSecondaryColor, uAccentColor, vDepth);
    float tintStrength = vKind > 2.5 ? 0.72 : (vKind > 1.5 ? 0.62 : 0.54);
    vec3 col = mix(pureCore, tint, clamp((1.0 - core * 0.88) * (tintStrength + vEnergy * 0.24), 0.0, 0.9));

    float kindWeight = vKind < 1.5 ? 0.82 : (vKind < 2.5 ? 0.56 : 0.30);
    float depthAlpha = mix(0.16, 1.0, pow(vDepth, 1.12));
    float alpha = shape * kindWeight * depthAlpha * vEdgeFade * vTwinkle * (1.0 + vEnergy * 0.42);

    gl_FragColor = vec4(col * (1.38 + vEnergy * 0.72), clamp(alpha, 0.0, 0.98));
  }
`

const FILAMENT_VERTEX_SHADER = /* glsl */ `
  attribute float aU;
  attribute float aBridge; // -1.0 = Strand A, +1.0 = Strand B or intermediate rung endpoint

  uniform float uTime;
  uniform float uSpin;
  uniform float uSurge;
  uniform float uAudio;
  uniform float uBass;
  uniform vec2 uPointer;
  uniform float uHoldEnergy;
  uniform vec2 uPulses[6];

  varying float vEdgeFade;
  varying float vDepth;
  varying float vPulse;

  const float PI = 3.14159265359;

  void main() {
    float u = aU;
    float x = (u - 0.5) * 21.8;
    vEdgeFade = pow(sin(clamp(u, 0.0, 1.0) * PI), 0.65);

    float pulseBoost = 0.0;
    for (int i = 0; i < 6; i++) {
      float age = uPulses[i].y;
      if (age < 1.05) {
        float dist = abs(u - uPulses[i].x);
        float front = age * 1.08;
        pulseBoost += (1.0 - min(age, 1.0)) * exp(-pow((dist - front) * 10.5, 2.0));
      }
    }

    float carrierY = sin(u * PI * 2.2 + uTime * 0.42) * 0.72
                   + cos(u * PI * 4.1 - uTime * 0.28) * 0.22;
    float carrierZ = cos(u * PI * 1.9 - uTime * 0.34) * 0.68;

    float ptrU = uPointer.x * 0.5 + 0.5;
    float ptrProx = exp(-pow((u - ptrU) * 4.5, 2.0));
    carrierY += -uPointer.y * (0.62 + uHoldEnergy * 0.55) * ptrProx;
    pulseBoost = clamp(pulseBoost + uHoldEnergy * ptrProx * 0.85, 0.0, 1.85);
    vPulse = pulseBoost;

    float baseRadius = (1.72 + 0.28 * sin(u * PI))
                     * (1.0 + uSurge * 0.22 + uBass * 0.42 + pulseBoost * 0.24 + uAudio * 0.11 * sin(u * 18.0 - uTime * 3.8));
    float theta = u * PI * 6.0 + uSpin;

    vec3 posA = vec3(x, carrierY + sin(theta) * baseRadius, carrierZ + cos(theta) * baseRadius);
    vec3 posB = vec3(x, carrierY + sin(theta + PI) * baseRadius, carrierZ + cos(theta + PI) * baseRadius);
    vec3 pos = mix(posA, posB, aBridge * 0.5 + 0.5);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float dist = max(1.6, -mvPosition.z);
    vDepth = clamp(1.0 - (dist - 3.8) / 13.0, 0.0, 1.0);
  }
`

const FILAMENT_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAccentColor;
  uniform float uSurge;
  uniform float uOpacityScale;

  varying float vEdgeFade;
  varying float vDepth;
  varying float vPulse;

  void main() {
    vec3 col = mix(vec3(0.96, 0.98, 1.0), uAccentColor, 0.6 + vPulse * 0.32);
    float alpha = (0.11 + vDepth * 0.32 + uSurge * 0.18 + vPulse * 0.52) * vEdgeFade * uOpacityScale;
    gl_FragColor = vec4(col * 1.42, clamp(alpha, 0.0, 0.86));
  }
`

function buildDnaGeometry(isMobile: boolean): THREE.BufferGeometry {
  const strandPerHelix = isMobile ? 720 : 1200
  const rungCount = isMobile ? 34 : 46
  const pointsPerRung = isMobile ? 14 : 20
  const sporeCount = isMobile ? 220 : 420

  const total = strandPerHelix * 2 + rungCount * pointsPerRung + sporeCount
  const positions = new Float32Array(total * 3)
  const params = new Float32Array(total * 4)
  const seeds = new Float32Array(total * 3)

  let s = 421337
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }

  let cursor = 0

  for (let strand = 0; strand < 2; strand++) {
    for (let i = 0; i < strandPerHelix; i++) {
      const u = (i + (rand() - 0.5) * 0.6) / strandPerHelix
      const rNorm = Math.pow(rand(), 1.75) * 0.3 + 0.016
      params[cursor * 4] = Math.max(0.002, Math.min(0.998, u))
      params[cursor * 4 + 1] = 0
      params[cursor * 4 + 2] = rNorm
      params[cursor * 4 + 3] = strand

      seeds[cursor * 3] = rand()
      seeds[cursor * 3 + 1] = rand()
      seeds[cursor * 3 + 2] = rand()
      cursor++
    }
  }

  for (let r = 0; r < rungCount; r++) {
    const u = (r + 1) / (rungCount + 1)
    const half = pointsPerRung / 2
    for (let j = 0; j < pointsPerRung; j++) {
      const isSecondHalf = j >= half
      const localT = isSecondHalf ? (j - half) / Math.max(1, half - 1) : j / Math.max(1, half - 1)
      const bridgeT = isSecondHalf ? 0.085 + localT * 0.855 : -0.94 + localT * 0.855

      params[cursor * 4] = u
      params[cursor * 4 + 1] = bridgeT
      params[cursor * 4 + 2] = 0.04 + rand() * 0.08
      params[cursor * 4 + 3] = 2

      seeds[cursor * 3] = rand()
      seeds[cursor * 3 + 1] = rand()
      seeds[cursor * 3 + 2] = rand()
      cursor++
    }
  }

  for (let i = 0; i < sporeCount; i++) {
    positions[cursor * 3] = (rand() - 0.5) * 26.0
    positions[cursor * 3 + 1] = (rand() - 0.5) * 12.5
    positions[cursor * 3 + 2] = (rand() - 0.5) * 11.0 - 1.2

    params[cursor * 4] = rand()
    params[cursor * 4 + 1] = 0
    params[cursor * 4 + 2] = 0
    params[cursor * 4 + 3] = 3

    seeds[cursor * 3] = rand()
    seeds[cursor * 3 + 1] = rand()
    seeds[cursor * 3 + 2] = rand()
    cursor++
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aParam', new THREE.BufferAttribute(params, 4))
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3))
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 24)
  return geometry
}

function buildFilamentGeometry(bridgeVal: number): THREE.BufferGeometry {
  const segments = 150
  const positions = new Float32Array(segments * 3)
  const uAttr = new Float32Array(segments)
  const bridgeAttr = new Float32Array(segments)

  for (let i = 0; i < segments; i++) {
    uAttr[i] = i / (segments - 1)
    bridgeAttr[i] = bridgeVal
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aU', new THREE.BufferAttribute(uAttr, 1))
  geometry.setAttribute('aBridge', new THREE.BufferAttribute(bridgeAttr, 1))
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 24)
  return geometry
}

function buildRungSegmentsGeometry(rungCount: number): THREE.BufferGeometry {
  // 2 split segments per rung (4 vertices per rung) for hydrogen-bond center break
  const vertCount = rungCount * 4
  const positions = new Float32Array(vertCount * 3)
  const uAttr = new Float32Array(vertCount)
  const bridgeAttr = new Float32Array(vertCount)

  for (let r = 0; r < rungCount; r++) {
    const u = (r + 1) / (rungCount + 1)
    const base = r * 4
    // Segment 1: Strand A (-0.98) -> Center gap (-0.08)
    uAttr[base] = u
    bridgeAttr[base] = -0.98
    uAttr[base + 1] = u
    bridgeAttr[base + 1] = -0.08
    // Segment 2: Center gap (+0.08) -> Strand B (+0.98)
    uAttr[base + 2] = u
    bridgeAttr[base + 2] = 0.08
    uAttr[base + 3] = u
    bridgeAttr[base + 3] = 0.98
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aU', new THREE.BufferAttribute(uAttr, 1))
  geometry.setAttribute('aBridge', new THREE.BufferAttribute(bridgeAttr, 1))
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 24)
  return geometry
}

/**
 * Real-time WebGL Bioluminescent 3D Particle DNA + UnrealBloom scene.
 * Choreographs cinematic 3D camera angles and subtle chapter accent colors across all 4 chapters.
 */
export function DnaWebGLScene({
  chapterIdx,
  progress,
  pulseSeq,
  pulseDir,
  audioActive,
  audioReactiveRef,
}: DnaWebGLSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const chapterRef = useRef(chapterIdx)
  const progressRef = useRef(progress)
  const audioRef = useRef(audioActive)
  const surgeRef = useRef(0)
  const spinDirRef = useRef(1)
  const snapStaticRef = useRef<(() => void) | null>(null)

  chapterRef.current = chapterIdx
  progressRef.current = progress
  audioRef.current = audioActive

  useEffect(() => {
    if (pulseSeq <= 0) return
    surgeRef.current = 1.0
    spinDirRef.current = pulseDir === 'down' ? 1 : -1
  }, [pulseSeq, pulseDir])

  useEffect(() => {
    snapStaticRef.current?.()
  }, [chapterIdx])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isMobile = window.innerWidth < 768

    let renderer: THREE.WebGLRenderer | null = null
    let composer: EffectComposer | null = null
    let dnaGeometry: THREE.BufferGeometry | null = null
    let dnaMaterial: THREE.ShaderMaterial | null = null
    let filamentGeoA: THREE.BufferGeometry | null = null
    let filamentGeoB: THREE.BufferGeometry | null = null
    let filamentMaterial: THREE.ShaderMaterial | null = null
    let rungGeo: THREE.BufferGeometry | null = null
    let rungMaterial: THREE.ShaderMaterial | null = null
    let dom: HTMLCanvasElement | null = null
    let raf = 0
    let contextLost = false

    const cleanupFns: Array<() => void> = []

    const safeDispose = () => {
      snapStaticRef.current = null
      window.cancelAnimationFrame(raf)
      cleanupFns.forEach((fn) => fn())
      dnaGeometry?.dispose()
      dnaMaterial?.dispose()
      filamentGeoA?.dispose()
      filamentGeoB?.dispose()
      filamentMaterial?.dispose()
      rungGeo?.dispose()
      rungMaterial?.dispose()
      composer?.dispose()
      renderer?.dispose()
      if (dom && dom.parentNode === container) {
        container.removeChild(dom)
      }
    }

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    try {
      const getPixelRatio = () => Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75)

      let width = window.innerWidth
      let height = window.innerHeight
      let dpr = getPixelRatio()

      renderer.setPixelRatio(dpr)
      renderer.setSize(width, height)
      // Pure obsidian #070708 void with NoToneMapping so background never lifts to gray
      renderer.toneMapping = THREE.NoToneMapping
      const bgCol = new THREE.Color('#070708')
      renderer.setClearColor(bgCol, 1)

      dom = renderer.domElement
      dom.style.width = '100%'
      dom.style.height = '100%'
      dom.style.display = 'block'
      container.appendChild(dom)

      const onContextLost = (e: Event) => {
        e.preventDefault()
        contextLost = true
        window.cancelAnimationFrame(raf)
      }
      const onContextRestored = () => {
        contextLost = false
        lastNow = performance.now()
        if (!reducedMotion) {
          raf = window.requestAnimationFrame(renderFrame)
        }
      }
      dom.addEventListener('webglcontextlost', onContextLost, false)
      dom.addEventListener('webglcontextrestored', onContextRestored, false)
      cleanupFns.push(() => {
        dom?.removeEventListener('webglcontextlost', onContextLost)
        dom?.removeEventListener('webglcontextrestored', onContextRestored)
      })

      const scene = new THREE.Scene()
      scene.background = bgCol
      scene.fog = new THREE.FogExp2(bgCol, 0.032)

      const camera = new THREE.PerspectiveCamera(44, width / Math.max(1, height), 0.1, 60)
      const initialPreset = CHAPTER_PRESETS[chapterRef.current] ?? CHAPTER_PRESETS[0]
      camera.position.set(...initialPreset.pos)

      // Balanced HDR UnrealBloom: vivid glowing strands & orbs while obsidian void stays deep black
      composer = new EffectComposer(renderer)
      const renderPass = new RenderPass(scene, camera)
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        initialPreset.bloomStrength,
        0.6,
        0.34,
      )
      const outputPass = new OutputPass()
      composer.addPass(renderPass)
      composer.addPass(bloomPass)
      composer.addPass(outputPass)

      const currentAccent = new THREE.Color(initialPreset.accentHex)
      const currentSecondary = new THREE.Color(initialPreset.secondaryHex)
      const targetAccent = new THREE.Color(initialPreset.accentHex)
      const targetSecondary = new THREE.Color(initialPreset.secondaryHex)

      const pulseUniformVecs = Array.from({ length: 6 }, () => new THREE.Vector2(0.5, 2.0))

      const sharedUniforms = {
        uTime: { value: 0 },
        uSpin: { value: 0 },
        uSurge: { value: 0 },
        uAudio: { value: 0 },
        uBass: { value: 0 },
        uPixelRatio: { value: dpr },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uHoldEnergy: { value: 0 },
        uPulses: { value: pulseUniformVecs },
        uAccentColor: { value: currentAccent },
        uSecondaryColor: { value: currentSecondary },
      }

      // 1. ~3,400 Bioluminescent DNA + Base-Pair + Bokeh Spore Particles
      dnaGeometry = buildDnaGeometry(isMobile)
      dnaMaterial = new THREE.ShaderMaterial({
        vertexShader: DNA_VERTEX_SHADER,
        fragmentShader: DNA_FRAGMENT_SHADER,
        uniforms: sharedUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const dnaPoints = new THREE.Points(dnaGeometry, dnaMaterial)
      dnaPoints.frustumCulled = false
      scene.add(dnaPoints)

      // 2. Luminous Helical Backbone Filaments (Strand A & Strand B)
      filamentMaterial = new THREE.ShaderMaterial({
        vertexShader: FILAMENT_VERTEX_SHADER,
        fragmentShader: FILAMENT_FRAGMENT_SHADER,
        uniforms: {
          ...sharedUniforms,
          uOpacityScale: { value: 0.9 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      filamentGeoA = buildFilamentGeometry(-1.0)
      filamentGeoB = buildFilamentGeometry(1.0)
      const filamentA = new THREE.Line(filamentGeoA, filamentMaterial)
      const filamentB = new THREE.Line(filamentGeoB, filamentMaterial)
      filamentA.frustumCulled = false
      filamentB.frustumCulled = false
      scene.add(filamentA, filamentB)

      // 3. Molecular Hydrogen-Bond Base-Pair Rung Lines
      rungMaterial = new THREE.ShaderMaterial({
        vertexShader: FILAMENT_VERTEX_SHADER,
        fragmentShader: FILAMENT_FRAGMENT_SHADER,
        uniforms: {
          ...sharedUniforms,
          uOpacityScale: { value: 0.52 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      rungGeo = buildRungSegmentsGeometry(isMobile ? 34 : 46)
      const rungLines = new THREE.LineSegments(rungGeo, rungMaterial)
      rungLines.frustumCulled = false
      scene.add(rungLines)

      const camPos = new THREE.Vector3(...initialPreset.pos)
      const camLook = new THREE.Vector3(...initialPreset.lookAt)
      const targetCamPos = new THREE.Vector3(...initialPreset.pos)
      const targetCamLook = new THREE.Vector3(...initialPreset.lookAt)
      let currentRoll = initialPreset.roll

      const pointerTarget = new THREE.Vector2(0, 0)
      const pointerSmooth = new THREE.Vector2(0, 0)

      // 6-slot simultaneous pulse ring buffer (overlapping waves never cancel prior waves)
      const pulseSlots = Array.from({ length: 6 }, () => ({ origin: 0.5, startMs: -9999 }))
      let nextPulseSlot = 0
      let pointerHeld = false
      let holdEnergy = 0
      let lastEmitMs = 0
      let lastEmitU = -1

      let spinPhase = 0
      let smoothAudio = 0

      const emitPulse = (clientX: number, nowMs: number) => {
        const uOrigin = Math.max(0, Math.min(1, clientX / Math.max(1, width)))
        pulseSlots[nextPulseSlot].origin = uOrigin
        pulseSlots[nextPulseSlot].startMs = nowMs
        nextPulseSlot = (nextPulseSlot + 1) % pulseSlots.length
        lastEmitMs = nowMs
        lastEmitU = uOrigin
      }

      // Instant chapter sync for reduced-motion mode
      snapStaticRef.current = () => {
        if (!reducedMotion || contextLost || !composer) return
        const preset = CHAPTER_PRESETS[chapterRef.current] ?? CHAPTER_PRESETS[0]
        currentAccent.setHex(preset.accentHex)
        currentSecondary.setHex(preset.secondaryHex)
        bloomPass.strength = preset.bloomStrength
        camPos.set(...preset.pos)
        camLook.set(...preset.lookAt)
        currentRoll = preset.roll
        camera.position.copy(camPos)
        camera.lookAt(camLook)
        camera.rotation.z += currentRoll
        sharedUniforms.uSpin.value = progressRef.current * Math.PI * 1.15
        try {
          composer.render()
        } catch {
          // Ignore transient WebGL frame errors
        }
      }

      const onPointerMove = (e: PointerEvent) => {
        pointerTarget.x = (e.clientX / Math.max(1, width) - 0.5) * 2
        pointerTarget.y = (e.clientY / Math.max(1, height) - 0.5) * 2
        if (pointerHeld && !reducedMotion) {
          const nowMs = performance.now()
          const u = Math.max(0, Math.min(1, e.clientX / Math.max(1, width)))
          if (nowMs - lastEmitMs >= 125 || Math.abs(u - lastEmitU) >= 0.065) {
            emitPulse(e.clientX, nowMs)
          }
        }
      }

      const onPointerLeave = () => {
        pointerTarget.set(0, 0)
        pointerHeld = false
      }

      const onPointerDown = (e: PointerEvent) => {
        if (reducedMotion) return
        const target = e.target as HTMLElement | null
        if (target?.tagName === 'INPUT') return
        pointerTarget.x = (e.clientX / Math.max(1, width) - 0.5) * 2
        pointerTarget.y = (e.clientY / Math.max(1, height) - 0.5) * 2
        pointerHeld = true
        emitPulse(e.clientX, performance.now())
      }

      const onPointerUp = () => {
        pointerHeld = false
      }

      const onResize = () => {
        if (!renderer || !composer || contextLost) return
        width = window.innerWidth
        height = window.innerHeight
        dpr = getPixelRatio()
        camera.aspect = width / Math.max(1, height)
        camera.updateProjectionMatrix()
        renderer.setPixelRatio(dpr)
        renderer.setSize(width, height)
        composer.setSize(width, height)
        bloomPass.resolution.set(width, height)
        sharedUniforms.uPixelRatio.value = dpr
        if (reducedMotion) {
          try {
            composer.render()
          } catch {
            // Ignore transient WebGL frame errors
          }
        }
      }

      window.addEventListener('resize', onResize, { passive: true })
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('pointerleave', onPointerLeave, { passive: true })
      window.addEventListener('pointerdown', onPointerDown, { passive: true })
      window.addEventListener('pointerup', onPointerUp, { passive: true })
      window.addEventListener('pointercancel', onPointerUp, { passive: true })
      window.addEventListener('blur', onPointerUp)
      cleanupFns.push(() => {
        window.removeEventListener('resize', onResize)
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('pointerleave', onPointerLeave)
        window.removeEventListener('pointerdown', onPointerDown)
        window.removeEventListener('pointerup', onPointerUp)
        window.removeEventListener('pointercancel', onPointerUp)
        window.removeEventListener('blur', onPointerUp)
      })

      let lastNow = performance.now()

      const renderFrame = (now: number) => {
        if (contextLost || !composer) return
        const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000))
        lastNow = now

        const preset = CHAPTER_PRESETS[chapterRef.current] ?? CHAPTER_PRESETS[0]

        const live = audioReactiveRef?.current
        const liveBass = live ? live.bass : 0
        const liveLevel = live ? live.level : 0
        const audioTarget = Math.max(audioRef.current ? 0.55 : 0, liveLevel)

        surgeRef.current *= Math.pow(0.09, dt)
        if (surgeRef.current < 0.003) surgeRef.current = 0
        smoothAudio += (audioTarget - smoothAudio) * Math.min(1, dt * 7)

        pointerSmooth.lerp(pointerTarget, Math.min(1, dt * 4.5))
        sharedUniforms.uPointer.value.copy(pointerSmooth)

        targetAccent.setHex(preset.accentHex)
        targetSecondary.setHex(preset.secondaryHex)
        const colorLerp = Math.min(1, dt * 2.8)
        currentAccent.lerp(targetAccent, colorLerp)
        currentSecondary.lerp(targetSecondary, colorLerp)
        // Update 6-slot simultaneous pulse ring buffer + continuous hold energy stream
        let activePulseSum = 0
        for (let i = 0; i < pulseSlots.length; i++) {
          const slot = pulseSlots[i]
          const age = (now - slot.startMs) / 1400
          if (age >= 0 && age <= 1.05) {
            pulseUniformVecs[i].set(slot.origin, age)
            activePulseSum += 1 - Math.min(age, 1)
          } else {
            pulseUniformVecs[i].set(slot.origin, 2.0)
          }
        }

        const holdTarget = pointerHeld ? 1 : 0
        holdEnergy += (holdTarget - holdEnergy) * Math.min(1, dt * (pointerHeld ? 9 : 4.5))
        sharedUniforms.uHoldEnergy.value = holdEnergy

        // While holding pointer down without moving, keep emitting smooth rhythmic energy waves
        if (pointerHeld && !reducedMotion && now - lastEmitMs >= 260) {
          const clientX = (pointerTarget.x * 0.5 + 0.5) * width
          emitPulse(clientX, now)
        }

        bloomPass.strength +=
          (preset.bloomStrength +
            surgeRef.current * 0.38 +
            liveBass * 0.56 +
            Math.min(0.32, activePulseSum * 0.12 + holdEnergy * 0.16) -
            bloomPass.strength) *
          Math.min(1, dt * 8)

        spinPhase +=
          dt *
          (0.42 +
            smoothAudio * 0.45 +
            liveBass * 1.45 +
            holdEnergy * 0.55 +
            surgeRef.current * 3.8 * spinDirRef.current)
        sharedUniforms.uTime.value += dt
        sharedUniforms.uSpin.value = spinPhase + progressRef.current * Math.PI * 1.15
        sharedUniforms.uSurge.value = surgeRef.current
        sharedUniforms.uAudio.value = smoothAudio
        sharedUniforms.uBass.value = liveBass

        targetCamPos.set(
          preset.pos[0] + pointerSmooth.x * 1.15,
          preset.pos[1] - pointerSmooth.y * 0.72,
          preset.pos[2] - surgeRef.current * 0.65 - liveBass * 0.55,
        )
        targetCamLook.set(
          preset.lookAt[0] + pointerSmooth.x * 0.35,
          preset.lookAt[1] - pointerSmooth.y * 0.25,
          preset.lookAt[2],
        )

        const camLerp = Math.min(1, dt * 2.9)
        camPos.lerp(targetCamPos, camLerp)
        camLook.lerp(targetCamLook, camLerp)
        currentRoll += (preset.roll + pointerSmooth.x * 0.045 - currentRoll) * camLerp

        camera.position.copy(camPos)
        camera.lookAt(camLook)
        camera.rotation.z += currentRoll

        try {
          composer.render()
        } catch {
          contextLost = true
          return
        }

        if (!reducedMotion) {
          raf = window.requestAnimationFrame(renderFrame)
        }
      }

      renderFrame(performance.now())
    } catch {
      safeDispose()
      return
    }

    return safeDispose
  }, [])

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
