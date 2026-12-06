import React, { useEffect, useState } from 'react';

interface InstructionsModalProps {
  open: boolean;
  onClose: () => void;
}

interface ViewportSize {
  width: number;
  height: number;
}

const USAGE_STEPS = [
  {
    number: '01.',
    title: 'ഫോട്ടോ തിരഞ്ഞെടുക്കുക',
    description:
      'ഫോൺ ഗാലറിയിൽ നിന്നോ ക്യാമറയിൽ നിന്നോ വ്യക്തിഗതമോ കുടുംബസമേതമോ ആയ ഏത് ചിത്രവും തിരഞ്ഞെടുക്കാം.',
  },
  {
    number: '02.',
    title: 'ഭംഗിയായി ക്രമീകരിക്കുക',
    description:
      'ഫ്രെയിമിനുള്ളിൽ വിരൽ ഉപയോഗിച്ച് ഫോട്ടോ നീക്കിയും സൂം ചെയ്തും മുഖം വ്യക്തമായി ക്രമീകരിക്കുക.',
  },
  {
    number: '03.',
    title: 'ഡൗൺലോഡ് ചെയ്ത് പങ്കിടുക',
    description:
      'ഉയർന്ന നിലവാരത്തിൽ സേവ് ചെയ്ത് വാട്സ്ആപ്പ്, ഇൻസ്റ്റഗ്രാം, ഫേസ്ബുക്ക് പ്രൊഫൈൽ ചിത്രമാക്കാം.',
  },
];

function readViewportSize(): ViewportSize {
  if (typeof window === 'undefined') {
    return { width: 390, height: 844 };
  }
  const vv = window.visualViewport;
  return {
    width: Math.round(vv?.width ?? window.innerWidth),
    height: Math.round(vv?.height ?? window.innerHeight),
  };
}

export function InstructionsModal({ open, onClose }: InstructionsModalProps) {
  const [viewport, setViewport] = useState<ViewportSize>(() => readViewportSize());

  useEffect(() => {
    if (!open) return;

    const updateViewport = () => setViewport(readViewportSize());
    updateViewport();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    window.visualViewport?.addEventListener('resize', updateViewport);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
      window.visualViewport?.removeEventListener('resize', updateViewport);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  // Analyze device dimensions to guarantee clean fit without clipping or overflow
  const isCompactHeight = viewport.height < 640;
  const isNarrowWidth = viewport.width < 380;
  const horizontalMargin = isNarrowWidth ? 20 : 32;
  const verticalMargin = isCompactHeight ? 24 : 40;
  const computedMaxWidth = Math.min(Math.max(260, viewport.width - horizontalMargin), 440);
  const computedMaxHeight = Math.max(240, viewport.height - verticalMargin);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="instructions-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        style={{
          maxWidth: `${computedMaxWidth}px`,
          maxHeight: `${computedMaxHeight}px`,
        }}
        className={`flex w-full flex-col overflow-hidden rounded-2xl border border-[#24523E] bg-[#0D241B] shadow-2xl ${
          isCompactHeight || isNarrowWidth ? 'p-4' : 'p-5 sm:p-6'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="instructions-modal-title"
          className={`shrink-0 font-bold tracking-tight text-[#F4F7F5] ${
            isCompactHeight || isNarrowWidth ? 'text-lg' : 'text-xl'
          }`}
        >
          പ്രൊഫൈൽ തയ്യാറാക്കുന്ന വിധം
        </h2>

        <div
          className={`min-h-0 flex-1 overflow-y-auto pr-1 ${
            isCompactHeight ? 'mt-3 flex flex-col gap-3' : 'mt-4 flex flex-col gap-4'
          }`}
        >
          {USAGE_STEPS.map((step) => (
            <div key={step.number} className="flex flex-col gap-0.5">
              <h3
                className={`font-semibold text-[#F4F7F5] ${
                  isCompactHeight || isNarrowWidth ? 'text-sm' : 'text-sm sm:text-base'
                }`}
              >
                <span className="mr-2 tabular-nums text-[#FFCA00]">{step.number}</span>
                {step.title}
              </h3>
              <p
                className={`leading-relaxed text-[#A9BFB5] ${
                  isCompactHeight || isNarrowWidth ? 'text-xs' : 'text-xs sm:text-sm'
                }`}
              >
                {step.description}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className={`shrink-0 flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#FFCA00] px-5 py-2.5 text-base font-bold text-[#071811] transition-transform duration-150 hover:bg-[#E5B600] active:scale-[0.98] ${
            isCompactHeight ? 'mt-4' : 'mt-5'
          }`}
        >
          OK
        </button>
      </div>
    </div>
  );
}
