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

export type ToolIconId =
  | 'typescript'
  | 'react'
  | 'python'
  | 'fastapi'
  | 'discordpy'
  | 'ffmpeg'
  | 'tailwind'
  | 'vite'
  | 'cloudflare'
  | 'nodejs'
  | 'git'

export interface ToolkitItem {
  id: ToolIconId
  label: string
}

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
 * Update your Discord UID, osu! ID, social links, portrait artwork or projects
 * in this single file and push to GitHub to redeploy automatically.
 */
export const SITE_CONFIG = {
  profile: {
    displayName: 'c0mplex',
    location: 'VIETNAM',
    role: 'Independent Developer & Rhythm Gamer',
    bio: 'Building fast local media tools, Discord apps and clean web interfaces. Playing osu!standard between deploys.',
  },

  /**
   * Portrait artwork displayed in the Intro monochrome-to-color frame.
   * Drop your image into bio-site/public/art/ and update this path.
   */
  artwork: {
    portrait: '/art/portrait.jpg',
    frameLabel: 'FRAME 01 // PORTRAIT',
    frameMeta: 'HOVER FOR CHROMA',
  },

  discord: {
    userId: '880694639227699290',
    username: 'c0mplexisreal',
    profileUrl: 'https://discord.com/users/880694639227699290',
  },

  osu: {
    userId: '17125172',
    username: 'c0mplexisreal',
    mode: 'osu' as OsuMode, // 'osu' (std) | 'mania' | 'taiko' | 'fruits'
    modeLabel: 'osu!standard',
    profileUrl: 'https://osu.ppy.sh/users/17125172/osu',
    /**
     * Used when live osu! API v2 env vars are not set yet on Cloudflare Pages.
     * Optionally fill your own numbers here as offline fallback.
     */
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

  /** Daily developer toolkit with crisp brand icons */
  toolkit: [
    { id: 'typescript', label: 'TypeScript' },
    { id: 'react', label: 'React' },
    { id: 'python', label: 'Python' },
    { id: 'fastapi', label: 'FastAPI' },
    { id: 'discordpy', label: 'discord.py' },
    { id: 'ffmpeg', label: 'FFmpeg' },
  ] satisfies ToolkitItem[],

  cernia: {
    name: 'Cernia',
    tagline: 'User-Installable Discord App & Local Web Media Studio',
    description:
      'Download media from 10 platforms up to 4K 60fps, trim and reframe clips directly in the browser and compress videos under 8 MB for Discord with zero third-party APIs.',
    webUrl: 'https://bot.c0mplex.site',
    supportServerUrl: 'https://discord.gg/WJtaFq7NV6',
    logoPath: '/cernia-logo.png',
    platforms: ['YouTube', 'TikTok', 'X', 'Instagram', 'Facebook', 'Pixiv', 'SoundCloud', 'Spotify'],
    specs: [
      { label: 'Sources', value: '10 Platforms' },
      { label: 'Formats', value: '19 Video / Audio / Image' },
      { label: 'Editor', value: 'Trim / 9:16 / Filters' },
      { label: 'Engine', value: '100% Local FFmpeg' },
    ],
  },

  /**
   * Add, remove or reorder social links at any time.
   * Supported ids: facebook, tiktok, x, github, youtube, instagram, discord, spotify, email, web
   */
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
    // Example - uncomment to add more socials later:
    // {
    //   id: 'github',
    //   label: 'GitHub',
    //   handle: 'c0mplex',
    //   url: 'https://github.com/your-username',
    // },
  ] satisfies SocialLinkItem[],

  /**
   * Past & upcoming projects archive (outside Cernia).
   * Leave empty to show a clean standby row or add entries using the template below.
   */
  projects: [
    // {
    //   id: 'sample-project',
    //   name: 'Project Name',
    //   year: '2026',
    //   status: 'Shipped',
    //   summary: 'Short one-line description of what this project does.',
    //   tags: ['TypeScript', 'Python'],
    //   url: 'https://example.com',
    //   repoUrl: 'https://github.com/user/repo',
    // },
  ] satisfies ProjectItem[],
} as const
