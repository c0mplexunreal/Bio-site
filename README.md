<div align="center">

# c0mplex.site

Personal dossier & interactive portfolio for **c0mplex** — developer & rhythm gamer.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=070708)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-A78BFA?style=flat-square&logo=vite&logoColor=070708)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=070708)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-white?style=flat-square&logo=three.js&logoColor=070708)

</div>

---

## Chapters

The site is structured as a persistent 4-chapter stage driven by GSAP transitions (mouse wheel, arrow/page keys, touch swipe, or the bottom timecode scrubber):

| Timecode | Chapter | Highlights |
|---|---|---|
| `00:00` | **Intro** | Profile, tech stack, live Discord RPC via Lanyard, shutter-locked portrait frame |
| `00:15` | **Cernia** | Active project spotlight — [Cernia-Desktop](https://github.com/c0mplexunreal/Cernia-Desktop) (C++20 / Qt 6 / FFmpeg / D3D11) |
| `00:30` | **osu!** | Live `osu!standard` profile stats via Cloudflare Pages Function (`/api/osu`) |
| `00:45` | **Archive** | Projects index (`Cernia-Desktop`, `Cernia-Web`) and social / email links |

## Features

- **3D WebGL DNA Scene** with bioluminescent particles and audio-reactive pulse
- **Beatmap Waveform Field** & custom desktop **osu! cursor** with trail
- **Floating Music Dock** with vinyl player & Web Audio reactivity
- **Live Integrations** for Discord presence (Lanyard) and osu! v2 API
- **Centralized Config** — edit profile, stack, audio, projects, and links in `src/config.ts`

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Environment Variables (Cloudflare Pages)

Optional, for live osu! stats on `/api/osu`:

| Variable | Description |
|---|---|
| `OSU_CLIENT_ID` | OAuth client ID from your osu! account settings |
| `OSU_CLIENT_SECRET` | OAuth client secret from your osu! account settings |

If omitted, the endpoint returns `{ "live": false }` cleanly and the frontend falls back gracefully.

## Project Structure

```text
bio-site/
├── functions/api/osu.ts   # Cloudflare Pages Function for osu! API v2
├── public/                # Portrait, audio, covers, icons & OG embed
└── src/
    ├── config.ts          # Central site configuration
    ├── motion.ts          # GSAP helpers (magnetic, editorial glare)
    ├── App.tsx            # 4-chapter stacked stage & navigation
    ├── index.css          # Theme tokens & custom animations
    ├── hooks/             # useLanyard, useOsuStats, useSiteAudio
    └── components/        # WebGL DNA, Cernia spotlight, MusicDock, OsuCard, ...
```

## License

Licensed under the [MIT License](LICENSE).

## Contact

- **Email:** [dtc255030027@ms.ictu.edu.vn](mailto:dtc255030027@ms.ictu.edu.vn)
- **Discord:** `@c0mplexisreal`
- **GitHub:** [Cernia-Desktop](https://github.com/c0mplexunreal/Cernia-Desktop) · [Cernia-Web](https://github.com/c0mplexunreal/Cernia-Web)
