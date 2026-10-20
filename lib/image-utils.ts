// /**
//  * Smart image optimization helper for Cloudinary and external image URLs.
//  * Automatically injects Cloudinary transformations (f_auto, q_auto, responsive widths)
//  * to convert multi-megabyte uncompressed images into ultra-lightweight WebP/AVIF images.
//  */

// interface OptimizeImageOptions {
//   width?: number;
//   height?: number;
//   quality?: string | number;
//   format?: "auto" | "webp" | "avif" | "jpg";
//   crop?: string;
// }

// export function getOptimizedImageUrl(
//   url?: string | null,
//   options: OptimizeImageOptions = {}
// ): string {
//   if (!url || typeof url !== "string") {
//     return "/placeholder.jpg";
//   }

//   // Handle Cloudinary URLs
//   if (url.includes("res.cloudinary.com") && url.includes("/image/upload/")) {
//     // If URL already has transformations like f_auto,q_auto, return as is or adjust
//     const uploadIndex = url.indexOf("/image/upload/");
//     if (uploadIndex !== -1) {
//       const prefix = url.slice(0, uploadIndex + "/image/upload/".length);
//       const rest = url.slice(uploadIndex + "/image/upload/".length);

//       // Check if already transformed
//       if (/^(f_|q_|w_|c_|h_)/.test(rest)) {
//         return url;
//       }

//       const transforms: string[] = [
//         options.format ? `f_${options.format}` : "f_auto",
//         options.quality ? `q_${options.quality}` : "q_auto:good",
//       ];

//       if (options.width) {
//         transforms.push(`w_${options.width}`);
//       }
//       if (options.height) {
//         transforms.push(`h_${options.height}`);
//       }
//       if (options.crop) {
//         transforms.push(`c_${options.crop}`);
//       } else if (options.width || options.height) {
//         transforms.push("c_limit");
//       }

//       const transformString = transforms.join(",") + "/";
//       return `${prefix}${transformString}${rest}`;
//     }
//   }

//   // Handle Unsplash URLs
//   if (url.includes("images.unsplash.com")) {
//     try {
//       const u = new URL(url);
//       if (!u.searchParams.has("auto")) {
//         u.searchParams.set("auto", "format");
//       }
//       if (!u.searchParams.has("q")) {
//         u.searchParams.set("q", "80");
//       }
//       if (options.width && !u.searchParams.has("w")) {
//         u.searchParams.set("w", options.width.toString());
//       }
//       return u.toString();
//     } catch {
//       return url;
//     }
//   }

//   return url;
// }



/**
 * Smart image optimization helper for Cloudinary and external image URLs.
 * Cloudinary URLs mein f_auto, q_auto aur width inject karta hai.
 */

interface OptimizeImageOptions {
  width?: number;
  height?: number;
  quality?: string | number;
  format?: "auto" | "webp" | "avif" | "jpg";
  crop?: string;
}

const DEFAULT_WIDTH = 1000;

export function getOptimizedImageUrl(
  url?: string | null,
  options: OptimizeImageOptions = {}
): string {
  if (!url || typeof url !== "string") {
    return "/placeholder.jpg";
  }

  // Cloudinary URLs
  if (url.includes("res.cloudinary.com") && url.includes("/image/upload/")) {
    const marker = "/image/upload/";
    const uploadIndex = url.indexOf(marker);
    const prefix = url.slice(0, uploadIndex + marker.length);
    const rest = url.slice(uploadIndex + marker.length);

    // Pehle se transformed URL ko jaisa hai waisa rehne do
    if (/^(f_|q_|w_|c_|h_)/.test(rest)) {
      return url;
    }

    const transforms: string[] = [
      options.format ? `f_${options.format}` : "f_auto",
      options.quality ? `q_${options.quality}` : "q_auto:good",
      `w_${options.width ?? DEFAULT_WIDTH}`,
    ];

    if (options.height) {
      transforms.push(`h_${options.height}`);
    }
    transforms.push(`c_${options.crop ?? "limit"}`);

    return `${prefix}${transforms.join(",")}/${rest}`;
  }

  // Unsplash URLs
  if (url.includes("images.unsplash.com")) {
    try {
      const u = new URL(url);
      if (!u.searchParams.has("auto")) u.searchParams.set("auto", "format");
      if (!u.searchParams.has("q")) u.searchParams.set("q", "80");
      if (!u.searchParams.has("w")) {
        u.searchParams.set("w", String(options.width ?? DEFAULT_WIDTH));
      }
      return u.toString();
    } catch {
      return url;
    }
  }

  return url;
}