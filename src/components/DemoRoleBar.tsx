import { motion } from 'framer-motion';
import { Globe, GraduationCap, Building2, ShieldCheck } from 'lucide-react';
import { useStudMate } from '../context/StudMateContext';
import type { AppMode } from '../data/mockData';

const MODE_OPTIONS: {
  id: AppMode;
  label: string;
  shortLabel: string;
  icon: typeof Globe;
}[] = [
  { id: 'public', label: 'Public Home', shortLabel: 'Home', icon: Globe },
  { id: 'student', label: 'Student Portal', shortLabel: 'Student', icon: GraduationCap },
  { id: 'provider', label: 'Provider Portal', shortLabel: 'Provider', icon: Building2 },
  { id: 'admin', label: 'Admin Console', shortLabel: 'Admin', icon: ShieldCheck },
];

export function DemoRoleBar() {
  const { appMode, setAppMode, kycSubmissions } = useStudMate();
  const pendingCount = kycSubmissions.filter((s) => s.status === 'pending').length;

  return (
    <div
      role="region"
      aria-label="Workspace view switcher"
      className="sticky top-0 z-50 h-11 border-b border-white/10 bg-[#070b14] text-slate-200 px-3 sm:px-6 flex items-center justify-between gap-3"
    >
      <span className="hidden md:inline-flex items-center gap-2 text-[11px] font-mono tracking-wide text-slate-400 whitespace-nowrap shrink-0">
        <span>DEMO WORKSPACE</span>
      </span>

      <div className="flex flex-1 md:flex-none items-center justify-center gap-1 overflow-x-auto no-scrollbar">
        {MODE_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = appMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setAppMode(opt.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active ? 'text-white' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="workspace-mode-indicator"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className={`absolute inset-0 rounded-md ${
                    opt.id === 'admin'
                      ? 'bg-emerald-500/20 border border-emerald-400/40'
                      : opt.id === 'provider'
                      ? 'bg-indigo-500/25 border border-indigo-400/45'
                      : opt.id === 'student'
                      ? 'bg-blue-500/25 border border-sky-400/45'
                      : 'bg-white/12 border border-white/20'
                  }`}
                  aria-hidden="true"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="relative z-10 hidden sm:inline">{opt.label}</span>
              <span className="relative z-10 sm:hidden">{opt.shortLabel}</span>
              {opt.id === 'admin' && pendingCount > 0 && (
                <span className="relative z-10 ml-0.5 rounded bg-amber-400 px-1 py-0 text-[10px] font-mono font-bold text-slate-950 leading-tight tabular-nums">
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <span className="hidden lg:inline text-[11px] text-slate-500 whitespace-nowrap shrink-0">
        4 isolated views · shared live state
      </span>
    </div>
  );
}
