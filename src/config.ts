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
    // Drop your own screenshots into bio-site/public/cernia/ anytime
    gallery: [
      {
        id: 'studio',
        code: '01',
        title: 'Web Studio',
        route: 'bot.c0mplex.site',
        liveUrl: 'https://bot.c0mplex.site',
        caption: 'Unified sidebar workspace with live status, instant launch and 7 built-in tools.',
        highlights: ['7 Workspaces', 'No Login', '30m Auto-Delete'],
        image: '/cernia/studio.webp',
      },
      {
        id: 'download',
        code: '02',
        title: 'Multi-Source Download',
        route: 'bot.c0mplex.site/download',
        liveUrl: 'https://bot.c0mplex.site/download',
        caption: 'Auto-detects videos, stories, photo albums, Live Photos and avatars up to 4K 60fps.',
        highlights: ['Up to 4K 60fps', '10 Platforms', 'Stories & Albums'],
        image: '/cernia/download.webp',
      },
      {
        id: 'editor',
        code: '03',
        title: 'Browser Video Editor',
        route: 'bot.c0mplex.site/edit',
        liveUrl: 'https://bot.c0mplex.site/edit',
        caption: 'Drag-to-crop framing, speed ramp, color tone, fade, reverse and full-res frame snap.',
        highlights: ['Drag-to-Crop', '6 Edit Tabs', 'Frame Snap'],
        image: '/cernia/editor.webp',
      },
      {
        id: 'kit',
        code: '04',
        title: 'Discord Kit & Suite',
        route: 'bot.c0mplex.site/discord-kit',
        liveUrl: 'https://bot.c0mplex.site/discord-kit',
        caption: 'Build Discord-ready animated emoji, APNG stickers and normalized soundboards in one click.',
        highlights: ['Emoji <=256KB', 'Sticker <=512KB', 'Soundboard <=5s'],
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
