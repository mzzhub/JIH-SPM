import React from 'react';
import { HelpCircle } from 'lucide-react';

interface EventDetailsProps {
  onOpenInstructions: () => void;
}

interface ProgramDetailItem {
  label: string;
  lines: string[];
}

const PROGRAM_DETAILS: ProgramDetailItem[] = [
  { label: 'തിയ്യതി', lines: ['2026 ഡിസംബർ 12, ശനി'] },
  { label: 'സമയം', lines: ['വൈകുന്നേരം 04:30 – 09:00'] },
  { label: 'വേദി', lines: ['അൽ ജാമിഅ കാമ്പസ്, ശാന്തപുരം'] },
  { label: 'സംഘാടകർ', lines: ['ജമാഅത്തെ ഇസ്‌ലാമി ഹിന്ദ്', 'ശാന്തപുരം ഏരിയ'] },
];

export function EventDetails({ onOpenInstructions }: EventDetailsProps) {
  return (
    <section id="program-details" className="mx-auto w-full max-w-6xl px-3.5 py-5 sm:px-6 lg:py-8">
      <div className="rounded-2xl border border-[#1C3D2F] bg-[#0D241B] p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROGRAM_DETAILS.map((item) => (
            <div key={item.label} className="flex flex-col gap-1 break-words">
              <span className="text-xs font-medium text-[#7B9689]">{item.label}</span>
              <div className="flex flex-col text-sm font-semibold leading-snug text-[#F4F7F5] sm:text-base">
                {item.lines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-[#1C3D2F] pt-3">
          <button
            type="button"
            onClick={onOpenInstructions}
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[#A9BFB5] transition-colors hover:text-[#FFCA00] sm:text-sm"
          >
            <HelpCircle className="h-4 w-4 shrink-0 text-[#FFCA00]" aria-hidden="true" />
            <span>പ്രൊഫൈൽ തയ്യാറാക്കുന്ന വിധം വീണ്ടും കാണുക</span>
          </button>
        </div>
      </div>
    </section>
  );
}
