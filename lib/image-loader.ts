'use client';

interface ImageLoaderProps {
  src: string;
  width: number;
  quality?: number;
}

/**
 * Custom Next.js 16 image loader for Cloudinary, Unsplash, and remote assets.
 * Automatically serves responsive WebP/AVIF images transformed at the exact client device width,
 * eliminating multi-megabyte uncompressed image payloads.
 */
export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (!src || typeof src !== 'string') {
    return '/placeholder.jpg';
  }

  // 1. Cloudinary CDN transformation
  if (src.includes('res.cloudinary.com') && src.includes('/image/upload/')) {
    const marker = '/image/upload/';
    const uploadIndex = src.indexOf(marker);
    const prefix = src.slice(0, uploadIndex + marker.length);
    const rest = src.slice(uploadIndex + marker.length);

    const q = quality || 'auto:good';
    const transforms = `f_auto,q_${q},w_${width},c_limit`;

    // Strip legacy query params
    const cleanRest = rest.split('?')[0];

    // If rest already has transform params before version identifier, clean them
    if (/^(f_|q_|w_|c_|h_)/.test(cleanRest)) {
      const versionMatch = cleanRest.match(/(v\d+\/.*)$/);
      if (versionMatch) {
        return `${prefix}${transforms}/${versionMatch[1]}`;
      }
    }

    return `${prefix}${transforms}/${cleanRest}`;
  }

  // 2. Unsplash CDN transformation
  if (src.includes('images.unsplash.com')) {
    try {
      const url = new URL(src);
      url.searchParams.set('auto', 'format');
      url.searchParams.set('w', width.toString());
      url.searchParams.set('q', (quality || 75).toString());
      return url.toString();
    } catch {
      return src;
    }
  }

  // 3. Pexels CDN transformation
  if (src.includes('images.pexels.com')) {
    try {
      const url = new URL(src);
      url.searchParams.set('auto', 'compress');
      url.searchParams.set('w', width.toString());
      return url.toString();
    } catch {
      return src;
    }
  }

  // 4. Default: return unmodified
  return src;
}

