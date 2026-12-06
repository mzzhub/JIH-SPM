import React, { useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface DownloadSuccessModalProps {
  open: boolean;
  onClose: () => void;
}

export function DownloadSuccessModal({ open, onClose }: DownloadSuccessModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-success-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-[#24523E] bg-[#0D241B] p-5 text-center shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#153528] text-[#FFCA00]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>

        <h2
          id="download-success-title"
          className="mt-3.5 text-lg font-bold tracking-tight text-[#F4F7F5] sm:text-xl"
        >
          ഡൗൺലോഡ് പൂർത്തിയായി
        </h2>

        <p className="mt-2.5 text-sm leading-relaxed text-[#A9BFB5] sm:text-base">
          ഇനി ഡൗൺലോഡ് ചെയ്ത ഈ ഫോട്ടോ നിങ്ങളുടെ വാട്സ്ആപ്പ്, ഫേസ്ബുക്ക്, ഇൻസ്റ്റഗ്രാം
          അക്കൗണ്ടുകളിൽ പ്രൊഫൈൽ ചിത്രമായി നൽകൂ.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#FFCA00] px-5 py-2.5 text-base font-bold text-[#071811] transition-transform duration-150 hover:bg-[#E5B600] active:scale-[0.98]"
        >
          OK
        </button>
      </div>
    </div>
  );
}
