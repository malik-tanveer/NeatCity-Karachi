import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MapPin,
  Phone,
  Settings,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ApiUser } from '../lib/api';
import { ROLE_DASHBOARD_PATH, ROLE_TO_DISPLAY, ROLE_TO_SLUG, formatDistrictLabel } from '../lib/domain';
import { Avatar } from './ui';

export function UserProfileMenu({ user, href, onLogout }: { user: ApiUser; href: string; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const base = `/app/${ROLE_TO_SLUG[user.role]}`;
  const dashboardHref = user.public_code ? `/app/u/${user.public_code}` : ROLE_DASHBOARD_PATH[user.role];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Open profile menu"
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 pr-2.5 transition hover:border-emerald-400/60 hover:bg-slate-50"
      >
        <Avatar name={user.name} photoPath={user.photo_path} size="sm" />
        <span className="hidden max-w-28 truncate text-xs font-semibold text-navy-900 md:inline">
          {user.name.split(' ')[0]}
        </span>
        <ChevronDown className={`hidden h-3.5 w-3.5 text-slate-500 transition-transform sm:block ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-elevated animate-fade-up">
          {/* Rich Profile Header */}
          <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-[#113331] p-4 text-white">
            <div className="flex items-center gap-3">
              <Avatar name={user.name} photoPath={user.photo_path} size="lg" />
              <div className="min-w-0 flex-1">
                <strong className="block truncate font-display text-sm font-bold text-white">{user.name}</strong>
                <span className="block truncate text-[11px] text-slate-300">{user.email}</span>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    <ShieldCheck className="h-3 w-3" /> {ROLE_TO_DISPLAY[user.role]}
                  </span>
                  {user.public_code && (
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
                      {user.public_code}
                    </span>
                  )}
                </div>
              </div>
            </div>
            {user.designation && (
              <p className="mt-2.5 truncate text-[11px] text-emerald-200">{user.designation}</p>
            )}
          </div>

          {/* Location & Phone Summary */}
          <div className="space-y-1.5 border-b border-slate-100 px-4 py-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span className="truncate">
                {user.role === 'admin'
                  ? `${user.city || 'Karachi'} · All 7 Districts`
                  : `${formatDistrictLabel(user.district)}${user.area ? ` · ${user.area}` : ''}`}
              </span>
            </div>
            {user.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-civic-600" />
                <span className="truncate">{user.phone}</span>
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div className="p-2">
            <Link to={dashboardHref} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <LayoutDashboard className="h-4 w-4 text-emerald-600" /> Go to Dashboard
            </Link>
            <Link to={href} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <UserRound className="h-4 w-4 text-civic-600" /> Edit Profile &amp; Photo
            </Link>
            <Link to={`${base}/notifications`} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <Bell className="h-4 w-4 text-amber-600" /> Notifications
            </Link>
            <Link to={href} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <Settings className="h-4 w-4 text-slate-500" /> Account Settings
            </Link>
            <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <ExternalLink className="h-4 w-4 text-slate-500" /> Public Website
            </Link>
          </div>

          <div className="border-t border-slate-100 p-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-rose-700 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
