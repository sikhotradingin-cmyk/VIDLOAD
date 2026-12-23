export type PlatformKey = 'instagram' | 'facebook' | 'snapchat' | 'youtube' | 'original' | 'unknown';

export function VidloadMark({ size = 30 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" width={size} height={size} className="brand-mark">
      <rect width="32" height="32" rx="9" fill="#4F46E5" />
      <path
        d="M9.5 9.5L16 22.5L22.5 9.5M16 7.5V16.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Simple Icons (CC0 1.0) geometric path data for Instagram glyph.
 * Respects brand visual proportions without distorting aspect ratio.
 */
export function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className="plat-icon plat-icon-instagram"
      fill="none"
    >
      <path
        d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"
        fill="#E4405F"
      />
    </svg>
  );
}

/**
 * Simple Icons (CC0 1.0) geometric path data for Facebook circle glyph.
 */
export function FacebookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className="plat-icon plat-icon-facebook"
      fill="none"
    >
      <path
        d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
        fill="#1877F2"
      />
    </svg>
  );
}

/**
 * Simple Icons (CC0 1.0) geometric path data for Snapchat ghost glyph
 * framed on official #FFFC00 rounded square with #111827 outline for light-canvas contrast.
 */
export function SnapchatIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className="plat-icon plat-icon-snapchat"
      fill="none"
    >
      <rect x="0.75" y="0.75" width="22.5" height="22.5" rx="5.5" fill="#FFFC00" stroke="#111827" strokeWidth="1.2" />
      <path
        d="M12.02 4.6c-1.56 0-2.96.83-3.54 2.13-.26.6-.29 1.3-.24 2.1l.04.64c-.16.06-.42.1-.66.08-.34-.03-.6-.12-.81-.12-.36 0-.65.24-.65.58 0 .35.34.56.78.73.32.12.76.28.9.55.1.2-.01.47-.14.7-.51.96-1.42 1.85-2.55 2.24-.22.08-.38.23-.38.45 0 .34.43.55 1.15.66.22.04.34.14.37.36.04.26.1.48.4.48.24 0 .48-.1.9-.1.46 0 .82.12 1.24.42.54.38 1.22.84 2.47.84 1.24 0 1.92-.46 2.46-.84.42-.3.78-.42 1.24-.42.42 0 .66.1.9.1.3 0 .36-.22.4-.48.03-.22.15-.32.37-.36.72-.11 1.15-.32 1.15-.66 0-.22-.16-.37-.38-.45-1.13-.39-2.04-1.28-2.55-2.24-.13-.23-.24-.5-.14-.7.14-.27.58-.43.9-.55.44-.17.78-.38.78-.73 0-.34-.29-.58-.65-.58-.21 0-.47.09-.81.12-.24.02-.5-.02-.66-.08l.04-.64c.05-.8.02-1.5-.24-2.1-.58-1.3-1.98-2.13-3.54-2.13z"
        fill="#FFFFFF"
        stroke="#111827"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Simple Icons (CC0 1.0) geometric path data for YouTube play emblem.
 */
export function YouTubeIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className="plat-icon plat-icon-youtube"
      fill="none"
    >
      <path
        d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"
        fill="#FF0000"
      />
      <path d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="#FFFFFF" />
    </svg>
  );
}

export function LinkIcon({ size = 16 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

export function PasteIcon({ size = 15 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    </svg>
  );
}

export function DownloadIcon({ size = 16 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

export function ClearIcon({ size = 16 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function ShieldIcon({ size = 15 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

export function AlertIcon({ size = 16 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

export function ExternalLinkIcon({ size = 14 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

export function PlatformIcon({ platform, size = 18 }: { platform: PlatformKey; size?: number }) {
  switch (platform) {
    case 'instagram':
      return <InstagramIcon size={size} />;
    case 'facebook':
      return <FacebookIcon size={size} />;
    case 'snapchat':
      return <SnapchatIcon size={size} />;
    case 'youtube':
      return <YouTubeIcon size={size} />;
    case 'original':
      return <VidloadMark size={size} />;
    default:
      return <LinkIcon size={size} />;
  }
}
