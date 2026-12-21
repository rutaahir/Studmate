import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeftRight,
  Check,
  ShieldCheck,
  Lock,
  Unlock,
  Compass,
  Sparkles,
  Radar,
  Menu,
  X,
} from 'lucide-react';
import {
  ORIGIN_COUNTRIES,
  DESTINATION_COUNTRIES,
  CORRIDOR_STATS,
  PRICING_PLANS,
  type Listing,
  type ListingCategory,
} from '../data/mockData';
import { useStudMate } from '../context/StudMateContext';
import { FlightPathLoader } from './FlightPathLoader';
import { PassportStampBadge } from './PassportStampBadge';
import { BoardingPassCard } from './BoardingPassCard';
import { RouteTimeline } from './RouteTimeline';
import { ActivityTicker } from './ActivityTicker';
import { CategoryBentoGrid } from './CategoryBentoGrid';
import { MatchThinkingModal } from './MatchThinkingModal';
import { TiltCard } from './TiltCard';
import { ListingDetailModal } from './ListingDetailModal';
import { AuthModal } from './AuthModal';

export function PublicHome() {
  const {
    originCode,
    setOriginCode,
    destinationCode,
    setDestinationCode,
    listings,
    elapsedSeconds,
    setAppMode,
    setStudentIsPro,
    openOnboarding,
    showToast,
    verifyListingProvider,
  } = useStudMate();

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [matchModalOpen, setMatchModalOpen] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const origin = useMemo(
    () => ORIGIN_COUNTRIES.find((c) => c.code === originCode) ?? ORIGIN_COUNTRIES[0],
    [originCode]
  );

  const destination = useMemo(
    () =>
      DESTINATION_COUNTRIES.find((c) => c.code === destinationCode) ?? DESTINATION_COUNTRIES[0],
    [destinationCode]
  );

  const corridorStats = CORRIDOR_STATS[destination.code] ?? CORRIDOR_STATS.GB;
  const corridorLabel = `${origin.name} → ${destination.name}`;
  const showcaseListing: Listing = listings[0];
  const secondaryHeroListing: Listing = listings[1];
  const selectedListing = useMemo(
    () => listings.find((l) => l.id === selectedListingId) ?? null,
    [listings, selectedListingId]
  );

  const handleNavigateSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCategoryClick = (_catId: ListingCategory) => {
    setAppMode('student');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Opened Student Portal to explore verified listings.');
  };

  const cycleDestination = () => {
    const idx = DESTINATION_COUNTRIES.findIndex((d) => d.code === destinationCode);
    const next = DESTINATION_COUNTRIES[(idx + 1) % DESTINATION_COUNTRIES.length];
    setDestinationCode(next.code);
  };

  const darkChrome = !scrolled && !mobileMenuOpen;

  return (
    <div className="min-h-screen bg-[#f4f6fa] text-slate-900 flex flex-col">
      {/* Clean Public Visitor Navbar (No Admin or Private Dashboard controls) */}
      <header
        className={`sticky top-11 z-40 border-b backdrop-blur-xl transition-colors duration-300 ${
          darkChrome
            ? 'bg-[#0b1120]/75 border-white/10 text-white'
            : 'bg-white/88 border-slate-200/80 text-slate-900'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className={`flex items-center gap-2 text-lg font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer ${
              darkChrome ? 'text-white' : 'text-slate-900'
            }`}
          >
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                darkChrome
                  ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white'
                  : 'bg-blue-900 text-white'
              }`}
            >
              <Compass className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span>StudMate</span>
          </button>

          <nav
            aria-label="Public navigation"
            className={`hidden md:flex items-center gap-6 text-sm font-medium ${
              darkChrome ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            <button
              type="button"
              onClick={() => handleNavigateSection('categories')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                darkChrome ? 'hover:text-white' : 'hover:text-slate-900'
              }`}
            >
              Categories
            </button>
            <button
              type="button"
              onClick={() => handleNavigateSection('how-it-works')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                darkChrome ? 'hover:text-white' : 'hover:text-slate-900'
              }`}
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleNavigateSection('priority-access')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                darkChrome ? 'hover:text-white' : 'hover:text-slate-900'
              }`}
            >
              Priority Access
            </button>
            <button
              type="button"
              onClick={() => handleNavigateSection('pricing')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                darkChrome ? 'hover:text-white' : 'hover:text-slate-900'
              }`}
            >
              Pricing
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className={`text-xs font-semibold px-3 py-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                darkChrome ? 'text-slate-200 hover:text-white' : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openOnboarding('student')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                darkChrome
                  ? 'bg-white text-slate-950 hover:bg-slate-100'
                  : 'bg-[#0b1120] text-white hover:bg-blue-900'
              }`}
            >
              Get Started
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className={`md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border cursor-pointer ${
              darkChrome
                ? 'border-white/20 bg-white/10 text-white'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white text-slate-900 px-4 py-4 space-y-3 shadow-lg">
            <button
              type="button"
              onClick={() => handleNavigateSection('categories')}
              className="block w-full py-2 text-left text-sm font-medium"
            >
              Categories
            </button>
            <button
              type="button"
              onClick={() => handleNavigateSection('how-it-works')}
              className="block w-full py-2 text-left text-sm font-medium"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleNavigateSection('priority-access')}
              className="block w-full py-2 text-left text-sm font-medium"
            >
              Priority Access
            </button>
            <button
              type="button"
              onClick={() => handleNavigateSection('pricing')}
              className="block w-full py-2 text-left text-sm font-medium"
            >
              Pricing
            </button>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModalOpen(true);
                }}
                className="rounded-lg border border-slate-200 py-2.5 text-sm font-semibold text-slate-700"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openOnboarding('student');
                }}
                className="rounded-lg bg-[#0b1120] py-2.5 text-sm font-semibold text-white"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* BAND 1: DARK MIDNIGHT-NAVY HERO */}
        <section className="relative hero-midnight-grid overflow-x-clip">
          <div className="hero-dot-overlay pointer-events-none absolute inset-0" aria-hidden="true" />
          <div
            className="animate-glow-drift pointer-events-none absolute -top-24 left-[12%] h-[420px] w-[420px] rounded-full bg-indigo-600/25 blur-[110px]"
            aria-hidden="true"
          />
          <div
            className="animate-glow-drift-alt pointer-events-none absolute bottom-0 right-[6%] h-[360px] w-[360px] rounded-full bg-emerald-500/12 blur-[100px]"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:pt-16 sm:pb-32">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
              {/* Left */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-semibold text-emerald-300"
                >
                  <Radar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Global Student Relocation Network · {origin.airportCode} to{' '}
                    {destination.airportCode}
                  </span>
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className="mt-4 text-[clamp(2.35rem,4.4vw,3.75rem)] font-extrabold tracking-tight leading-[1.06] text-white"
                >
                  Move abroad with every essential verified before you fly
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="mt-5 max-w-xl text-base sm:text-[17px] leading-relaxed text-slate-300"
                >
                  StudMate connects incoming international students with vetted housing, home-style
                  tiffin kitchens, visa-compliant part-time shifts, and arrivals pickup through one
                  trusted corridor.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.16 }}
                  className="mt-8 rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/14 p-4 sm:p-5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)]"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-slate-200">
                      Select your study corridor
                    </span>
                    <button
                      type="button"
                      onClick={cycleDestination}
                      className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-white cursor-pointer whitespace-nowrap"
                    >
                      <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                      <span>Next route</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block">
                      <span className="block text-xs text-slate-400 mb-1">Moving from</span>
                      <div className="relative flex items-center rounded-lg border border-white/15 bg-[#0b1120]/70 px-3 py-2.5">
                        <span className="text-lg mr-2 leading-none" aria-hidden="true">
                          {origin.flag}
                        </span>
                        <select
                          value={originCode}
                          onChange={(e) => setOriginCode(e.target.value)}
                          className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none cursor-pointer [&>option]:bg-[#0b1120]"
                          aria-label="Origin country"
                        >
                          {ORIGIN_COUNTRIES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.name} ({c.airportCode})
                            </option>
                          ))}
                        </select>
                      </div>
                    </label>

                    <label className="block">
                      <span className="block text-xs text-slate-400 mb-1">Studying in</span>
                      <div className="relative flex items-center rounded-lg border border-white/15 bg-[#0b1120]/70 px-3 py-2.5">
                        <span className="text-lg mr-2 leading-none" aria-hidden="true">
                          {destination.flag}
                        </span>
                        <select
                          value={destinationCode}
                          onChange={(e) => setDestinationCode(e.target.value)}
                          className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none cursor-pointer [&>option]:bg-[#0b1120]"
                          aria-label="Destination country"
                        >
                          {DESTINATION_COUNTRIES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.name} ({c.airportCode})
                            </option>
                          ))}
                        </select>
                      </div>
                    </label>
                  </div>

                  <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setMatchModalOpen(true)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_28px_rgba(59,130,246,0.5)] hover:brightness-110 transition-all whitespace-nowrap cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
                      <span>AI Match My Corridor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openOnboarding('student')}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/[0.12] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Get Started</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              </div>

              {/* Right: 3D-Layered Live Corridor Radar + Unclipped Boarding Pass Stack */}
              <div className="lg:col-span-6 flex flex-col justify-center gap-5">
                <TiltCard maxTilt={5} liftY={-3}>
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.14 }}
                    className="rounded-2xl bg-[#101a35]/80 backdrop-blur-xl border border-white/15 p-5 sm:p-6 shadow-[0_24px_60px_-20px_rgba(37,99,235,0.4)]"
                  >
                    <div className="flex items-center justify-between gap-3 mb-4 text-xs">
                      <span className="font-semibold text-white">Live Corridor Radar</span>
                      <span className="font-mono tabular-nums text-emerald-300">
                        {corridorStats.listings.toLocaleString()} verified · {corridorStats.avgMatch} avg reply
                      </span>
                    </div>
                    <FlightPathLoader
                      fromCode={origin.airportCode}
                      toCode={destination.airportCode}
                      fromCity={origin.city}
                      toCity={destination.city}
                      destinationKey={destination.code.split('-')[0]}
                      theme="dark"
                    />
                  </motion.div>
                </TiltCard>

                <div className="relative pt-2 space-y-3 sm:space-y-4">
                  <div className="hidden sm:block sm:pl-8 relative z-0">
                    <TiltCard maxTilt={5} baseRotateZ={1.2} liftY={-4}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.28 }}
                        onClick={() => setSelectedListingId(secondaryHeroListing.id)}
                        className="rounded-2xl bg-[#131e3b]/95 border border-white/15 p-4 shadow-xl cursor-pointer backdrop-blur-md"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={secondaryHeroListing.imageUrl}
                              alt={secondaryHeroListing.imageAlt}
                              referrerPolicy="no-referrer"
                              className="h-12 w-16 rounded-lg object-cover shrink-0 bg-slate-800"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-mono text-amber-300">
                                {secondaryHeroListing.ticketCode}
                              </p>
                              <p className="text-sm font-semibold text-white truncate">
                                {secondaryHeroListing.title}
                              </p>
                              <p className="text-xs text-slate-400 truncate">
                                {secondaryHeroListing.provider.name} · FSA 5/5
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-sm font-semibold text-white tabular-nums shrink-0">
                            {secondaryHeroListing.priceDisplay}
                          </span>
                        </div>
                      </motion.div>
                    </TiltCard>
                  </div>

                  <div className="relative z-10 sm:pr-6">
                    <TiltCard maxTilt={7} baseRotateZ={-1.2} liftY={-6}>
                      <motion.div
                        initial={{ opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.22 }}
                        onClick={() => setSelectedListingId(showcaseListing.id)}
                        className="rounded-2xl bg-white text-slate-900 border border-white/70 overflow-hidden shadow-[0_32px_70px_-18px_rgba(0,0,0,0.65)] cursor-pointer ticket-notch-surface-dark"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
                          <div className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto bg-slate-100 min-h-[168px]">
                            <img
                              src={showcaseListing.imageUrl}
                              alt={showcaseListing.imageAlt}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-xs text-slate-500">
                                  <span className="font-mono text-blue-900 font-semibold">
                                    {showcaseListing.ticketCode}
                                  </span>{' '}
                                  · {showcaseListing.city}
                                </p>
                                <h2 className="mt-1 text-base font-bold leading-snug text-slate-900">
                                  {showcaseListing.title}
                                </h2>
                                <p className="mt-1 text-xs text-slate-600">
                                  {showcaseListing.campusProximity}
                                </p>
                              </div>
                              <PassportStampBadge verified size="sm" interactive />
                            </div>

                            <div className="ticket-divider pt-3 space-y-2">
                              <div className="flex items-center justify-between gap-3">
                                <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                                  {showcaseListing.priceDisplay}
                                  <span className="ml-1 font-sans text-xs font-normal text-slate-500">
                                    / mo
                                  </span>
                                </span>
                                <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap">
                                  Click stamp to replay
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-3 text-slate-400/80" aria-hidden="true">
                                <div className="barcode-strip h-3 flex-1 opacity-65" />
                                <span className="font-mono text-[10px] tracking-widest">PRIORITY</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </TiltCard>
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Trust Stats Strip */}
            <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-white/10 pt-8">
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                  {corridorStats.listings.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Active verified listings in {destination.name}
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-semibold text-emerald-400 tabular-nums">
                  {corridorStats.providers}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Screened landlords, kitchens & employers
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                  {corridorStats.avgMatch}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Median reply time for Student Pro
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-semibold text-amber-400 tabular-nums">
                  24h
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Transparent early-access countdown window
                </p>
              </div>
            </div>
          </div>
        </section>

        <ActivityTicker />

        {/* BAND 2: BENTO CATEGORY GRID */}
        <div id="categories">
          <CategoryBentoGrid
            selectedFilter="all"
            onCategoryClick={handleCategoryClick}
            onOpenMarketplace={() => {
              setAppMode('student');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>

        {/* BAND 3: HOW STUDMATE PROTECTS BOTH SIDES */}
        <section id="how-it-works" className="py-20 sm:py-24 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-4 lg:sticky lg:top-32">
                <p className="text-xs font-semibold text-emerald-700">
                  How StudMate Protects Both Sides
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                  Three checkpoints from offer letter to keys in hand
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                  Every landlord, tiffin kitchen, and shift employer earns the green stamp only
                  after passing document screening inside our dedicated Admin Console.
                </p>
                <div className="mt-6 flex items-center gap-4">
                  <PassportStampBadge verified interactive />
                  <p className="text-xs leading-relaxed text-slate-600 max-w-[190px]">
                    Click the passport stamp to preview the verification seal.
                  </p>
                </div>
              </div>
              <div className="lg:col-span-8">
                <RouteTimeline />
              </div>
            </div>
          </div>
        </section>

        {/* BAND 4: 24-HOUR PRIORITY ACCESS COMPARISON */}
        <section
          id="priority-access"
          className="relative py-20 sm:py-28 hero-midnight-grid overflow-x-clip border-y border-white/10"
        >
          <div
            className="pointer-events-none absolute top-10 left-[14%] h-72 w-72 rounded-full bg-emerald-500/15 blur-[100px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute bottom-10 right-[12%] h-72 w-72 rounded-full bg-amber-500/18 blur-[100px]"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-amber-300">
                24-Hour Priority Access Window
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
                See the exact same listing as Premium vs. Free
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
                Every newly verified room or shift opens to Student Pro members first with full
                direct contact. Free members still see pricing, facts, and a live ticking unlock
                countdown — zero dark patterns.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
              <div className="flex flex-col">
                <div className="mb-3 flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                    <Unlock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Premium Member · Instant Unlock</span>
                  </span>
                  <span className="text-slate-400">Direct phone, email & video tour</span>
                </div>
                <BoardingPassCard
                  listing={showcaseListing}
                  viewerRole="premium"
                  forceMode="premium"
                  variant="dark"
                  notchSurface="dark"
                  remainingSeconds={Math.max(0, showcaseListing.unlocksInSeconds - elapsedSeconds)}
                  onSelect={(l) => setSelectedListingId(l.id)}
                  onUpgradeClick={() => {
                    setStudentIsPro(true);
                    setAppMode('student');
                  }}
                />
              </div>

              <div className="flex flex-col">
                <div className="mb-3 flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                    <Lock className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    <span>Free User · Live Countdown Lock</span>
                  </span>
                  <span className="text-slate-400">Opens publicly when timer hits zero</span>
                </div>
                <BoardingPassCard
                  listing={showcaseListing}
                  viewerRole="free"
                  forceMode="free"
                  variant="dark"
                  notchSurface="dark"
                  remainingSeconds={Math.max(0, showcaseListing.unlocksInSeconds - elapsedSeconds)}
                  onSelect={(l) => setSelectedListingId(l.id)}
                  onUpgradeClick={() => {
                    setStudentIsPro(true);
                    setAppMode('student');
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* BAND 5: PRICING */}
        <section id="pricing" className="py-20 sm:py-24 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="max-w-xl">
                <p className="text-xs font-semibold text-blue-800">Simple Pricing</p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                  Built for one smooth intake or ongoing hosting
                </h2>
              </div>

              <div
                role="group"
                aria-label="Billing cycle"
                className="inline-flex items-center rounded-lg bg-slate-100 p-1 border border-slate-200/80 self-start"
              >
                {(['monthly', 'annual'] as const).map((cycle) => (
                  <button
                    key={cycle}
                    type="button"
                    aria-pressed={billingCycle === cycle}
                    onClick={() => setBillingCycle(cycle)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      billingCycle === cycle
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cycle === 'monthly' ? 'Monthly' : 'Annual (Save 35%)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {PRICING_PLANS.map((plan) => (
                <TiltCard key={plan.id} maxTilt={3.5} liftY={-4} className="h-full">
                  <div
                    className={`flex h-full flex-col rounded-2xl p-7 border transition-shadow ${
                      plan.highlighted
                        ? 'bg-gradient-to-b from-[#111c38] to-[#0b1120] text-white border-blue-500/40 shadow-[0_24px_55px_-20px_rgba(37,99,235,0.45)]'
                        : 'bg-[#f4f6fa] text-slate-900 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-bold">{plan.name}</h3>
                      {plan.highlighted && (
                        <span className="text-xs font-semibold text-amber-300">Most Popular</span>
                      )}
                    </div>
                    <p
                      className={`mt-1 text-xs ${
                        plan.highlighted ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {plan.audience}
                    </p>
                    <div className="mt-6 flex items-baseline gap-1.5">
                      <span className="font-mono text-4xl font-semibold tabular-nums">
                        {billingCycle === 'monthly' ? plan.priceMonthly : plan.priceAnnual}
                      </span>
                      <span
                        className={`text-sm ${
                          plan.highlighted ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        / month
                      </span>
                    </div>
                    <p
                      className={`mt-3 text-sm leading-relaxed ${
                        plan.highlighted ? 'text-slate-200' : 'text-slate-600'
                      }`}
                    >
                      {plan.description}
                    </p>
                    <ul className="mt-6 space-y-2.5 flex-1">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm">
                          <Check
                            className={`h-4 w-4 mt-0.5 shrink-0 ${
                              plan.highlighted ? 'text-emerald-400' : 'text-emerald-600'
                            }`}
                            aria-hidden="true"
                          />
                          <span className={plan.highlighted ? 'text-slate-100' : 'text-slate-700'}>
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => {
                        if (plan.id === 'student-pro') {
                          setStudentIsPro(true);
                          setAppMode('student');
                          showToast('Student Pro activated — opened Student Portal.');
                        } else if (plan.id === 'provider-pro') {
                          openOnboarding('provider');
                        } else {
                          openOnboarding('student');
                        }
                      }}
                      className={`mt-8 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                        plan.highlighted
                          ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.3)]'
                          : 'bg-white text-slate-900 border border-slate-300 hover:border-blue-900 hover:text-blue-900'
                      }`}
                    >
                      {plan.ctaLabel}
                    </button>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* QUIET MIDNIGHT-NAVY FOOTER */}
      <footer className="bg-[#0b1120] border-t border-white/10 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2 text-lg font-bold tracking-tight text-white">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>StudMate</span>
              </div>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
                Neutral two-sided relocation marketplace built for verified international student
                corridors — housing, home-style tiffin, compliant jobs, and arrivals support.
              </p>
            </div>
            <div className="md:col-span-2 text-sm">
              <p className="font-semibold text-white">Platform</p>
              <ul className="mt-3 space-y-2 text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateSection('categories')}
                    className="hover:text-white cursor-pointer"
                  >
                    Categories
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateSection('how-it-works')}
                    className="hover:text-white cursor-pointer"
                  >
                    Verification Process
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateSection('priority-access')}
                    className="hover:text-white cursor-pointer"
                  >
                    Priority Access
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateSection('pricing')}
                    className="hover:text-white cursor-pointer"
                  >
                    Pricing
                  </button>
                </li>
              </ul>
            </div>
            <div className="md:col-span-3 text-sm">
              <p className="font-semibold text-white">Active Corridors</p>
              <ul className="mt-3 space-y-2 text-slate-400">
                <li>India → United Kingdom</li>
                <li>India → Canada</li>
                <li>India → Australia</li>
                <li>India → Germany</li>
              </ul>
            </div>
            <div className="md:col-span-2 text-sm">
              <p className="font-semibold text-white">Trust & Legal</p>
              <ul className="mt-3 space-y-2 text-slate-400">
                <li className="inline-flex items-center gap-1.5 text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>DPS Ready</span>
                </li>
                <li>Mediation Terms</li>
                <li>Privacy Notice</li>
                <li>support@studmate.org</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} StudMate. All rights reserved.</p>
            <p>Verified international student corridors worldwide.</p>
          </div>
        </div>
      </footer>

      <MatchThinkingModal
        open={matchModalOpen}
        fromCode={origin.airportCode}
        toCode={destination.airportCode}
        toCity={destination.city}
        totalMatches={listings.length}
        earlyAccessCount={listings.filter((l) => l.isEarlyAccess).length}
        onClose={() => setMatchModalOpen(false)}
        onApplyMatches={() => {
          setMatchModalOpen(false);
          setAppMode('student');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          showToast(`Corridor matched for ${corridorLabel} — opened Student Portal.`);
        }}
      />

      <ListingDetailModal
        listing={selectedListing}
        viewerRole="free"
        remainingSeconds={
          selectedListing ? Math.max(0, selectedListing.unlocksInSeconds - elapsedSeconds) : 0
        }
        onClose={() => setSelectedListingId(null)}
        onUpgradeClick={() => {
          setStudentIsPro(true);
          setAppMode('student');
        }}
        onVerifyProvider={verifyListingProvider}
      />

      <AuthModal
        open={authModalOpen}
        initialMode="signin"
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(msg) => {
          showToast(msg);
          setAppMode('student');
        }}
      />
    </div>
  );
}
