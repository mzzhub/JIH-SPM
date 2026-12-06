import React, { useEffect } from 'react';

interface InstructionsModalProps {
  open: boolean;
  onClose: () => void;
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

export function InstructionsModal({ open, onClose }: InstructionsModalProps) {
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
      aria-labelledby="instructions-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#24523E] bg-[#0D241B] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="instructions-modal-title"
          className="text-xl font-bold tracking-tight text-[#F4F7F5]"
        >
          പോസ്റ്റർ തയ്യാറാക്കുന്ന വിധം
        </h2>

        <div className="mt-5 flex flex-col gap-4">
          {USAGE_STEPS.map((step) => (
            <div key={step.number} className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold text-[#F4F7F5] sm:text-base">
                <span className="mr-2 tabular-nums text-[#FFCA00]">{step.number}</span>
                {step.title}
              </h3>
              <p className="text-xs leading-relaxed text-[#A9BFB5] sm:text-sm">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#FFCA00] px-5 py-3 text-base font-bold text-[#071811] transition-transform duration-150 hover:bg-[#E5B600] active:scale-[0.98]"
        >
          OK
        </button>
      </div>
    </div>
  );
}
