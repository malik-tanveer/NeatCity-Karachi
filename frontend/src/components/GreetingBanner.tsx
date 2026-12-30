import { useEffect, useState } from 'react';
import { Clock, Moon, Snowflake, Sun, Sunrise, Sunset } from 'lucide-react';
import type { ApiUser } from '../lib/api';
import { ROLE_TO_DISPLAY, formatDistrictLabel } from '../lib/domain';

function getSeasonLabel(month: number): { label: string; isWinter: boolean } {
  if (month === 11 || month === 0 || month === 1) {
    return { label: 'Winter Season', isWinter: true };
  }
  if (month >= 2 && month <= 4) return { label: 'Spring Season', isWinter: false };
  if (month >= 5 && month <= 8) return { label: 'Summer Season', isWinter: false };
  return { label: 'Autumn Season', isWinter: false };
}

function getGreeting(hour: number) {
  if (hour >= 5 && hour < 12) return { text: 'Good Morning', icon: Sunrise, accent: 'text-amber-300' };
  if (hour >= 12 && hour < 17) return { text: 'Good Afternoon', icon: Sun, accent: 'text-yellow-300' };
  if (hour >= 17 && hour < 21) return { text: 'Good Evening', icon: Sunset, accent: 'text-orange-300' };
  return { text: 'Good Night', icon: Moon, accent: 'text-sky-300' };
}

export function GreetingBanner({ user, subtitle }: { user: ApiUser; subtitle?: string }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const pktParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Karachi',
    hour: 'numeric',
    hour12: false,
  }).formatToParts(now);
  const hour = Number(pktParts.find((p) => p.type === 'hour')?.value ?? now.getHours());
  const greeting = getGreeting(hour);
  const GreetIcon = greeting.icon;
  const season = getSeasonLabel(now.getMonth());
  const timeText = now.toLocaleTimeString('en-PK', {
    timeZone: 'Asia/Karachi',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  const dateText = now.toLocaleDateString('en-PK', {
    timeZone: 'Asia/Karachi',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const firstName = (user.name || 'Member').split(' ')[0];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-[#0f3430] p-6 text-white shadow-elevated ring-1 ring-white/10">
      <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-14 left-1/3 h-40 w-40 rounded-full bg-sky-500/15 blur-3xl" />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-emerald-200 ring-1 ring-white/15 backdrop-blur-sm">
              <GreetIcon className={`h-3.5 w-3.5 ${greeting.accent}`} />
              {greeting.text}
            </span>
            {season.isWinter ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-400/15 px-3 py-1 text-sky-200 ring-1 ring-sky-300/25">
                <Snowflake className="h-3.5 w-3.5 text-sky-300" />
                Karachi Winter
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-slate-200 ring-1 ring-white/15">
                {season.label}
              </span>
            )}
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              {ROLE_TO_DISPLAY[user.role]}
            </span>
          </div>

          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            {greeting.text}, {firstName}
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-slate-300 sm:text-sm">
            {subtitle ||
              `${user.role === 'admin' ? 'City-wide oversight across all 7 Karachi districts' : `${formatDistrictLabel(user.district)}${user.area ? ` · ${user.area}` : ''}`}`}
          </p>
        </div>

        <div className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md sm:items-end">
          <div className="flex items-center gap-2 font-display text-xl font-extrabold tabular-nums tracking-tight text-white sm:text-2xl">
            <Clock className="h-4 w-4 text-emerald-400" />
            {timeText}
          </div>
          <div className="mt-0.5 text-xs font-medium text-slate-300">{dateText} · PKT</div>
        </div>
      </div>
    </div>
  );
}
