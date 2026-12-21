/**
 * Cloudflare Pages Function: GET /api/osu?id=17125172&mode=osu
 *
 * Configure these encrypted environment variables in Cloudflare Pages -> Settings -> Variables:
 *   OSU_CLIENT_ID      (from https://osu.ppy.sh/home/account/edit#oauth)
 *   OSU_CLIENT_SECRET
 *
 * If not configured yet, returns { live: false } cleanly so the frontend shows its fallback card.
 */

interface Env {
  OSU_CLIENT_ID?: string
  OSU_CLIENT_SECRET?: string
}

interface PagesContext {
  request: Request
  env: Env
}

interface OsuTokenCache {
  token: string
  expiresAt: number
}

const VALID_MODES = new Set(['osu', 'taiko', 'fruits', 'mania'])
let cachedToken: OsuTokenCache | null = null

async function getAccessToken(clientId: string, clientSecret: string): Promise<string> {
  const now = Date.now()
  if (cachedToken && cachedToken.expiresAt - 60_000 > now) {
    return cachedToken.token
  }

  const res = await fetch('https://osu.ppy.sh/oauth/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      client_id: Number(clientId),
      client_secret: clientSecret,
      grant_type: 'client_credentials',
      scope: 'public',
    }),
  })

  if (!res.ok) {
    throw new Error(`osu! OAuth failed (${res.status})`)
  }

  const data = (await res.json()) as { access_token: string; expires_in: number }
  cachedToken = {
    token: data.access_token,
    expiresAt: now + (data.expires_in || 3600) * 1000,
  }
  return cachedToken.token
}

function jsonResponse(payload: unknown, maxAgeSec = 300): Response {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': `public, max-age=${maxAgeSec}, s-maxage=${maxAgeSec}`,
    },
  })
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const clientId = (context.env.OSU_CLIENT_ID || '').trim()
  const clientSecret = (context.env.OSU_CLIENT_SECRET || '').trim()

  if (!clientId || !clientSecret) {
    return jsonResponse({ live: false, reason: 'missing_credentials' }, 60)
  }

  const reqUrl = new URL(context.request.url)
  const rawId = (reqUrl.searchParams.get('id') || '17125172').trim()
  const rawMode = (reqUrl.searchParams.get('mode') || 'osu').trim().toLowerCase()

  if (!/^[a-zA-Z0-9_-]{1,32}$/.test(rawId)) {
    return jsonResponse({ live: false, reason: 'invalid_user' }, 60)
  }
  const mode = VALID_MODES.has(rawMode) ? rawMode : 'osu'

  try {
    const token = await getAccessToken(clientId, clientSecret)
    const userRes = await fetch(
      `https://osu.ppy.sh/api/v2/users/${encodeURIComponent(rawId)}/${encodeURIComponent(mode)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      },
    )

    if (!userRes.ok) {
      return jsonResponse({ live: false, reason: `osu_http_${userRes.status}` }, 60)
    }

    const u = (await userRes.json()) as {
      id: number
      username: string
      avatar_url?: string
      cover_url?: string
      country_code?: string
      is_online?: boolean
      join_date?: string
      statistics?: {
        global_rank?: number | null
        country_rank?: number | null
        pp?: number | null
        hit_accuracy?: number | null
        play_count?: number | null
        play_time?: number | null
        maximum_combo?: number | null
        total_hits?: number | null
        ranked_score?: number | null
        replays_watched_by_others?: number | null
        level?: { current?: number | null; progress?: number | null }
        grade_counts?: { ss?: number; ssh?: number; s?: number; sh?: number; a?: number }
      }
    }

    const stats = u.statistics || {}
    const grades = stats.grade_counts || {}

    return jsonResponse(
      {
        live: true,
        userId: String(u.id),
        username: u.username,
        mode,
        avatarUrl: u.avatar_url || `https://a.ppy.sh/${u.id}`,
        coverUrl: u.cover_url || null,
        countryCode: u.country_code || 'VN',
        isOnline: Boolean(u.is_online),
        joinDate: u.join_date || null,
        globalRank: stats.global_rank ?? null,
        countryRank: stats.country_rank ?? null,
        pp: typeof stats.pp === 'number' ? Math.round(stats.pp) : null,
        accuracy: typeof stats.hit_accuracy === 'number' ? Number(stats.hit_accuracy.toFixed(2)) : null,
        playCount: stats.play_count ?? null,
        playTimeSeconds: stats.play_time ?? null,
        maxCombo: stats.maximum_combo ?? null,
        totalHits: stats.total_hits ?? null,
        rankedScore: stats.ranked_score ?? null,
        replaysWatched: stats.replays_watched_by_others ?? null,
        level: stats.level?.current ?? null,
        levelProgress: stats.level?.progress ?? null,
        gradeSSH: grades.ssh ?? null,
        gradeSS: grades.ss ?? null,
        gradeSH: grades.sh ?? null,
        gradeS: grades.s ?? null,
        gradeA: grades.a ?? null,
      },
      300,
    )
  } catch {
    return jsonResponse({ live: false, reason: 'fetch_error' }, 60)
  }
}
