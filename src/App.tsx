import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { BottomCountdown } from './components/BottomCountdown';
import { DownloadSuccessModal } from './components/DownloadSuccessModal';
import { EventDetails } from './components/EventDetails';
import { InstructionsModal } from './components/InstructionsModal';
import { PosterCanvas } from './components/PosterCanvas';
import { StudioControls } from './components/StudioControls';
import type { LoadedPhoto, PhotoTransform } from './types/poster';
import { loadAnyUserImage, loadFrameAsset } from './utils/imageLoader';
import {
  clampTransform,
  DEFAULT_TRANSFORM,
  exportPosterPngBlob,
  triggerBlobDownload,
} from './utils/posterCanvas';

const FRAME_ASSET_PATH = `${import.meta.env.BASE_URL}assets/aistudio/frame_cdb4ea38.png`;
const LOGO_ASSET_PATH = `${import.meta.env.BASE_URL}assets/aistudio/logo_d7422a3d.png`;

function buildUniqueDownloadFilename(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const stamp = Date.now().toString().slice(-6);
  return `shanthapuram-area-sammelanam-${stamp}-${randomDigits}.png`;
}

export default function App() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [frameImage, setFrameImage] = useState<HTMLImageElement | null>(null);
  const [frameLoading, setFrameLoading] = useState(true);
  const [frameError, setFrameError] = useState(false);

  const [photo, setPhoto] = useState<LoadedPhoto | null>(null);
  const [photoDecoding, setPhotoDecoding] = useState(false);
  const [transform, setTransform] = useState<PhotoTransform>(DEFAULT_TRANSFORM);

  const [exporting, setExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [instructionsOpen, setInstructionsOpen] = useState(true);
  const [downloadSuccessOpen, setDownloadSuccessOpen] = useState(false);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  // Preload the locked 1080x1080 frame.png asset on mount
  useEffect(() => {
    let active = true;
    setFrameLoading(true);
    setFrameError(false);

    loadFrameAsset(FRAME_ASSET_PATH)
      .then((img) => {
        if (!active) return;
        setFrameImage(img);
        setFrameLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setFrameError(true);
        setFrameLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Restrict browser page-level pinch-zoom and Ctrl+wheel zoom on mobile & desktop
  useEffect(() => {
    const preventGesture = (e: Event) => {
      e.preventDefault();
    };
    const preventCtrlWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };

    document.addEventListener('gesturestart', preventGesture, { passive: false });
    document.addEventListener('gesturechange', preventGesture, { passive: false });
    document.addEventListener('gestureend', preventGesture, { passive: false });
    window.addEventListener('wheel', preventCtrlWheel, { passive: false });

    return () => {
      document.removeEventListener('gesturestart', preventGesture);
      document.removeEventListener('gesturechange', preventGesture);
      document.removeEventListener('gestureend', preventGesture);
      window.removeEventListener('wheel', preventCtrlWheel);
    };
  }, []);

  // Cleanup object URL & toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (photo?.objectUrl) {
        URL.revokeObjectURL(photo.objectUrl);
      }
    };
  }, [photo]);

  const handleRequestUpload = useCallback(() => {
    setErrorMessage(null);
    fileInputRef.current?.click();
  }, []);

  const processSelectedFile = useCallback(
    async (file: File) => {
      setErrorMessage(null);
      setPhotoDecoding(true);

      try {
        const loaded = await loadAnyUserImage(file);
        setPhoto(loaded);
        setTransform(DEFAULT_TRANSFORM);
        showToast('ഫോട്ടോ ചേർത്തു — വിരൽകൊണ്ട് നീക്കി കൃത്യമായി ക്രമീകരിക്കാം');
      } catch {
        setErrorMessage(
          'ഈ ഫയൽ ചിത്രമായി വായിക്കാൻ കഴിഞ്ഞില്ല. മറ്റൊരു ഫോട്ടോ തിരഞ്ഞെടുത്ത് വീണ്ടും ശ്രമിക്കുക.'
        );
      } finally {
        setPhotoDecoding(false);
      }
    },
    [showToast]
  );

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so picking the same file again triggers onChange
    e.target.value = '';
    if (file) {
      void processSelectedFile(file);
    }
  };

  const handleZoomChange = useCallback(
    (nextZoom: number) => {
      if (!photo) return;
      setTransform((prev) =>
        clampTransform(
          { ...prev, zoom: nextZoom },
          photo.naturalWidth,
          photo.naturalHeight
        )
      );
    },
    [photo]
  );

  const handleReset = useCallback(() => {
    setTransform(DEFAULT_TRANSFORM);
    showToast('ഫോട്ടോ മധ്യത്തിലേക്ക് പുനഃക്രമീകരിച്ചു');
  }, [showToast]);

  const handleDownload = useCallback(async () => {
    if (!photo || !frameImage) return;
    setExporting(true);
    setErrorMessage(null);

    try {
      const blob = await exportPosterPngBlob(frameImage, photo.image, transform);
      triggerBlobDownload(blob, buildUniqueDownloadFilename());
      setDownloadSuccessOpen(true);
    } catch {
      setErrorMessage(
        'പോസ്റ്റർ സേവ് ചെയ്യുന്നതിൽ തടസ്സമുണ്ടായി. ദയവായി വീണ്ടും ശ്രമിക്കുക.'
      );
    } finally {
      setExporting(false);
    }
  }, [frameImage, photo, showToast, transform]);

  return (
    <div className="flex min-h-dvh flex-col bg-[#071811] text-[#F4F7F5]">
      {/* Universal hidden file input supporting any image format (including iOS HEIC/HEIF) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.heic,.heif,.avif,.webp,.bmp,.gif,.tif,.tiff,.svg"
        onChange={handleFileInputChange}
        className="sr-only"
        aria-label="ഫോട്ടോ ഫയൽ തിരഞ്ഞെടുക്കുക"
      />

      {/* Clean top title bar with unified left-aligned logo + 2-line brand lockup */}
      <header className="w-full border-b border-[#1C3D2F]/80 bg-[#071811]">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-start px-3.5 py-2.5 sm:px-6">
          <a
            href="#poster-studio"
            className="inline-flex max-w-full items-center gap-3 text-left"
          >
            <img
              src={LOGO_ASSET_PATH}
              alt="ജമാഅത്തെ ഇസ്‌ലാമി ഹിന്ദ് ലോഗോ"
              referrerPolicy="no-referrer"
              className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
            />
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-[11px] font-medium text-[#A9BFB5] sm:text-xs">
                ജമാഅത്തെ ഇസ്‌ലാമി ഹിന്ദ്
              </span>
              <span className="font-display truncate text-sm font-bold tracking-tight text-[#F4F7F5] sm:text-base">
                ശാന്തപുരം ഏരിയ സമ്മേളനം
              </span>
            </div>
          </a>
        </div>
      </header>

      <main id="poster-studio" className="w-full flex-1 pb-24 sm:pb-24">
        {/* Mobile-fitted text container for event header & title */}
        <section className="mx-auto w-full max-w-6xl px-3.5 pt-4 pb-4 sm:px-6 sm:pt-6 sm:pb-6">
          <div className="w-full rounded-2xl border border-[#1C3D2F] bg-[#0D241B] px-4 py-3.5 sm:px-6 sm:py-5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#A9BFB5] sm:text-sm">
              <span>ജമാഅത്തെ ഇസ്‌ലാമി ഹിന്ദ്</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#FFCA00]">2026 ഡിസംബർ 12, ശനി 04:30 PM</span>
              <span aria-hidden="true">·</span>
              <span>അൽ ജാമിഅ കാമ്പസ്</span>
            </div>
            <h1 className="mt-1.5 break-words text-xl font-bold leading-snug tracking-tight text-[#F4F7F5] sm:text-3xl">
              ഞാനും പങ്കെടുക്കുന്നു - പ്രൊഫൈൽ ഫോട്ടോ
            </h1>
          </div>
        </section>

        {/* Primary Mobile-First Interactive Studio (2-column balanced stretch on desktop) */}
        <section className="mx-auto w-full max-w-6xl px-3.5 pb-2 sm:px-6">
          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-8">
            <div className="mx-auto w-full max-w-[560px] lg:col-span-7 lg:mx-0 lg:max-w-none">
              <PosterCanvas
                frameImage={frameImage}
                frameLoading={frameLoading}
                frameError={frameError}
                photo={photo}
                photoDecoding={photoDecoding}
                transform={transform}
                onTransformChange={setTransform}
                onRequestUpload={handleRequestUpload}
                onFileDrop={processSelectedFile}
              />
            </div>

            <div className="mx-auto w-full max-w-[560px] lg:col-span-5 lg:mx-0 lg:max-w-none">
              <StudioControls
                photo={photo}
                photoDecoding={photoDecoding}
                frameReady={Boolean(frameImage)}
                transform={transform}
                exporting={exporting}
                errorMessage={errorMessage}
                onRequestUpload={handleRequestUpload}
                onZoomChange={handleZoomChange}
                onReset={handleReset}
                onDownload={handleDownload}
              />
            </div>
          </div>
        </section>

        {/* Minimal Event Program Details */}
        <EventDetails onOpenInstructions={() => setInstructionsOpen(true)} />
      </main>

      {/* Compact static bottom countdown navbar */}
      <BottomCountdown />

      {/* Instructions Popup Modal with OK button */}
      <InstructionsModal
        open={instructionsOpen}
        onClose={() => setInstructionsOpen(false)}
      />

      {/* Post-download social profile guidance popup with OK button */}
      <DownloadSuccessModal
        open={downloadSuccessOpen}
        onClose={() => setDownloadSuccessOpen(false)}
      />

      {/* Non-intrusive Malayalam toast confirmation positioned above the fixed bottom countdown */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex w-[calc(100%-1.75rem)] max-w-md -translate-x-1/2 items-center gap-2.5 rounded-xl border border-[#2C6149] bg-[#0D241B]/96 px-4 py-3 text-sm font-medium text-[#F4F7F5] shadow-xl backdrop-blur-md sm:bottom-20"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FFCA00]" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
