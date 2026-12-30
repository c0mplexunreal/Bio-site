export type OsuMode = 'osu' | 'taiko' | 'fruits' | 'mania'

export type SocialIconId =
  | 'facebook'
  | 'tiktok'
  | 'x'
  | 'github'
  | 'youtube'
  | 'instagram'
  | 'discord'
  | 'spotify'
  | 'email'
  | 'web'

export interface SocialLinkItem {
  id: SocialIconId
  label: string
  handle: string
  url: string
}

export interface ProjectItem {
  id: string
  name: string
  year: string
  status: string
  summary: string
  tags: string[]
  url?: string
  repoUrl?: string
}

export interface OsuFallbackStats {
  globalRank: number | null
  countryRank: number | null
  countryCode: string
  pp: number | null
  accuracy: number | null
  playCount: number | null
  playTimeSeconds: number | null
  maxCombo: number | null
  totalHits: number | null
  rankedScore: number | null
  replaysWatched: number | null
  level: number | null
  levelProgress: number | null
  joinDate: string | null
  gradeSSH: number | null
  gradeSS: number | null
  gradeSH: number | null
  gradeS: number | null
  gradeA: number | null
}

export const SITE_CONFIG = {
  profile: {
    displayName: 'c0mplex',
    location: 'VIETNAM',
    role: 'Developer / Rhythm Gamer',
    stack: [
      { label: 'LANG', ids: ['python', 'rust', 'cpp', 'c', 'javascript', 'typescript', 'kotlin'] },
      { label: 'STACK', ids: ['react', 'vite', 'tailwind', 'fastapi', 'qt6', 'ffmpeg', 'git'] },
      { label: 'IDE', ids: ['vscode', 'visualstudio', 'androidstudio', 'antigravity'] },
    ] as const,
  },

  artwork: {
    portrait: '/art/portrait.jpg',
    frameLabel: 'FRAME 01 // PORTRAIT',
  },

  music: {
    title: 'down (Original Full Ver.)',
    artist: 'ra_raxo3',
    audioUrl: '/audio/theme.mp3',
    coverUrl: '/audio/cover.webp',
    defaultVolume: 0.45,
  },

  discord: {
    userId: '880694639227699290',
    username: 'c0mplexisreal',
    profileUrl: 'https://discord.com/users/880694639227699290',
  },

  osu: {
    userId: '17125172',
    username: 'c0mplexisreal',
    mode: 'osu' as OsuMode,
    modeLabel: 'osu!standard',
    profileUrl: 'https://osu.ppy.sh/users/17125172/osu',
    fallback: {
      globalRank: null,
      countryRank: null,
      countryCode: 'VN',
      pp: null,
      accuracy: null,
      playCount: null,
      playTimeSeconds: null,
      maxCombo: null,
      totalHits: null,
      rankedScore: null,
      replaysWatched: null,
      level: null,
      levelProgress: null,
      joinDate: null,
      gradeSSH: null,
      gradeSS: null,
      gradeSH: null,
      gradeS: null,
      gradeA: null,
    } satisfies OsuFallbackStats,
  },

  cernia: {
    name: 'Cernia',
    tagline: 'Desktop Video & Motion Graphics Editor',
    status: 'IN DEVELOPMENT - v1.1.0-BETA',
    description:
      'Native Windows video and motion graphics editor built with C++20, Qt 6 Quick, FFmpeg C API, Direct3D 11 and WASAPI. Alight Motion-inspired layer stack in a Carbon Monochrome OLED UI.',
    repoUrl: 'https://github.com/c0mplexunreal/Cernia-Desktop',
    legacyUrl: 'https://github.com/c0mplexunreal/Cernia-Web',
    supportServerUrl: 'https://discord.gg/WJtaFq7NV6',
    logoPath: '/cernia-logo.svg',
    specs: [
      { label: 'Core', value: 'C++20 / Qt 6 Quick' },
      { label: 'Media', value: 'FFmpeg / D3D11VA' },
      { label: 'Encoding', value: 'NVENC / x264 / HEVC' },
      { label: 'Audio', value: '48 kHz WASAPI' },
    ],
    features: [
      {
        code: '01',
        title: 'Layer Stack Timeline',
        detail: 'Video, Image, Audio, Text, Shapes, Null and 2.5D Camera layers with parenting, masking groups and batch edits.',
        tags: ['Alight Motion 5.x', 'Masking', 'Parenting'],
      },
      {
        code: '02',
        title: '6-Mode Graph Editor',
        detail: 'Keyframe transforms, typography, speed ramps and FX using Cubic Bezier, Bounce, Elastic, Cycle, Random and Step curves.',
        tags: ['Curves', 'Speed Ramp', 'Beat Markers'],
      },
      {
        code: '03',
        title: '191 FX & 18 Blend Modes',
        detail: 'Alight Motion effect library with D3D11 HLSL compute shaders and multi-threaded row-parallel processing across 12 categories.',
        tags: ['191 Effects', 'HLSL Compute', 'Multi-Thread'],
      },
      {
        code: '04',
        title: 'Native Hardware Pipeline',
        detail: 'Automatic D3D11VA decoding, NVENC encoding with CPU fallback, portable bundles and full-res PNG Alpha export.',
        tags: ['D3D11VA', 'NVENC', 'Win64'],
      },
    ],
  },

  socials: [
    {
      id: 'facebook',
      label: 'Facebook',
      handle: 'c0mplexisreal07',
      url: 'https://www.facebook.com/c0mplexisreal07/',
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      handle: '@c0mplexisreal',
      url: 'https://www.tiktok.com/@c0mplexisreal',
    },
    {
      id: 'x',
      label: 'X',
      handle: '@XunQuang653646',
      url: 'https://x.com/XunQuang653646',
    },
    {
      id: 'email',
      label: 'Email',
      handle: 'dtc255030027@ms.ictu.edu.vn',
      url: 'mailto:dtc255030027@ms.ictu.edu.vn',
    },
  ] satisfies SocialLinkItem[],

  projects: [
    {
      id: 'cernia-desktop',
      name: 'Cernia-Desktop',
      year: '2026',
      status: 'Active',
      summary:
        'Native Windows video and motion graphics editor built with C++20, Qt 6 Quick, FFmpeg, Direct3D 11 and WASAPI.',
      tags: ['C++20', 'Qt 6', 'FFmpeg', 'D3D11'],
      repoUrl: 'https://github.com/c0mplexunreal/Cernia-Desktop',
    },
    {
      id: 'cernia-web',
      name: 'Cernia-Web',
      year: '2025–2026',
      status: 'Archived',
      summary:
        'Web media studio for multi-platform downloading, target-size compression and format/GIF conversion.',
      tags: ['Web', 'Media', 'FFmpeg'],
      repoUrl: 'https://github.com/c0mplexunreal/Cernia-Web',
    },
    {
      id: 'bio-site',
      name: 'Bio-site',
      year: '2026',
      status: 'Open Source',
      summary:
        'Interactive 4-chapter personal dossier with WebGL DNA, live Discord/osu! integrations and audio-reactive UI.',
      tags: ['React', 'TypeScript', 'Three.js', 'GSAP'],
      url: 'https://c0mplex.site',
      repoUrl: 'https://github.com/c0mplexunreal/Bio-site',
    },
  ] satisfies ProjectItem[],
} as const
