import type { PhotoTransform } from '../types/poster';

export const POSTER_SIZE = 1080;
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 3;
export const DEFAULT_TRANSFORM: PhotoTransform = {
  offsetX: 0,
  offsetY: 0,
  zoom: 1,
};

/**
 * Computes base width & height so any aspect-ratio image automatically covers
 * the 1080x1080 frame cleanly without stretching or distortion.
 */
export function computeCoverDimensions(
  naturalWidth: number,
  naturalHeight: number,
  targetSize: number = POSTER_SIZE
): { width: number; height: number } {
  const scale = Math.max(targetSize / naturalWidth, targetSize / naturalHeight);
  return {
    width: naturalWidth * scale,
    height: naturalHeight * scale,
  };
}

/**
 * Clamps zoom and X/Y pan offsets in 1080x1080 canvas coordinates so the
 * photo always fills the circular portrait area with zero unintentional gaps.
 */
export function clampTransform(
  transform: PhotoTransform,
  naturalWidth: number,
  naturalHeight: number
): PhotoTransform {
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, transform.zoom));
  const cover = computeCoverDimensions(naturalWidth, naturalHeight, POSTER_SIZE);
  const drawnWidth = cover.width * zoom;
  const drawnHeight = cover.height * zoom;

  const maxOffsetX = Math.max(0, (drawnWidth - POSTER_SIZE) / 2);
  const maxOffsetY = Math.max(0, (drawnHeight - POSTER_SIZE) / 2);

  return {
    zoom,
    offsetX: Math.min(maxOffsetX, Math.max(-maxOffsetX, transform.offsetX)),
    offsetY: Math.min(maxOffsetY, Math.max(-maxOffsetY, transform.offsetY)),
  };
}

/**
 * Renders the 2-layer composite (User Photo underneath -> Locked frame.png on top)
 * onto any target 2D canvas context using normalized 1080x1080 coordinate math.
 */
export function renderPosterToCanvas(
  ctx: CanvasRenderingContext2D,
  frameImage: HTMLImageElement | null,
  userImage: HTMLImageElement | null,
  transform: PhotoTransform,
  renderSize: number = POSTER_SIZE
): void {
  const ratio = renderSize / POSTER_SIZE;

  ctx.save();
  ctx.clearRect(0, 0, renderSize, renderSize);

  // Subtle studio backdrop inside portrait area before/behind user photo
  if (userImage) {
    ctx.fillStyle = '#071811';
    ctx.fillRect(0, 0, renderSize, renderSize);
  } else {
    const grad = ctx.createRadialGradient(
      renderSize * 0.5,
      renderSize * 0.42,
      renderSize * 0.05,
      renderSize * 0.5,
      renderSize * 0.5,
      renderSize * 0.56
    );
    grad.addColorStop(0, '#173A2B');
    grad.addColorStop(1, '#0B1E16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, renderSize, renderSize);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Layer 1 (Bottom — Adjustable): User portrait or family photo
  if (userImage && userImage.naturalWidth > 0 && userImage.naturalHeight > 0) {
    const cover = computeCoverDimensions(
      userImage.naturalWidth,
      userImage.naturalHeight,
      POSTER_SIZE
    );
    const drawnWidth = cover.width * transform.zoom * ratio;
    const drawnHeight = cover.height * transform.zoom * ratio;
    const drawX = (POSTER_SIZE / 2 + transform.offsetX) * ratio - drawnWidth / 2;
    const drawY = (POSTER_SIZE / 2 + transform.offsetY) * ratio - drawnHeight / 2;

    ctx.drawImage(userImage, drawX, drawY, drawnWidth, drawnHeight);
  }

  // Layer 2 (Top — Locked): Official 1080x1080 frame.png overlay
  if (frameImage && frameImage.naturalWidth > 0) {
    ctx.drawImage(frameImage, 0, 0, renderSize, renderSize);
  }

  ctx.restore();
}

/**
 * Exports a lossless, full-resolution 1080x1080 PNG Blob ready for download or Web Share.
 */
export function exportPosterPngBlob(
  frameImage: HTMLImageElement,
  userImage: HTMLImageElement,
  transform: PhotoTransform
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = POSTER_SIZE;
    canvas.height = POSTER_SIZE;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Canvas context unavailable'));
      return;
    }

    renderPosterToCanvas(ctx, frameImage, userImage, transform, POSTER_SIZE);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to generate PNG blob'));
        }
      },
      'image/png',
      1.0
    );
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
