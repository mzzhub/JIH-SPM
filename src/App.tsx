import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, ImagePlus } from 'lucide-react';
import { BottomCountdown } from './components/BottomCountdown';
import { EventDetails } from './components/EventDetails';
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

const FRAME_ASSET_PATH = '/assets/aistudio/frame_70116bbd.png';
const EXPORT_FILENAME = 'shanthapuram-area-sammelanam-poster.png';
const SHARE_TITLE = 'ശാന്തപുരം ഏരിയ സമ്മേളനം — പ്രൊഫൈൽ പോസ്റ്റർ';
const SHARE_TEXT =
  'ഞാനും പങ്കെടുക്കുന്നു! ജമാഅത്തെ ഇസ്‌ലാമി ഹിന്ദ് ശാന്തപുരം ഏരിയ സമ്മേളനം · 2026 ഡിസംബർ 12 ശനി വൈകുന്നേരം 04:30 · അൽ ജാമിഅ കാമ്പസ്. നിങ്ങളുടെ ഫോട്ടോ ചേർത്ത് പ്രൊഫൈൽ പോസ്റ്റർ നിർമ്മിക്കാം:';

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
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
  const [sharing, setSharing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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
      triggerBlobDownload(blob, EXPORT_FILENAME);
      showToast('പോസ്റ്റർ ഉയർന്ന നിലവാരത്തിൽ (1080×1080) ഡൗൺലോഡ് ചെയ്തു');
    } catch {
      setErrorMessage(
        'പോസ്റ്റർ സേവ് ചെയ്യുന്നതിൽ തടസ്സമുണ്ടായി. ദയവായി വീണ്ടും ശ്രമിക്കുക.'
      );
    } finally {
      setExporting(false);
    }
  }, [frameImage, photo, showToast, transform]);

  const handleCopyLink = useCallback(async () => {
    const shareUrl = window.location.href;
    const copied = await copyTextToClipboard(`${SHARE_TEXT} ${shareUrl}`);
    if (copied) {
      showToast('ക്യാമ്പയിൻ ലിങ്ക് പകർത്തി — ഇനി പങ്കിടാം');
    } else {
      setErrorMessage('ലിങ്ക് പകർത്താൻ കഴിഞ്ഞില്ല. ബ്രൗസർ വിലാസത്തിൽ നിന്ന് പകർത്തുക.');
    }
  }, [showToast]);

  const handleShare = useCallback(async () => {
    setSharing(true);
    setErrorMessage(null);
    const shareUrl = window.location.href;

    try {
      // 1. If a poster is ready and the mobile browser supports sharing files, attach the 1080x1080 PNG
      if (photo && frameImage && typeof navigator.share === 'function') {
        const blob = await exportPosterPngBlob(frameImage, photo.image, transform);
        const file = new File([blob], EXPORT_FILENAME, { type: 'image/png' });

        if (
          typeof navigator.canShare === 'function' &&
          navigator.canShare({ files: [file] })
        ) {
          await navigator.share({
            title: SHARE_TITLE,
            text: `${SHARE_TEXT} ${shareUrl}`,
            files: [file],
          });
          showToast('പോസ്റ്റർ പങ്കിട്ടു');
          return;
        }
      }

      // 2. Otherwise use native Web Share API with title, text & URL
      if (typeof navigator.share === 'function') {
        await navigator.share({
          title: SHARE_TITLE,
          text: SHARE_TEXT,
          url: shareUrl,
        });
        showToast('ക്യാമ്പയിൻ പങ്കിട്ടു');
        return;
      }

      // 3. Clean clipboard fallback for desktop browsers without Web Share API
      const copied = await copyTextToClipboard(`${SHARE_TEXT} ${shareUrl}`);
      if (copied) {
        showToast('പങ്കിടാനുള്ള സന്ദേശവും ലിങ്കും പകർത്തി');
      } else {
        setErrorMessage('പങ്കിടൽ പിന്തുണയ്ക്കുന്നില്ല. പോസ്റ്റർ ഡൗൺലോഡ് ചെയ്ത് പങ്കിടുക.');
      }
    } catch (err) {
      // Ignore user-cancelled native share sheets
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const copied = await copyTextToClipboard(`${SHARE_TEXT} ${shareUrl}`);
      if (copied) {
        showToast('പങ്കിടാനുള്ള സന്ദേശവും ലിങ്കും പകർത്തി');
      }
    } finally {
      setSharing(false);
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

      {/* Compact 3-zone Top Navigation Bar (<= 56px mobile height) */}
      <header className="sticky top-0 z-30 border-b border-[#1C3D2F]/80 bg-[#071811]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          <a
            href="#poster-studio"
            className="font-display truncate text-base font-bold tracking-tight text-[#F4F7F5] whitespace-nowrap shrink-0 sm:text-lg"
          >
            ശാന്തപുരം ഏരിയ സമ്മേളനം
          </a>

          <nav
            aria-label="പ്രധാന മെനു"
            className="hidden items-center gap-6 text-sm font-medium text-[#A9BFB5] md:flex"
          >
            <a
              href="#poster-studio"
              className="transition-colors hover:text-[#F4F7F5] whitespace-nowrap shrink-0"
            >
              പോസ്റ്റർ നിർമ്മിക്കുക
            </a>
            <a
              href="#program-details"
              className="transition-colors hover:text-[#F4F7F5] whitespace-nowrap shrink-0"
            >
              പരിപാടി വിവരങ്ങൾ
            </a>
            <a
              href="#event-countdown"
              className="transition-colors hover:text-[#F4F7F5] whitespace-nowrap shrink-0"
            >
              കൗണ്ട്ഡൗൺ
            </a>
          </nav>

          <button
            type="button"
            onClick={handleRequestUpload}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#FFCA00] px-3.5 py-2 text-xs font-bold text-[#071811] transition-colors hover:bg-[#E5B600] active:scale-[0.98] whitespace-nowrap shrink-0 sm:px-4 sm:text-sm"
          >
            <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>ഫോട്ടോ ചേർക്കുക</span>
          </button>
        </div>
      </header>

      <main id="poster-studio" className="flex-1">
        {/* Compact Event Header — Zero clutter so studio sits immediately above the fold */}
        <section className="mx-auto w-full max-w-6xl px-4 pt-5 pb-4 sm:px-6 sm:pt-8 sm:pb-6">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[#A9BFB5] sm:text-sm">
              <span>ജമാഅത്തെ ഇസ്‌ലാമി ഹിന്ദ്</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#FFCA00]">2026 ഡിസംബർ 12, ശനി 04:30 PM</span>
              <span aria-hidden="true">·</span>
              <span>അൽ ജാമിഅ കാമ്പസ്</span>
            </div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-[#F4F7F5] sm:text-4xl">
              ഞാനും പങ്കെടുക്കുന്നു — പ്രൊഫൈൽ പോസ്റ്റർ
            </h1>
          </div>
        </section>

        {/* Primary Mobile-First Interactive Studio (2-column balanced stretch on desktop) */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6">
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-8">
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
                sharing={sharing}
                errorMessage={errorMessage}
                onRequestUpload={handleRequestUpload}
                onZoomChange={handleZoomChange}
                onReset={handleReset}
                onDownload={handleDownload}
                onShare={handleShare}
                onCopyLink={handleCopyLink}
              />
            </div>
          </div>
        </section>

        {/* Minimal Event Program Details & 3-Step Guide */}
        <EventDetails />
      </main>

      {/* Standalone Event Countdown / Live Conference Status at the very bottom of the screen */}
      <BottomCountdown />

      {/* Non-intrusive Malayalam toast confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-2.5 rounded-xl border border-[#2C6149] bg-[#0D241B]/96 px-4 py-3 text-sm font-medium text-[#F4F7F5] shadow-xl backdrop-blur-md"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FFCA00]" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
