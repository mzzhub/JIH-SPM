import React from 'react';

const PROGRAM_DETAILS = [
  { label: 'തിയ്യതി', value: '2026 ഡിസംബർ 12, ശനി' },
  { label: 'സമയം', value: 'വൈകുന്നേരം 04:30 – 09:00' },
  { label: 'വേദി', value: 'അൽ ജാമിഅ കാമ്പസ്, ശാന്തപുരം' },
  { label: 'സംഘാടകർ', value: 'ജമാഅത്തെ ഇസ്‌ലാമി ഹിന്ദ്, ശാന്തപുരം ഏരിയ' },
];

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
      '1080×1080 ഉയർന്ന നിലവാരത്തിൽ സേവ് ചെയ്ത് വാട്സ്ആപ്പ്, ഇൻസ്റ്റഗ്രാം, ഫേസ്ബുക്ക് പ്രൊഫൈൽ ചിത്രമാക്കാം.',
  },
];

export function EventDetails() {
  return (
    <section id="program-details" className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="border-t border-[#1C3D2F] pt-10">
        {/* Minimal Program Labels & Event Details */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROGRAM_DETAILS.map((item) => (
            <div key={item.label} className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#7B9689]">{item.label}</span>
              <span className="text-base font-semibold leading-snug text-[#F4F7F5]">
                {item.value}
              </span>
            </div>
          ))}
        </div>

        {/* Clean 3-step Editorial Guide */}
        <div className="mt-10 border-t border-[#1C3D2F] pt-10">
          <h2 className="text-lg font-bold text-[#F4F7F5] sm:text-xl">
            പോസ്റ്റർ തയ്യാറാക്കുന്ന വിധം
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {USAGE_STEPS.map((step) => (
              <div key={step.number} className="flex flex-col gap-2">
                <h3 className="text-base font-semibold text-[#F4F7F5]">
                  <span className="mr-2 tabular-nums text-[#FFCA00]">{step.number}</span>
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#A9BFB5]">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
