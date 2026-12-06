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
    {
      label: countdown.days === 1 ? 'Day' : 'Days',
      value: padTwo(countdown.days),
    },
    {
      label: countdown.hours === 1 ? 'Hour' : 'Hours',
      value: padTwo(countdown.hours),
    },
    {
      label: countdown.minutes === 1 ? 'Min' : 'Mins',
      value: padTwo(countdown.minutes),
    },
    {
      label: countdown.seconds === 1 ? 'Sec' : 'Secs',
      value: padTwo(countdown.seconds),
    },
  ];

  return (
    <aside
      id="event-countdown"
      aria-label="Event Countdown"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#1C3D2F] bg-[#06130D]/95 px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:px-6"
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-center sm:justify-between sm:gap-4">
        <span className="hidden text-xs font-medium text-[#A9BFB5] sm:inline">
          ശാന്തപുരം ഏരിയ സമ്മേളനം · ഡിസംബർ 12
        </span>

        {countdown.phase === 'upcoming' && (
          <div className="grid w-full max-w-sm grid-cols-4 gap-1.5 sm:w-auto sm:min-w-[300px] sm:gap-2">
            {units.map((unit) => (
              <div
                key={unit.label}
                className="flex flex-col items-center justify-center rounded-lg border border-[#1C3D2F] bg-[#0D241B] px-1.5 py-1.5 sm:px-3"
              >
                <span className="font-display text-sm font-bold leading-none tabular-nums text-[#FFCA00] sm:text-base">
                  {unit.value}
                </span>
                <span className="mt-1 text-[10px] font-medium leading-none text-[#A9BFB5] sm:text-[11px]">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {countdown.phase === 'ongoing' && (
          <div className="rounded-lg border border-[#FFCA00]/35 bg-[#0D241B] px-4 py-2 text-center">
            <p className="font-display text-sm font-bold text-[#FFCA00] sm:text-base">
              സമ്മേളനം നടന്നുകൊണ്ടിരിക്കുന്നു
            </p>
          </div>
        )}

        {countdown.phase === 'concluded' && (
          <div className="rounded-lg border border-[#1C3D2F] bg-[#0D241B] px-4 py-2 text-center">
            <p className="font-display text-sm font-bold text-[#F4F7F5] sm:text-base">
              സമ്മേളനം സമാപിച്ചിരിക്കുന്നു
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
