import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Lock,
  Unlock,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import type { DemoRole, Listing, ListingCategory } from '../data/mockData';
import { BoardingPassCard } from './BoardingPassCard';

export type MarketplaceFilter = 'all' | 'early-access' | ListingCategory;

interface MarketplaceSectionProps {
  listings: Listing[];
  viewerRole: DemoRole;
  elapsedSeconds: number;
  selectedFilter: MarketplaceFilter;
  onFilterChange: (filter: MarketplaceFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectListing: (listing: Listing) => void;
  onUpgradeClick: () => void;
  onVerifyProvider: (listingId: string) => void;
  onRoleChange: (role: DemoRole) => void;
  onOpenMatch: () => void;
  matchActive: boolean;
  matchPulseKey: number;
  onClearMatch: () => void;
  corridorLabel: string;
  standalone?: boolean;
}

const FILTER_TABS: { id: MarketplaceFilter; label: string }[] = [
  { id: 'all', label: 'All (6)' },
  { id: 'early-access', label: '24h Early Access' },
  { id: 'housing', label: 'Housing' },
  { id: 'food', label: 'Food & Tiffin' },
  { id: 'part-time', label: 'Part-Time' },
  { id: 'full-time', label: 'Full-Time' },
  { id: 'pickup', label: 'Airport Pickup' },
  { id: 'essentials', label: 'Essentials' },
];

export function MarketplaceSection({
  listings,
  viewerRole,
  elapsedSeconds,
  selectedFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  onSelectListing,
  onUpgradeClick,
  onVerifyProvider,
  onRoleChange,
  onOpenMatch,
  matchActive,
  matchPulseKey,
  onClearMatch,
  corridorLabel,
  standalone = false,
}: MarketplaceSectionProps) {
  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (matchActive && !item.provider.verified && !item.isEarlyAccess) return false;
      if (selectedFilter === 'early-access' && !item.isEarlyAccess) return false;
      if (
        selectedFilter !== 'all' &&
        selectedFilter !== 'early-access' &&
        item.category !== selectedFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.provider.name.toLowerCase().includes(q) ||
        item.ticketCode.toLowerCase().includes(q)
      );
    });
  }, [listings, selectedFilter, searchQuery, matchActive]);

  const lockedCount = useMemo(() => {
    return listings.filter(
      (item) => item.isEarlyAccess && item.unlocksInSeconds - elapsedSeconds > 0
    ).length;
  }, [listings, elapsedSeconds]);

  return (
    <section
      id="marketplace-preview"
      className={standalone ? 'py-12 sm:py-16 bg-white' : 'py-20 sm:py-24 bg-white'}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-800 tracking-wide">
              Interactive Marketplace Preview · {corridorLabel}
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Verified listings, boarding-pass clarity
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Three listings are open to everyone and three sit inside the 24-hour Priority Window.
              Toggle the Demo View in the navbar to lock, unlock, or stamp providers live.
            </p>
          </div>

          {/* Live role feedback bar */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5 shrink-0">
            <div className="flex items-center gap-2.5 text-sm">
              {viewerRole === 'free' && (
                <>
                  <Lock className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
                  <span className="text-slate-700">
                    Viewing as <strong className="text-slate-900">Free User</strong> ·{' '}
                    <span className="tabular-nums">{lockedCount}</span> locked
                  </span>
                </>
              )}
              {viewerRole === 'premium' && (
                <>
                  <Unlock className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span className="text-slate-700">
                    Viewing as <strong className="text-slate-900">Premium Member</strong> · all
                    unlocked
                  </span>
                </>
              )}
              {viewerRole === 'admin' && (
                <>
                  <ShieldCheck className="h-4 w-4 text-blue-900 shrink-0" aria-hidden="true" />
                  <span className="text-slate-700">
                    Viewing as <strong className="text-slate-900">Admin</strong> · click pending
                    badge to stamp
                  </span>
                </>
              )}
            </div>
            {viewerRole === 'free' ? (
              <button
                type="button"
                onClick={() => onRoleChange('premium')}
                className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Preview Premium
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onRoleChange('free')}
                className="rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Preview Free Lock
              </button>
            )}
          </div>
        </div>

        {/* Active AI Match feedback banner */}
        {matchActive && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-950"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>
                <strong>Matches Ready:</strong> Filtered to verified & priority listings for{' '}
                {corridorLabel}.
              </span>
            </div>
            <button
              type="button"
              onClick={onClearMatch}
              className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer whitespace-nowrap"
            >
              Show all listings
            </button>
          </motion.div>
        )}

        {/* Search + Filter Controls + Glowing AI Match CTA */}
        <div className="mt-8 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter listings by category"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0 -mx-1 px-1"
          >
            {FILTER_TABS.map((tab) => {
              const active = selectedFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onFilterChange(tab.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0b1120] text-white'
                      : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search city, role, or code…"
                aria-label="Search listings"
                className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/15"
              />
            </div>

            <button
              type="button"
              onClick={onOpenMatch}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_-4px_rgba(37,99,235,0.55)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>AI Match My Corridor</span>
            </button>
          </div>
        </div>

        {/* Listings Grid or Empty State */}
        {filteredListings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-10 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-14 text-center"
          >
            <SlidersHorizontal className="mx-auto h-7 w-7 text-slate-400 mb-3" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900">
              No matching listings in this view
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Try clearing your search or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                onFilterChange('all');
                onSearchChange('');
                onClearMatch();
              }}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0b1120] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          </motion.div>
        ) : (
          <div
            key={matchPulseKey}
            className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredListings.map((listing, index) => (
              <BoardingPassCard
                key={listing.id}
                listing={listing}
                viewerRole={viewerRole}
                remainingSeconds={Math.max(0, listing.unlocksInSeconds - elapsedSeconds)}
                onSelect={onSelectListing}
                onUpgradeClick={onUpgradeClick}
                onVerifyProvider={onVerifyProvider}
                notchSurface="white"
                staggerIndex={index}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
