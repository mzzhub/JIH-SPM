import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, Move } from 'lucide-react';
import type { LoadedPhoto, PhotoTransform } from '../types/poster';
import {
  clampTransform,
  POSTER_SIZE,
  renderPosterToCanvas,
} from '../utils/posterCanvas';

interface PosterCanvasProps {
  frameImage: HTMLImageElement | null;
  frameLoading: boolean;
  frameError: boolean;
  photo: LoadedPhoto | null;
  photoDecoding: boolean;
  transform: PhotoTransform;
  onTransformChange: (next: PhotoTransform) => void;
  onRequestUpload: () => void;
  onFileDrop: (file: File) => void;
}

interface PointerPoint {
  x: number;
  y: number;
}

export function PosterCanvas({
  frameImage,
  frameLoading,
  frameError,
  photo,
  photoDecoding,
  transform,
  onTransformChange,
  onRequestUpload,
  onFileDrop,
}: PosterCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, PointerPoint>>(new Map());
  const gestureStartRef = useRef<{
    transform: PhotoTransform;
    singleStart?: PointerPoint;
    pinchDistance?: number;
    pinchMidpoint?: PointerPoint;
  } | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isFileDragOver, setIsFileDragOver] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Reset interaction hint when a new photo is loaded
  useEffect(() => {
    setHasInteracted(false);
  }, [photo?.objectUrl, photo?.fileName]);

  // Redraw synchronized 1080x1080 canvas whenever frame, photo, or transform changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderPosterToCanvas(
      ctx,
      frameImage,
      photo?.image ?? null,
      transform,
      POSTER_SIZE
    );
  }, [frameImage, photo, transform]);

  // Keep latest transform & photo in refs for non-passive wheel zoom listener
  const latestRef = useRef({ photo, transform, onTransformChange });
  latestRef.current = { photo, transform, onTransformChange };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const handleWheel = (e: WheelEvent) => {
      const { photo: currentPhoto, transform: currentTransform, onTransformChange: update } =
        latestRef.current;
      if (!currentPhoto) return;

      e.preventDefault();
      setHasInteracted(true);

      const zoomFactor = e.deltaY < 0 ? 1.07 : 0.93;
      const next = clampTransform(
        {
          ...currentTransform,
          zoom: currentTransform.zoom * zoomFactor,
        },
        currentPhoto.naturalWidth,
        currentPhoto.naturalHeight
      );
      update(next);
    };

    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => stage.removeEventListener('wheel', handleWheel);
  }, []);

  const getScaleToCanvas = (): number => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return 1;
    return POSTER_SIZE / rect.width;
  };

  const getPinchMetrics = (points: PointerPoint[]) => {
    const [p1, p2] = points;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    return {
      distance: Math.hypot(dx, dy),
      midpoint: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 },
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!photo) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(pointersRef.current.values());

    if (pts.length === 1) {
      setIsDragging(true);
      gestureStartRef.current = {
        transform,
        singleStart: pts[0],
      };
    } else if (pts.length >= 2) {
      setIsDragging(true);
      const { distance, midpoint } = getPinchMetrics(pts);
      gestureStartRef.current = {
        transform,
        pinchDistance: Math.max(distance, 1),
        pinchMidpoint: midpoint,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!photo || !pointersRef.current.has(e.pointerId) || !gestureStartRef.current) {
      return;
    }

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(pointersRef.current.values());
    const scale = getScaleToCanvas();

    if (pts.length === 1 && gestureStartRef.current.singleStart) {
      const dx = (pts[0].x - gestureStartRef.current.singleStart.x) * scale;
      const dy = (pts[0].y - gestureStartRef.current.singleStart.y) * scale;

      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        setHasInteracted(true);
      }

      const next = clampTransform(
        {
          zoom: gestureStartRef.current.transform.zoom,
          offsetX: gestureStartRef.current.transform.offsetX + dx,
          offsetY: gestureStartRef.current.transform.offsetY + dy,
        },
        photo.naturalWidth,
        photo.naturalHeight
      );
      onTransformChange(next);
    } else if (
      pts.length >= 2 &&
      gestureStartRef.current.pinchDistance &&
      gestureStartRef.current.pinchMidpoint
    ) {
      setHasInteracted(true);
      const { distance, midpoint } = getPinchMetrics(pts);
      const zoomRatio = distance / gestureStartRef.current.pinchDistance;
      const dx = (midpoint.x - gestureStartRef.current.pinchMidpoint.x) * scale;
      const dy = (midpoint.y - gestureStartRef.current.pinchMidpoint.y) * scale;

      const next = clampTransform(
        {
          zoom: gestureStartRef.current.transform.zoom * zoomRatio,
          offsetX: gestureStartRef.current.transform.offsetX + dx,
          offsetY: gestureStartRef.current.transform.offsetY + dy,
        },
        photo.naturalWidth,
        photo.naturalHeight
      );
      onTransformChange(next);
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.delete(e.pointerId);
    }
    const remaining = Array.from(pointersRef.current.values());
    if (remaining.length === 1 && photo) {
      // Smoothly transition from 2-finger pinch back to 1-finger drag without jump
      gestureStartRef.current = {
        transform,
        singleStart: remaining[0],
      };
    } else if (remaining.length === 0) {
      gestureStartRef.current = null;
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsFileDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsFileDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsFileDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileDrop(file);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={!photo && !photoDecoding ? onRequestUpload : undefined}
        role={!photo ? 'button' : 'application'}
        tabIndex={!photo ? 0 : undefined}
        onKeyDown={
          !photo
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onRequestUpload();
                }
              }
            : undefined
        }
        aria-label={
          photo
            ? 'പോസ്റ്റർ പ്രിവ്യൂ — ഫോട്ടോ നീക്കാനും സൂം ചെയ്യാനും ഇവിടെ തൊടുക'
            : 'ഫോട്ടോ ചേർക്കാൻ ഇവിടെ ടാപ്പ് ചെയ്യുക'
        }
        className={`relative aspect-square w-full overflow-hidden rounded-2xl border bg-[#071811] select-none transition-colors duration-200 ${
          isFileDragOver
            ? 'border-[#FFCA00] ring-2 ring-[#FFCA00]/40'
            : 'border-[#1C3D2F]'
        } ${
          photo
            ? isDragging
              ? 'cursor-grabbing touch-none'
              : 'cursor-grab touch-none'
            : 'cursor-pointer'
        }`}
      >
        <canvas
          ref={canvasRef}
          width={POSTER_SIZE}
          height={POSTER_SIZE}
          className="block h-full w-full"
        />

        {/* Dimmed preview overlay with glowing 2-line focused tap-to-upload container */}
        {!photo && !photoDecoding && !frameLoading && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#040E0A]/65 backdrop-blur-[1.5px] transition-opacity duration-200">
            <div className="add-photo-glow flex min-w-[196px] flex-col items-center gap-3 rounded-2xl border-2 border-[#FFCA00]/85 bg-[#0A2218]/95 px-6 py-5 text-center ring-4 ring-[#FFCA00]/15">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFCA00] text-[#071811] shadow-md">
                <ImagePlus className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col leading-snug">
                <span className="block text-sm font-semibold text-[#F4F7F5] sm:text-base">
                  ഫോട്ടോ ചേർക്കാൻ
                </span>
                <span className="block text-sm font-bold text-[#FFCA00] sm:text-base">
                  ടാപ്പ് ചെയ്യുക
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Loading overlay for initial frame asset or HEIC/large photo decoding */}
        {(frameLoading || photoDecoding) && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#071811]/80 backdrop-blur-xs"
            aria-live="polite"
          >
            <Loader2
              className="h-8 w-8 animate-spin text-[#FFCA00]"
              aria-hidden="true"
            />
            <span className="text-sm font-medium text-[#F4F7F5]">
              {photoDecoding ? 'ഫോട്ടോ തയ്യാറാക്കുന്നു...' : 'ഫ്രെയിം ലോഡ് ചെയ്യുന്നു...'}
            </span>
          </div>
        )}

        {/* Frame asset load error fallback */}
        {frameError && !frameLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0D241B]/95 p-6 text-center">
            <p className="text-sm text-[#F4F7F5]">
              പോസ്റ്റർ ഫ്രെയിം ലോഡ് ചെയ്യാൻ കഴിഞ്ഞില്ല. ദയവായി പേജ് റീലോഡ് ചെയ്യുക.
            </p>
          </div>
        )}
      </div>

      {/* Unobtrusive gesture instruction shown only after a photo is loaded */}
      {photo && (
        <div className="flex items-center gap-1.5 px-1 text-xs text-[#A9BFB5]">
          <Move className="h-3.5 w-3.5 shrink-0 text-[#FFCA00]" aria-hidden="true" />
          <span className="leading-relaxed">
            {hasInteracted
              ? 'ഫ്രെയിമിനുള്ളിൽ ഫോട്ടോ ഇഷ്ടാനുസരണം ക്രമീകരിക്കാം'
              : 'ഫോട്ടോ നീക്കാൻ വിരൽ വച്ച് വലിക്കുക · സൂം ചെയ്യാൻ പിഞ്ച് ചെയ്യുക'}
          </span>
        </div>
      )}
    </div>
  );
}
