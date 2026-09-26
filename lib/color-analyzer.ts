import sharp from "sharp";

interface RGB {
  r: number;
  g: number;
  b: number;
}

/**
 * Convert RGB to Hex String
 */
function rgbToHex({ r, g, b }: RGB): string {
  return "#" + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, "0")).join("").toUpperCase();
}

/**
 * Color distance using Euclidean metric
 */
function colorDistance(c1: RGB, c2: RGB): number {
  return Math.sqrt(
    Math.pow(c1.r - c2.r, 2) +
    Math.pow(c1.g - c2.g, 2) +
    Math.pow(c1.b - c2.b, 2)
  );
}

/**
 * Extracts 4 to 6 dominant colors from a rug image buffer or URL using Sharp + K-Means Clustering.
 */
export async function extractDominantColors(imageInput: string | Buffer, maxColors: number = 5): Promise<string[]> {
  try {
    let inputBuffer: Buffer;

    if (typeof imageInput === "string") {
      if (imageInput.startsWith("data:")) {
        // Base64 string
        const base64Data = imageInput.split(",")[1];
        inputBuffer = Buffer.from(base64Data, "base64");
      } else if (imageInput.startsWith("http://") || imageInput.startsWith("https://")) {
        // Fetch image URL
        const res = await fetch(imageInput);
        if (!res.ok) throw new Error(`Failed to fetch image: ${res.statusText}`);
        const arrayBuffer = await res.arrayBuffer();
        inputBuffer = Buffer.from(arrayBuffer);
      } else {
        // Assume local file path or relative URL
        const fs = await import("fs/promises");
        const path = await import("path");
        const filePath = path.isAbsolute(imageInput)
          ? imageInput
          : path.join(process.cwd(), "public", imageInput.replace(/^\//, ""));
        inputBuffer = await fs.readFile(filePath);
      }
    } else {
      inputBuffer = imageInput;
    }

    // Resize image to 80x80 for fast pixel analysis
    const { data, info } = await sharp(inputBuffer)
      .resize(80, 80, { fit: "cover" })
      .raw()
      .toBuffer({ resolveWithObject: true });

    const pixels: RGB[] = [];
    const channels = info.channels;

    for (let i = 0; i < data.length; i += channels) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const alpha = channels === 4 ? data[i + 3] : 255;

      // Skip fully transparent pixels
      if (alpha < 128) continue;

      pixels.push({ r, g, b });
    }

    if (pixels.length === 0) {
      return ["#F5EAD7", "#D8C2A5", "#1D3557", "#C76B3C"]; // Fallback luxury palette
    }

    // Basic K-Means clustering to extract distinct centroids
    let centroids: RGB[] = Array.from({ length: maxColors }, (_, idx) => {
      const p = pixels[Math.floor((idx + 0.5) * (pixels.length / maxColors))];
      return { ...p };
    });

    for (let iter = 0; iter < 6; iter++) {
      const clusters: RGB[][] = Array.from({ length: maxColors }, () => []);

      // Assign pixels to closest centroid
      for (const p of pixels) {
        let minDist = Infinity;
        let bestIdx = 0;
        for (let c = 0; c < centroids.length; c++) {
          const dist = colorDistance(p, centroids[c]);
          if (dist < minDist) {
            minDist = dist;
            bestIdx = c;
          }
        }
        clusters[bestIdx].push(p);
      }

      // Update centroids
      for (let c = 0; c < maxColors; c++) {
        if (clusters[c].length > 0) {
          const sum = clusters[c].reduce(
            (acc, val) => ({ r: acc.r + val.r, g: acc.g + val.g, b: acc.b + val.b }),
            { r: 0, g: 0, b: 0 }
          );
          centroids[c] = {
            r: sum.r / clusters[c].length,
            g: sum.g / clusters[c].length,
            b: sum.b / clusters[c].length,
          };
        }
      }
    }

    // Sort by lightness / prominence and filter duplicates
    const hexColors = centroids
      .map(rgbToHex)
      .filter((val, index, self) => self.indexOf(val) === index);

    return hexColors.length >= 2 ? hexColors : ["#F5EAD7", "#D8C2A5", "#1D3557", "#C76B3C"];
  } catch (error) {
    console.error("extractDominantColors error:", error);
    // Fallback luxury palette if analysis fails
    return ["#F5EAD7", "#D8C2A5", "#1D3557", "#C76B3C"];
  }
}
