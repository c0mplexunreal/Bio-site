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

/**
 * ============================================================================
 * CENTRAL SITE CONFIG - EDIT EVERYTHING FOR c0mplex.site RIGHT HERE
 * ============================================================================
 */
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
    tagline: 'Web Media Studio',
    description:
      'Download media across 10 platforms, compress to target size and convert video, audio, images or GIFs. No login, auto-deleted in 10 minutes.',
    webUrl: 'https://cernia.c0mplex.site',
    supportServerUrl: 'https://discord.gg/WJtaFq7NV6',
    logoPath: '/cernia-logo.svg',
    platforms: [
      'YouTube',
      'TikTok',
      'Instagram',
      'Facebook',
      'X',
      'Pinterest',
      'Reddit',
      'Pixiv',
      'Spotify',
      'SoundCloud',
    ],
    specs: [
      { label: 'Sources', value: '10 Platforms' },
      { label: 'Tools', value: 'Download / Compress / Convert' },
      { label: 'GIF Engine', value: 'Target MB + Auto-Resize' },
      { label: 'Privacy', value: '10m Auto-Delete' },
    ],
    // Drop your own screenshots into bio-site/public/cernia/ anytime
    gallery: [
      {
        id: 'studio',
        code: '01',
        title: 'Web Studio',
        route: 'cernia.c0mplex.site',
        liveUrl: 'https://cernia.c0mplex.site',
        caption: 'Collapsible sidebar workspace with quick-launch access to all 10 platforms and core tools.',
        highlights: ['3 Core Tools', 'No Login', '10m Auto-Delete'],
        image: '/cernia/studio.webp',
      },
      {
        id: 'download',
        code: '02',
        title: 'Multi-Source Download',
        route: 'cernia.c0mplex.site/download',
        liveUrl: 'https://cernia.c0mplex.site/download',
        caption: 'Dedicated pages per platform with stories, photo albums and standalone thumbnail/cover downloads.',
        highlights: ['10 Platforms', 'Stories & Albums', 'Thumbnails'],
        image: '/cernia/download.webp',
      },
      {
        id: 'compress',
        code: '03',
        title: 'Target-Size Compress',
        route: 'cernia.c0mplex.site/compress',
        liveUrl: 'https://cernia.c0mplex.site/compress',
        caption: 'Shrink video, audio, images and GIFs down to an exact target size (up to 300 MB).',
        highlights: ['Video / Audio / Img', 'Target MB', 'Max 300 MB'],
        image: '/cernia/editor.webp',
      },
      {
        id: 'convert',
        code: '04',
        title: 'Convert & Video to GIF',
        route: 'cernia.c0mplex.site/convert/video-to-gif',
        liveUrl: 'https://cernia.c0mplex.site/convert/video-to-gif',
        caption: 'Format conversion plus deep GIF tuning: FPS, crop, aspect ratio, quality and target-MB auto-resize.',
        highlights: ['Up to 60s GIF', 'Deep Tuning', 'Auto-Resize'],
        image: '/cernia/discord-kit.webp',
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
  ] satisfies SocialLinkItem[],

  projects: [
    // {
    //   id: 'sample-project',
    //   name: 'Project Name',
    //   year: '2026',
    //   status: 'Shipped',
    //   summary: 'Short one-line description.',
    //   tags: ['WEB'],
    //   url: 'https://example.com',
    // },
  ] satisfies ProjectItem[],
} as const
