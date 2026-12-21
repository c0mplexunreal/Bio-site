import type { ToolIconId } from '../config'

export function ToolIcon({ id, className = 'h-4 w-4' }: { id: ToolIconId; className?: string }) {
  switch (id) {
    case 'typescript':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M3 3h18v18H3V3zm10.8 11.4v-1.7h-2.5V19H9.5v-6.3H7V11h6.8v3.4zm1.1 3.7c.6.4 1.5.7 2.5.7 1.8 0 3.1-.9 3.1-2.5 0-1.3-.7-2-2.2-2.6l-.7-.3c-.7-.3-1-.5-1-1 0-.5.4-.8 1.1-.8.7 0 1.2.2 1.7.6l.9-1.3c-.6-.5-1.5-.8-2.6-.8-1.7 0-2.9 1-2.9 2.4 0 1.3.7 2 2.1 2.5l.7.3c.8.3 1.1.6 1.1 1.1 0 .6-.5.9-1.3.9-.8 0-1.5-.3-2.1-.8l-.4 1.6z" />
        </svg>
      )
    case 'react':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
        </svg>
      )
    case 'python':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8V6h4v.7H6.5S3 6.3 3 10.6c0 4.3 2.4 4.1 2.4 4.1h1.4v-2.1s-.1-2.4 2.4-2.4h4.1s2.3 0 2.3-2.2V4.3S15.9 2 11.9 2zm-2.3 1.5a.8.8 0 110 1.6.8.8 0 010-1.6zM12.1 22c4.1 0 3.8-1.8 3.8-1.8V18h-4v-.7h5.6S21 17.7 21 13.4c0-4.3-2.4-4.1-2.4-4.1h-1.4v2.1s.1 2.4-2.4 2.4h-4.1s-2.3 0-2.3 2.2v3.7S8.1 22 12.1 22zm2.3-1.5a.8.8 0 110-1.6.8.8 0 010 1.6z" />
        </svg>
      )
    case 'fastapi':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-.5 4.2h5.1L12.7 11h3.5l-6.8 6.8 1.4-4.8H7.8l3.7-6.8z" />
        </svg>
      )
    case 'discordpy':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.3 4.4A19.8 19.8 0 0015.4 2.9l-.7 1.3a18.3 18.3 0 00-5.4 0L8.6 2.9a19.8 19.8 0 00-4.9 1.5C.5 9.1-.3 13.6.1 18.1a19.9 19.9 0 006 3l1.3-2c-.7-.3-1.3-.6-1.9-.9l.4-.3a13.9 13.9 0 0012.2 0l.4.3c-.6.3-1.2.6-1.9.9l1.3 2a19.8 19.8 0 006-3c.5-5.2-.8-9.7-3.6-13.7zM8 15.3c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4zm8 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4z" />
        </svg>
      )
    case 'ffmpeg':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h6L4 11v6L16 5h4L8 17v2h6l6-6v6" />
        </svg>
      )
    case 'tailwind':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C15.6 7.2 14.5 6 12 6zM7 12c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C10.6 13.2 9.5 12 7 12z" />
        </svg>
      )
    case 'vite':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 4L12 21 3 4l9 3 9-3z" />
          <path d="M12 7l2.5 5H11l1 5" />
        </svg>
      )
    case 'cloudflare':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.5 18H6.2a3.7 3.7 0 01-.4-7.4A5.5 5.5 0 0116.4 9a4 4 0 011.1 9z" />
        </svg>
      )
    case 'nodejs':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
          <polygon points="12 2 20.5 7 20.5 17 12 22 3.5 17 3.5 7 12 2" />
          <path d="M9.5 15V9l5 6V9" />
        </svg>
      )
    case 'git':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="6" cy="6" r="2.2" />
          <circle cx="18" cy="8" r="2.2" />
          <circle cx="6" cy="18" r="2.2" />
          <path d="M6 8.2v7.6M15.8 8H11a3 3 0 00-3 3v4.8" />
        </svg>
      )
  }
}
