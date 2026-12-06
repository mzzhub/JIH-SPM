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
      className="mt-auto w-full border-t border-[#1C3D2F] bg-[#06130D] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row sm:gap-4">
        <span className="text-xs font-medium text-[#7B9689] whitespace-nowrap">
          ശാന്തപുരം ഏരിയ സമ്മേളനം · ഡിസംബർ 12
        </span>

        {countdown.phase === 'upcoming' && (
          <div
            className="flex items-center gap-3 sm:gap-4"
            aria-label="സമ്മേളന കൗണ്ട്ഡൗൺ"
          >
            {units.map((unit, index) => (
              <div key={unit.label} className="flex items-baseline gap-1">
                <span className="font-display text-sm font-bold tabular-nums text-[#FFCA00] sm:text-base">
                  {unit.value}
                </span>
                <span className="text-[11px] font-medium text-[#A9BFB5] sm:text-xs">
                  {unit.label}
                </span>
                {index < units.length - 1 && (
                  <span aria-hidden="true" className="ml-2 text-[#1C3D2F]">
                    ·
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {countdown.phase === 'ongoing' && (
          <p className="font-display text-sm font-bold text-[#FFCA00] sm:text-base">
            സമ്മേളനം നടന്നുകൊണ്ടിരിക്കുന്നു
          </p>
        )}

        {countdown.phase === 'concluded' && (
          <p className="font-display text-sm font-bold text-[#F4F7F5] sm:text-base">
            സമ്മേളനം സമാപിച്ചിരിക്കുന്നു
          </p>
        )}
      </div>
    </footer>
  );
}
