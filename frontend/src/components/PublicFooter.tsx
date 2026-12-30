import { Link } from 'react-router-dom';
import { Github, MapPin, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './ui';
import { firebaseConfigured } from '../lib/firebase';

export function PublicFooter() {
  return (
    <footer className="bg-navy-900 text-slate-300">
      <div className="nc-container py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <BrandLogo dark subtitle="Student-Developed Civic Platform" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Smarter Waste Management. Cleaner Communities. A student-developed civic technology platform
              to coordinate waste reporting, district operations, field evidence, and human verification.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-800 px-3 py-1">
                <MapPin className="h-3.5 w-3.5 text-emerald-400" /> Karachi, Pakistan
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-800 px-3 py-1" title={firebaseConfigured ? 'Secure Authentication is configured' : 'Secure Authentication is ready when environment credentials are configured'}>
                <ShieldCheck className="h-3.5 w-3.5 text-amber-300" /> Secure Authentication{firebaseConfigured ? '' : ' · Ready'}
              </span>
            </div>
          </div>

          <FooterCol
            title="Platform"
            links={[
              ['Home', '/'],
              ['About NeatCity', '/about'],
              ['How It Works', '/how-it-works'],
              ['Role Hierarchy', '/hierarchy'],
              ['Features', '/features'],
            ]}
          />
          <FooterCol
            title="Karachi & Project"
            links={[
              ['Karachi Districts', '/districts'],
              ['Project Portfolio', '/#portfolio'],
              ['Help & FAQs', '/help'],
              ['Contact Us', '/contact'],
            ]}
          />
          <FooterCol
            title="Access & Legal"
            links={[
              ['Sign In', '/login'],
              ['Citizen Registration', '/register'],
              ['Privacy Policy', '/privacy'],
              ['Terms & Conditions', '/terms'],
            ]}
          />
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-navy-700/80 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Student-developed academic project · Demonstration platform, not an active government service.</span>
          </div>
          <span>© 2026 NeatCity · Student Project</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-white">{title}</h4>
      <ul className="space-y-2.5">
        {links.map(([label, to]) => (
          <li key={to}>
            <Link to={to} className="text-sm text-slate-400 transition hover:text-emerald-400">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

