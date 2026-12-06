import React, { useEffect, useState } from 'react';
import type { EventCountdownState } from '../types/poster';

// 12 December 2026, Saturday, 4:30 PM IST to 9:00 PM IST (UTC+05:30)
const EVENT_START_MS = new Date('2026-12-12T16:30:00+05:30').getTime();
const EVENT_END_MS = new Date('2026-12-12T21:00:00+05:30').getTime();

function computeEventCountdown(nowMs: number): EventCountdownState {
  if (nowMs >= EVENT_START_MS && nowMs <= EVENT_END_MS) {
    return { phase: 'ongoing', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  if (nowMs > EVENT_END_MS) {
    return { phase: 'concluded', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diffSeconds = Math.max(0, Math.floor((EVENT_START_MS - nowMs) / 1000));
  const days = Math.floor(diffSeconds / 86400);
  const hours = Math.floor((diffSeconds % 86400) / 3600);
  const minutes = Math.floor((diffSeconds % 3600) / 60);
  const seconds = diffSeconds % 60;

  return {
    phase: 'upcoming',
    days,
    hours,
    minutes,
    seconds,
  };
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function BottomCountdown() {
  const [countdown, setCountdown] = useState<EventCountdownState>(() =>
    computeEventCountdown(Date.now())
  );

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setCountdown(computeEventCountdown(Date.now()));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const units = [
    { label: 'ദിവസം', value: padTwo(countdown.days) },
    { label: 'മണിക്കൂർ', value: padTwo(countdown.hours) },
    { label: 'മിനിറ്റ്', value: padTwo(countdown.minutes) },
    { label: 'സെക്കൻഡ്', value: padTwo(countdown.seconds) },
  ];

  return (
    <footer
      id="event-countdown"
      className="mt-auto border-t border-[#1C3D2F] bg-[#06130D] px-4 py-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-6"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        {countdown.phase === 'upcoming' && (
          <>
            <p className="text-xs font-medium text-[#A9BFB5] sm:text-sm">
              സമ്മേളനത്തിലേക്ക് ഇനി
            </p>
            <div
              className="mt-4 grid w-full max-w-lg grid-cols-4 gap-2 sm:gap-4"
              aria-label="സമ്മേളന കൗണ്ട്ഡൗൺ"
            >
              {units.map((unit) => (
                <div
                  key={unit.label}
                  className="flex flex-col items-center justify-center rounded-xl border border-[#1C3D2F] bg-[#0D241B] px-2 py-3.5 sm:px-4 sm:py-5"
                >
                  <span className="font-display text-2xl font-bold tracking-tight tabular-nums text-[#FFCA00] sm:text-4xl">
                    {unit.value}
                  </span>
                  <span className="mt-1 text-xs font-medium text-[#A9BFB5] sm:text-sm">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {countdown.phase === 'ongoing' && (
          <div className="rounded-2xl border border-[#FFCA00]/35 bg-[#0D241B] px-6 py-6 sm:px-10">
            <p className="font-display text-xl font-bold text-[#FFCA00] sm:text-2xl">
              സമ്മേളനം നടന്നുകൊണ്ടിരിക്കുന്നു
            </p>
          </div>
        )}

        {countdown.phase === 'concluded' && (
          <div className="rounded-2xl border border-[#1C3D2F] bg-[#0D241B] px-6 py-6 sm:px-10">
            <p className="font-display text-xl font-bold text-[#F4F7F5] sm:text-2xl">
              സമ്മേളനം സമാപിച്ചിരിക്കുന്നു
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[#7B9689]">
          <span>ജമാഅത്തെ ഇസ്‌ലാമി ഹിന്ദ്</span>
          <span aria-hidden="true">·</span>
          <span>ശാന്തപുരം ഏരിയ സമ്മേളനം</span>
          <span aria-hidden="true">·</span>
          <span>2026 ഡിസംബർ 12</span>
        </div>
      </div>
    </footer>
  );
}
