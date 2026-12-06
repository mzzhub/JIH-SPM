import React from 'react';
import { HelpCircle } from 'lucide-react';

interface EventDetailsProps {
  onOpenInstructions: () => void;
}

const PROGRAM_DETAILS = [
  { label: 'തിയ്യതി', value: '2026 ഡിസംബർ 12, ശനി' },
  { label: 'സമയം', value: 'വൈകുന്നേരം 04:30 – 09:00' },
  { label: 'വേദി', value: 'അൽ ജാമിഅ കാമ്പസ്, ശാന്തപുരം' },
  { label: 'സംഘാടകർ', value: 'ജമാഅത്തെ ഇസ്‌ലാമി ഹിന്ദ്, ശാന്തപുരം ഏരിയ' },
];

export function EventDetails({ onOpenInstructions }: EventDetailsProps) {
  return (
    <section id="program-details" className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="border-t border-[#1C3D2F] pt-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROGRAM_DETAILS.map((item) => (
            <div key={item.label} className="flex flex-col gap-1">
              <span className="text-xs font-medium text-[#7B9689]">{item.label}</span>
              <span className="text-sm font-semibold leading-snug text-[#F4F7F5] sm:text-base">
                {item.value}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-start">
          <button
            type="button"
            onClick={onOpenInstructions}
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[#A9BFB5] transition-colors hover:text-[#FFCA00] sm:text-sm"
          >
            <HelpCircle className="h-4 w-4 shrink-0 text-[#FFCA00]" aria-hidden="true" />
            <span>പോസ്റ്റർ തയ്യാറാക്കുന്ന വിധം വീണ്ടും കാണുക</span>
          </button>
        </div>
      </div>
    </section>
  );
}
