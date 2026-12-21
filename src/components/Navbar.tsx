import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Compass } from 'lucide-react';
import type { DemoRole } from '../data/mockData';

interface NavbarProps {
  viewerRole: DemoRole;
  onRoleChange: (role: DemoRole) => void;
  activeView: 'landing' | 'marketplace';
  onViewChange: (view: 'landing' | 'marketplace') => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  pendingKycCount?: number;
  onOpenVerificationDesk?: () => void;
}

const ROLE_OPTIONS: { id: DemoRole; label: string; shortLabel: string }[] = [
  { id: 'free', label: 'Free User', shortLabel: 'Free' },
  { id: 'premium', label: 'Premium Member', shortLabel: 'Premium' },
  { id: 'admin', label: 'Admin', shortLabel: 'Admin' },
];

export function Navbar({
  viewerRole,
  onRoleChange,
  activeView,
  onViewChange,
  onNavigateSection,
  onOpenAuth,
  pendingKycCount = 0,
  onOpenVerificationDesk,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Stay dark midnight-navy over the hero at top of landing page for seamless depth
  const darkChrome = activeView === 'landing' && !scrolled && !mobileOpen;

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    if (activeView !== 'landing') {
      onViewChange('landing');
      window.setTimeout(() => {
        onNavigateSection(sectionId);
      }, 60);
    } else {
      onNavigateSection(sectionId);
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-300 ${
        darkChrome
          ? 'bg-[#0b1120]/72 border-white/10 text-white'
          : 'bg-white/86 border-slate-200/80 text-slate-900'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            onViewChange('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setMobileOpen(false);
          }}
          className={`flex items-center gap-2 text-lg font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 ${
            darkChrome
              ? 'text-white focus-visible:outline-sky-400'
              : 'text-slate-900 focus-visible:outline-blue-700'
          }`}
        >
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
              darkChrome
                ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-[0_0_16px_rgba(59,130,246,0.45)]'
                : 'bg-blue-900 text-white'
            }`}
          >
            <Compass className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span>StudMate</span>
        </button>

        {/* Navigation Links (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className={`hidden lg:flex items-center gap-6 text-sm font-medium ${
            darkChrome ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onViewChange('marketplace');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeView === 'marketplace'
                ? 'text-blue-900 font-semibold'
                : darkChrome
                ? 'hover:text-white'
                : 'hover:text-slate-900'
            }`}
          >
            Marketplace
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('how-it-works')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              darkChrome ? 'hover:text-white' : 'hover:text-slate-900'
            }`}
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('priority-access')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              darkChrome ? 'hover:text-white' : 'hover:text-slate-900'
            }`}
          >
            Priority Access
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('pricing')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              darkChrome ? 'hover:text-white' : 'hover:text-slate-900'
            }`}
          >
            Pricing
          </button>
          {viewerRole === 'admin' && onOpenVerificationDesk && (
            <button
              type="button"
              onClick={() => onOpenVerificationDesk()}
              className={`whitespace-nowrap shrink-0 cursor-pointer font-semibold transition-colors ${
                darkChrome
                  ? 'text-emerald-300 hover:text-emerald-200'
                  : 'text-emerald-700 hover:text-emerald-800'
              }`}
            >
              Verification Desk{pendingKycCount > 0 ? ` (${pendingKycCount})` : ''}
            </button>
          )}
        </nav>

        {/* Right Controls: Subtle Demo View Switcher + CTA */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Demo view switcher"
            className={`flex items-center rounded-lg p-1 border transition-colors ${
              darkChrome
                ? 'bg-white/[0.06] border-white/12'
                : 'bg-slate-100 border-slate-200/80'
            }`}
          >
            {ROLE_OPTIONS.map((opt) => {
              const active = viewerRole === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onRoleChange(opt.id)}
                  className={`relative rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? darkChrome
                        ? opt.id === 'premium'
                          ? 'text-amber-200'
                          : opt.id === 'admin'
                          ? 'text-emerald-200'
                          : 'text-white'
                        : 'text-slate-900'
                      : darkChrome
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-role-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className={`absolute inset-0 rounded-md ${
                        darkChrome
                          ? opt.id === 'premium'
                            ? 'bg-amber-400/20 border border-amber-400/40'
                            : opt.id === 'admin'
                            ? 'bg-emerald-400/20 border border-emerald-400/40'
                            : 'bg-white/15 border border-white/25'
                          : opt.id === 'premium'
                          ? 'bg-amber-100 border border-amber-300/80 shadow-xs'
                          : opt.id === 'admin'
                          ? 'bg-emerald-50 border border-emerald-300/80 shadow-xs'
                          : 'bg-white border border-slate-200/80 shadow-xs'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 hidden xl:inline">{opt.label}</span>
                  <span className="relative z-10 xl:hidden">{opt.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              darkChrome
                ? 'bg-white text-slate-950 hover:bg-slate-100 shadow-[0_0_24px_rgba(255,255,255,0.16)]'
                : 'bg-[#0b1120] text-white hover:bg-blue-900'
            }`}
          >
            Get Started
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className={`md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border cursor-pointer shrink-0 ${
            darkChrome
              ? 'border-white/20 bg-white/10 text-white hover:bg-white/15'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-slate-200 bg-white text-slate-900 px-4 py-4 shadow-lg"
          >
            <div className="mb-4">
              <p className="text-xs font-medium text-slate-500 mb-2">Demo View</p>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
                {ROLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={viewerRole === opt.id}
                    onClick={() => onRoleChange(opt.id)}
                    className={`rounded-md py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      viewerRole === opt.id
                        ? opt.id === 'premium'
                          ? 'bg-amber-100 text-amber-950 font-semibold shadow-xs'
                          : opt.id === 'admin'
                          ? 'bg-emerald-100 text-emerald-950 font-semibold shadow-xs'
                          : 'bg-white text-slate-900 font-semibold shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <nav className="flex flex-col divide-y divide-slate-100 text-sm font-medium text-slate-700">
              <button
                type="button"
                onClick={() => {
                  onViewChange('marketplace');
                  setMobileOpen(false);
                }}
                className="py-3 text-left cursor-pointer"
              >
                Marketplace Preview
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('how-it-works')}
                className="py-3 text-left cursor-pointer"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('priority-access')}
                className="py-3 text-left cursor-pointer"
              >
                24h Priority Access
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('pricing')}
                className="py-3 text-left cursor-pointer"
              >
                Pricing
              </button>
            </nav>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('signin');
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('signup');
                }}
                className="rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                Get Started
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
