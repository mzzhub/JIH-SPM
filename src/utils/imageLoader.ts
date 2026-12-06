import type { LoadedPhoto } from '../types/poster';

function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // Ignore decode warning if image is already loaded and drawable
      }
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve(img);
      } else {
        reject(new Error('Invalid image dimensions'));
      }
    };
    img.onerror = () => reject(new Error('Image failed to load'));
    img.src = url;
  });
}

function isHeicLikeFile(file: File): boolean {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return (
    type.includes('heic') ||
    type.includes('heif') ||
    name.endsWith('.heic') ||
    name.endsWith('.heif')
  );
}

/**
 * Loads the fixed 1080x1080 frame overlay PNG asset.
 */
export function loadFrameAsset(src: string): Promise<HTMLImageElement> {
  return loadImageFromUrl(src);
}

/**
 * Decodes virtually any user-selected image file (JPEG, PNG, WebP, GIF, BMP,
 * AVIF, SVG, TIFF, and mobile iPhone HEIC/HEIF via in-browser conversion).
 */
export async function loadAnyUserImage(file: File): Promise<LoadedPhoto> {
  // 1. Try native browser decoding first unless clearly HEIC/HEIF
  if (!isHeicLikeFile(file)) {
    const nativeUrl = URL.createObjectURL(file);
    try {
      const image = await loadImageFromUrl(nativeUrl);
      return {
        image,
        objectUrl: nativeUrl,
        fileName: file.name,
        naturalWidth: image.naturalWidth,
        naturalHeight: image.naturalHeight,
      };
    } catch {
      URL.revokeObjectURL(nativeUrl);
      // Fall through to HEIC/alternative conversion attempt
    }
  }

  // 2. Try HEIC/HEIF conversion fallback (common on iOS cameras/galleries)
  try {
    const heic2anyModule = await import('heic2any');
    const heic2any = heic2anyModule.default ?? heic2anyModule;
    const converted = await heic2any({
      blob: file,
      toType: 'image/png',
      quality: 0.95,
    });
    const outputBlob = Array.isArray(converted) ? converted[0] : converted;
    const convertedUrl = URL.createObjectURL(outputBlob);
    try {
      const image = await loadImageFromUrl(convertedUrl);
      return {
        image,
        objectUrl: convertedUrl,
        fileName: file.name,
        naturalWidth: image.naturalWidth,
        naturalHeight: image.naturalHeight,
      };
    } catch {
      URL.revokeObjectURL(convertedUrl);
    }
  } catch {
    // Fall through to DataURL fallback
  }

  // 3. Final fallback: FileReader DataURL (handles edge-case mobile blob/SVG files)
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file'));
      }
    };
    reader.onerror = () => reject(new Error('File read error'));
    reader.readAsDataURL(file);
  });

  const fallbackImage = await loadImageFromUrl(dataUrl);
  return {
    image: fallbackImage,
    objectUrl: '',
    fileName: file.name,
    naturalWidth: fallbackImage.naturalWidth,
    naturalHeight: fallbackImage.naturalHeight,
  };
}
