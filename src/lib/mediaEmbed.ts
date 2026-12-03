/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type MediaKind = 'image' | 'video';

export interface ParsedMediaSource {
  kind: MediaKind;
  platform: 'image' | 'direct_video' | 'youtube' | 'youtube_shorts' | 'tiktok' | 'facebook' | 'instagram' | 'external_iframe';
  embedUrl: string;
  originalUrl: string;
  platformLabelAr: string;
  platformLabelEn: string;
}

const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif|svg|avif)(\?.*)?$/i;
const DIRECT_VIDEO_EXT_REGEX = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;

function safeUrl(raw: string): URL | null {
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

export function parseMediaSource(rawUrl: string): ParsedMediaSource | null {
  const cleaned = (rawUrl || '').trim();
  if (!cleaned) return null;

  if (
    cleaned.startsWith('data:image/') ||
    cleaned.startsWith('/assets/') ||
    cleaned.startsWith('/src/assets/') ||
    IMAGE_EXT_REGEX.test(cleaned)
  ) {
    return {
      kind: 'image',
      platform: 'image',
      embedUrl: cleaned,
      originalUrl: cleaned,
      platformLabelAr: 'صورة',
      platformLabelEn: 'Image',
    };
  }

  if (cleaned.startsWith('data:video/') || DIRECT_VIDEO_EXT_REGEX.test(cleaned)) {
    return {
      kind: 'video',
      platform: 'direct_video',
      embedUrl: cleaned,
      originalUrl: cleaned,
      platformLabelAr: 'فيديو مباشر',
      platformLabelEn: 'Direct Video',
    };
  }

  const parsed = safeUrl(cleaned);
  if (!parsed) return null;

  const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();

  // YouTube / Shorts
  if (host === 'youtu.be' || host.endsWith('youtube.com')) {
    const shortsMatch = parsed.pathname.match(/\/shorts\/([a-zA-Z0-9_-]{6,})/);
    const embedMatch = parsed.pathname.match(/\/embed\/([a-zA-Z0-9_-]{6,})/);
    const vidId =
      shortsMatch?.[1] ||
      embedMatch?.[1] ||
      (host === 'youtu.be' ? parsed.pathname.replace(/^\//, '').split('/')[0] : parsed.searchParams.get('v'));
    if (vidId && vidId.length >= 6) {
      return {
        kind: 'video',
        platform: shortsMatch ? 'youtube_shorts' : 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${vidId}?autoplay=1&mute=1&loop=1&playlist=${vidId}&playsinline=1&rel=0`,
        originalUrl: cleaned,
        platformLabelAr: 'يوتيوب',
        platformLabelEn: 'YouTube',
      };
    }
  }

  // TikTok
  if (host.endsWith('tiktok.com')) {
    const vidMatch = parsed.pathname.match(/\/(?:video|player\/v1)\/(\d{6,})/);
    if (vidMatch?.[1]) {
      return {
        kind: 'video',
        platform: 'tiktok',
        embedUrl: `https://www.tiktok.com/player/v1/${vidMatch[1]}?autoplay=1&loop=1&controls=1&rel=0`,
        originalUrl: cleaned,
        platformLabelAr: 'تيك توك',
        platformLabelEn: 'TikTok',
      };
    }
  }

  // Facebook Video
  if (host === 'facebook.com' || host === 'web.facebook.com' || host === 'm.facebook.com') {
    return {
      kind: 'video',
      platform: 'facebook',
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(cleaned)}&show_text=false&autoplay=1&mute=1`,
      originalUrl: cleaned,
      platformLabelAr: 'فيديو فيسبوك',
      platformLabelEn: 'Facebook Video',
    };
  }

  // Fallback image URL
  return {
    kind: 'image',
    platform: 'image',
    embedUrl: cleaned,
    originalUrl: cleaned,
    platformLabelAr: 'صورة',
    platformLabelEn: 'Image',
  };
}
