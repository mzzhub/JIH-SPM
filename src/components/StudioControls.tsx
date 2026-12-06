import React from 'react';
import {
  AlertCircle,
  Download,
  ImagePlus,
  Link2,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import type { LoadedPhoto, PhotoTransform } from '../types/poster';
import { MAX_ZOOM, MIN_ZOOM } from '../utils/posterCanvas';

interface StudioControlsProps {
  photo: LoadedPhoto | null;
  photoDecoding: boolean;
  frameReady: boolean;
  transform: PhotoTransform;
  exporting: boolean;
  sharing: boolean;
  errorMessage: string | null;
  onRequestUpload: () => void;
  onZoomChange: (nextZoom: number) => void;
  onReset: () => void;
  onDownload: () => void;
  onShare: () => void;
  onCopyLink: () => void;
}

export function StudioControls({
  photo,
  photoDecoding,
  frameReady,
  transform,
  exporting,
  sharing,
  errorMessage,
  onRequestUpload,
  onZoomChange,
  onReset,
  onDownload,
  onShare,
  onCopyLink,
}: StudioControlsProps) {
  const zoomPercent = Math.round(transform.zoom * 100);
  const canExport = Boolean(photo && frameReady && !photoDecoding && !exporting);
  const isModified =
    Math.abs(transform.zoom - 1) > 0.005 ||
    Math.abs(transform.offsetX) > 1 ||
    Math.abs(transform.offsetY) > 1;

  const stepZoom = (delta: number) => {
    const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +(transform.zoom + delta).toFixed(2)));
    onZoomChange(next);
  };

  return (
    <div className="flex h-full flex-col justify-between gap-6 rounded-2xl border border-[#1C3D2F] bg-[#0D241B] p-5 sm:p-6">
      <div className="flex flex-col gap-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#F4F7F5] sm:text-2xl">
            {photo ? 'ഫോട്ടോ ക്രമീകരിക്കുക' : 'നിങ്ങളുടെ പ്രൊഫൈൽ പോസ്റ്റർ'}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#A9BFB5]">
            {photo
              ? 'വിരൽകൊണ്ട് ഫോട്ടോ നീക്കിയും താഴെയുള്ള സ്ലൈഡർ ഉപയോഗിച്ച് സൂം ചെയ്തും കൃത്യമായി ക്രമീകരിക്കുക.'
              : 'വ്യക്തിഗതമോ കുടുംബസമേതമോ ആയ ഏത് ചിത്രവും തിരഞ്ഞെടുക്കാം. ഫ്രെയിമിനനുസരിച്ച് സ്വയമേവ ക്രമീകരിക്കപ്പെടും.'}
          </p>
        </div>

        {/* Inline error feedback (icon + clear Malayalam text) */}
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-950/50 px-3.5 py-3 text-sm text-amber-100"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {!photo ? (
          <div className="flex flex-col gap-4">
            <button
              type="button"
              onClick={onRequestUpload}
              disabled={photoDecoding}
              className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#FFCA00] px-5 py-3 text-base font-bold text-[#071811] transition-transform duration-150 hover:bg-[#E5B600] active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
            >
              {photoDecoding ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin shrink-0" aria-hidden="true" />
                  <span>ഫോട്ടോ ലോഡ് ചെയ്യുന്നു...</span>
                </>
              ) : (
                <>
                  <ImagePlus className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>ഫോട്ടോ തിരഞ്ഞെടുക്കുക</span>
                </>
              )}
            </button>

            <div className="flex items-start gap-2.5 border-t border-[#1C3D2F] pt-4 text-xs leading-relaxed text-[#A9BFB5]">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#FFCA00]"
                aria-hidden="true"
              />
              <span>
                നിങ്ങളുടെ ഫോട്ടോ ഫോണിൽ തന്നെയാണ് തയ്യാറാക്കുന്നത്. സെർവറിലേക്ക് അപ്‌ലോഡ് ചെയ്യില്ല.
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Zoom Controls */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="poster-zoom-slider" className="font-medium text-[#F4F7F5]">
                  വലുപ്പം ക്രമീകരിക്കുക (സൂം)
                </label>
                <span className="font-semibold tabular-nums text-[#FFCA00]">
                  {zoomPercent}%
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepZoom(-0.1)}
                  disabled={transform.zoom <= MIN_ZOOM}
                  aria-label="സൂം കുറയ്ക്കുക"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#1C3D2F] bg-[#071811] text-[#F4F7F5] transition-colors hover:border-[#2E5E49] active:scale-95 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>

                <div className="flex min-h-[44px] flex-1 items-center px-1">
                  <input
                    id="poster-zoom-slider"
                    type="range"
                    min={MIN_ZOOM}
                    max={MAX_ZOOM}
                    step={0.01}
                    value={transform.zoom}
                    onChange={(e) => onZoomChange(parseFloat(e.target.value))}
                    aria-label="ഫോട്ടോ സൂം സ്ലൈഡർ"
                    className="poster-slider w-full"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => stepZoom(0.1)}
                  disabled={transform.zoom >= MAX_ZOOM}
                  aria-label="സൂം കൂട്ടുക"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#1C3D2F] bg-[#071811] text-[#F4F7F5] transition-colors hover:border-[#2E5E49] active:scale-95 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Secondary Framing Buttons: Reset Center + Replace Photo */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onReset}
                disabled={!isModified}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#1C3D2F] bg-[#071811] px-3 py-2.5 text-sm font-medium text-[#F4F7F5] transition-colors hover:border-[#2E5E49] active:scale-[0.98] disabled:opacity-45 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">പുനഃക്രമീകരിക്കുക</span>
              </button>

              <button
                type="button"
                onClick={onRequestUpload}
                disabled={photoDecoding}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#1C3D2F] bg-[#071811] px-3 py-2.5 text-sm font-medium text-[#F4F7F5] transition-colors hover:border-[#2E5E49] active:scale-[0.98] disabled:opacity-45 whitespace-nowrap"
              >
                <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">ഫോട്ടോ മാറ്റുക</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Primary Thumb-Zone Export & One-Click Share Actions */}
      <div className="flex flex-col gap-3 border-t border-[#1C3D2F] pt-5">
        {photo && (
          <button
            type="button"
            onClick={onDownload}
            disabled={!canExport}
            className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#FFCA00] px-5 py-3 text-base font-bold text-[#071811] transition-transform duration-150 hover:bg-[#E5B600] active:scale-[0.98] disabled:opacity-50 whitespace-nowrap"
          >
            {exporting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin shrink-0" aria-hidden="true" />
                <span>ഡൗൺലോഡ് തയ്യാറാക്കുന്നു...</span>
              </>
            ) : (
              <>
                <Download className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>പോസ്റ്റർ ഡൗൺലോഡ് ചെയ്യുക</span>
              </>
            )}
          </button>
        )}

        <div className={photo ? 'grid grid-cols-2 gap-2.5' : 'flex flex-col gap-2.5'}>
          <button
            type="button"
            onClick={onShare}
            disabled={sharing}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#2B5944] bg-[#133124] px-4 py-2.5 text-sm font-semibold text-[#F4F7F5] transition-colors hover:border-[#FFCA00]/60 hover:bg-[#183C2C] active:scale-[0.98] disabled:opacity-50 whitespace-nowrap"
          >
            {sharing ? (
              <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Share2 className="h-4 w-4 shrink-0 text-[#FFCA00]" aria-hidden="true" />
            )}
            <span className="truncate">{photo ? 'പങ്കിടുക' : 'ക്യാമ്പയിൻ പങ്കിടുക'}</span>
          </button>

          {photo && (
            <button
              type="button"
              onClick={onCopyLink}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#1C3D2F] bg-[#071811] px-4 py-2.5 text-sm font-medium text-[#A9BFB5] transition-colors hover:border-[#2E5E49] hover:text-[#F4F7F5] active:scale-[0.98] whitespace-nowrap"
            >
              <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">ലിങ്ക് പകർത്തുക</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
