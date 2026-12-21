const MEDIA_PATH_RE = /(?:^|\/)api\/media\/([a-zA-Z0-9_-]{1,128})(?:\.(?:jpg|jpeg|webp|png))?(?:[?#].*)?$/i;

const GDRIVE_FILE_RE = /^https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i;
const GDRIVE_OPEN_RE = /^https?:\/\/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/i;
const DROPBOX_RE = /^https?:\/\/(?:www\.)?dropbox\.com\//i;

const LIKELY_VIEWER_PATTERNS: RegExp[] = [
  /^https?:\/\/(?:www\.)?kommodo\.ai\/i\//i,
  /^https?:\/\/(?:www\.)?ibb\.co\/(?!.*\/)/i,
  /^https?:\/\/(?:www\.)?postimg\.cc\//i,
  /^https?:\/\/(?:www\.)?imgur\.com\/(?!a\/|gallery\/)?[a-zA-Z0-9]+$/i,
  /^https?:\/\/(?:www\.)?pinterest\.[^/]+\/pin\//i,
  /^https?:\/\/(?:www\.)?instagram\.com\/(?:p|reel)\//i,
  /^https?:\/\/(?:www\.)?photos\.google\.com\//i,
];

export function extractMediaIdFromUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  const match = MEDIA_PATH_RE.exec(trimmed);
  return match ? match[1] : null;
}

export function normalizeDirectImageUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  const gdriveFile = GDRIVE_FILE_RE.exec(trimmed);
  if (gdriveFile) {
    return `https://lh3.googleusercontent.com/d/${gdriveFile[1]}`;
  }

  const gdriveOpen = GDRIVE_OPEN_RE.exec(trimmed);
  if (gdriveOpen) {
    return `https://lh3.googleusercontent.com/d/${gdriveOpen[1]}`;
  }

  if (DROPBOX_RE.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      parsed.searchParams.delete('dl');
      parsed.searchParams.set('raw', '1');
      return parsed.toString();
    } catch {
      return trimmed;
    }
  }

  return trimmed;
}

export function isLikelyWebpageShareUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (extractMediaIdFromUrl(trimmed)) return false;
  return LIKELY_VIEWER_PATTERNS.some((pattern) => pattern.test(trimmed));
}
