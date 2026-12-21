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
    bio: 'Just a quiet dev from Vietnam into minimal design, late-night music and clicking circles.',
  },

  artwork: {
    portrait: '/art/portrait.jpg',
    frameLabel: 'FRAME 01 // PORTRAIT',
    frameMeta: 'HOVER FOR COLOR',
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
    tagline: 'Discord App & Web Media Studio',
    description:
      'Download up to 4K 60fps, edit clips in the browser and shrink videos to fit Discord. Private and fast.',
    webUrl: 'https://bot.c0mplex.site',
    supportServerUrl: 'https://discord.gg/WJtaFq7NV6',
    logoPath: '/cernia-logo.png',
    platforms: ['YouTube', 'TikTok', 'X', 'Instagram', 'Facebook', 'Pixiv', 'Spotify', 'SoundCloud'],
    specs: [
      { label: 'Sources', value: '10 Platforms' },
      { label: 'Formats', value: '19 Formats' },
      { label: 'Editor', value: 'Drag Crop / FX / Snap' },
      { label: 'Privacy', value: '30m Auto-Delete' },
    ],
    // Drop your own screenshots into bio-site/public/cernia/ and set `image: '/cernia/...'` anytime
    gallery: [
      {
        id: 'studio',
        code: '01',
        title: 'Web Studio',
        caption: 'Sidebar workspace with live telemetry and quick launch.',
        image: '',
      },
      {
        id: 'download',
        code: '02',
        title: 'Multi-Source Download',
        caption: 'Live link scanner, 4K video, stories, avatars and albums.',
        image: '',
      },
      {
        id: 'editor',
        code: '03',
        title: 'Drag-to-Crop Editor',
        caption: 'Interactive 9:16 crop pan, color tone, fade, reverse and frame snap.',
        image: '',
      },
      {
        id: 'kit',
        code: '04',
        title: 'Discord Kit & Suite',
        caption: 'Animated Emoji, APNG Stickers, Audio Visualizer and EXIF Strip.',
        image: '',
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
