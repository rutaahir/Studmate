import { motion } from 'framer-motion';
import {
  Home,
  UtensilsCrossed,
  Clock,
  Briefcase,
  GraduationCap,
  PlaneLanding,
  ShoppingBag,
  Users,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import { CATEGORIES, type ListingCategory } from '../data/mockData';
import type { MarketplaceFilter } from './MarketplaceSection';

interface CategoryBentoGridProps {
  selectedFilter: MarketplaceFilter;
  onCategoryClick: (catId: ListingCategory) => void;
  onOpenMarketplace: () => void;
}

const ICON_MAP: Record<ListingCategory, typeof Home> = {
  housing: Home,
  food: UtensilsCrossed,
  'part-time': Clock,
  'full-time': Briefcase,
  colleges: GraduationCap,
  pickup: PlaneLanding,
  essentials: ShoppingBag,
  mentor: Users,
};

const BG_IMAGE_MAP: Partial<Record<ListingCategory, string>> = {
  housing: '/src/assets/images/listing_manchester_en_suite_1797834664439.jpg',
  'part-time': '/src/assets/images/listing_cafe_barista_1797834665302.jpg',
  food: '/src/assets/images/listing_indian_tiffin_1797834665131.jpg',
};

const MINI_BADGE_MAP: Partial<Record<ListingCategory, string>> = {
  housing: 'DPS deposit protected',
  'part-time': '20 hr/wk visa-safe',
  food: 'FSA 5/5 hygiene',
  'full-time': 'PSW sponsor path',
  pickup: 'Live flight tracking',
  essentials: 'Save ~£140 vs retail',
};

export function CategoryBentoGrid({
  selectedFilter,
  onCategoryClick,
  onOpenMarketplace,
}: CategoryBentoGridProps) {
  const byId = (id: ListingCategory) => CATEGORIES.find((c) => c.id === id)!;

  const housing = byId('housing');
  const partTime = byId('part-time');
  const food = byId('food');
  const fullTime = byId('full-time');
  const bottomRow: ListingCategory[] = ['colleges', 'pickup', 'essentials', 'mentor'];

  return (
    <section className="py-20 sm:py-24 bg-[#f4f6fa] border-b border-slate-200/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-blue-800 tracking-wide">
              Corridor Ecosystem
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Every arrival step in one corridor
            </h2>
            <p className="mt-2.5 text-[15px] text-slate-600">
              Explore verified categories tailored to your intake. Click any tile to filter the live
              boarding-pass board below.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenMarketplace}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-900 hover:text-blue-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Open full marketplace view</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Asymmetric 4-col Bento Grid */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[176px] gap-4">
          {/* HERO TILE 1: PG & Housing (2x2) */}
          {(() => {
            const Icon = ICON_MAP.housing;
            const active = selectedFilter === 'housing';
            return (
              <motion.button
                type="button"
                whileHover={{ y: -4 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onCategoryClick('housing')}
                className={`group relative sm:col-span-2 lg:row-span-2 min-h-[280px] lg:min-h-0 rounded-2xl overflow-hidden text-left p-6 sm:p-7 flex flex-col justify-between cursor-pointer border transition-all ${
                  active
                    ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                    : 'border-slate-900/15 hover:border-blue-400/60 hover:shadow-[0_24px_48px_-18px_rgba(11,17,32,0.45)]'
                }`}
              >
                <img
                  src={BG_IMAGE_MAP.housing}
                  alt="Modern student en-suite room in Manchester"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0b1120]/92 via-[#0b1120]/50 to-[#0b1120]/25"
                  aria-hidden="true"
                />
                {/* Shimmer sweep on hover */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.1)_50%,transparent_70%)]"
                  aria-hidden="true"
                />

                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/12 backdrop-blur-md border border-white/20 px-3 py-1.5 text-xs font-medium text-white">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>{MINI_BADGE_MAP.housing}</span>
                  </div>
                  <span className="rounded-full bg-[#0b1120]/65 backdrop-blur-md border border-white/15 px-3 py-1 font-mono text-xs font-semibold text-white tabular-nums">
                    {housing.count} live
                  </span>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-4">
                  <div>
                    <motion.span
                      className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/14 backdrop-blur-md border border-white/20 text-white mb-3 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105"
                      aria-hidden="true"
                    >
                      <Icon className="h-5 w-5" />
                    </motion.span>
                    <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                      {housing.label}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-200 max-w-sm">
                      Video-checked rooms, private studios, and university halls with CAS-ready
                      exemption letters.
                    </p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-900 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </motion.button>
            );
          })()}

          {/* HERO TILE 2: Part-Time Jobs (2x1) */}
          {(() => {
            const Icon = ICON_MAP['part-time'];
            const active = selectedFilter === 'part-time';
            return (
              <motion.button
                type="button"
                whileHover={{ y: -4 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onCategoryClick('part-time')}
                className={`group relative sm:col-span-2 min-h-[190px] lg:min-h-0 rounded-2xl overflow-hidden text-left p-5 sm:p-6 flex flex-col justify-between cursor-pointer border transition-all ${
                  active
                    ? 'border-amber-400 ring-2 ring-amber-400/40'
                    : 'border-slate-900/15 hover:border-amber-400/70 hover:shadow-[0_20px_40px_-18px_rgba(245,158,11,0.35)]'
                }`}
              >
                <img
                  src={BG_IMAGE_MAP['part-time']}
                  alt="Specialty coffee shop offering part-time student shifts"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-r from-[#0b1120]/90 via-[#0b1120]/70 to-[#0b1120]/35"
                  aria-hidden="true"
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 backdrop-blur-md border border-amber-300/40 px-3 py-1 text-xs font-semibold text-amber-200">
                    <Clock className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    <span>{MINI_BADGE_MAP['part-time']}</span>
                  </div>
                  <span className="rounded-full bg-[#0b1120]/65 backdrop-blur-md border border-white/15 px-2.5 py-1 font-mono text-xs font-semibold text-white tabular-nums">
                    {partTime.count} live
                  </span>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/14 backdrop-blur-md border border-white/20 text-white shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105"
                      aria-hidden="true"
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-xl font-bold tracking-tight text-white">
                        {partTime.label}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-200">
                        Verified PAYE employers respecting term-time hour limits
                      </p>
                    </div>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-900 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </motion.button>
            );
          })()}

          {/* TILE 3: Food & Tiffin (Photo accent) */}
          {(() => {
            const Icon = ICON_MAP.food;
            const active = selectedFilter === 'food';
            return (
              <motion.button
                type="button"
                whileHover={{ y: -4 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onCategoryClick('food')}
                className={`group relative min-h-[168px] lg:min-h-0 rounded-2xl overflow-hidden text-left p-5 flex flex-col justify-between cursor-pointer border transition-all ${
                  active
                    ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                    : 'border-slate-900/15 hover:border-emerald-400/60 hover:shadow-lg'
                }`}
              >
                <img
                  src={BG_IMAGE_MAP.food}
                  alt="Homemade Indian vegetarian tiffin meal"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0b1120]/90 via-[#0b1120]/55 to-[#0b1120]/25"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 backdrop-blur-md text-white transition-transform duration-300 group-hover:-translate-y-1">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-white/90 tabular-nums">
                    {food.count}
                  </span>
                </div>
                <div className="relative z-10">
                  <p className="text-[11px] font-medium text-emerald-300">{MINI_BADGE_MAP.food}</p>
                  <h3 className="text-base font-bold text-white">{food.label}</h3>
                </div>
              </motion.button>
            );
          })()}

          {/* TILE 4: Full-Time Jobs (Deep Indigo gradient) */}
          {(() => {
            const Icon = ICON_MAP['full-time'];
            const active = selectedFilter === 'full-time';
            return (
              <motion.button
                type="button"
                whileHover={{ y: -4 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onCategoryClick('full-time')}
                className={`group relative min-h-[168px] lg:min-h-0 rounded-2xl overflow-hidden text-left p-5 flex flex-col justify-between cursor-pointer border transition-all bg-gradient-to-br from-[#0f1f4b] via-[#172c6b] to-[#0b1120] ${
                  active
                    ? 'border-sky-400 ring-2 ring-sky-400/40'
                    : 'border-blue-800/60 hover:border-sky-400/70 hover:shadow-[0_18px_36px_-18px_rgba(37,99,235,0.5)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/12 text-sky-300 transition-transform duration-300 group-hover:-translate-y-1">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-blue-200 tabular-nums">
                    {fullTime.count}
                  </span>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-sky-300">
                    {MINI_BADGE_MAP['full-time']}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-white">{fullTime.label}</h3>
                  <p className="text-xs text-blue-100/80 mt-0.5">{fullTime.subtitle}</p>
                </div>
              </motion.button>
            );
          })()}

          {/* Bottom Row: 4 tactile crisp light tiles */}
          {bottomRow.map((catId) => {
            const cat = byId(catId);
            const Icon = ICON_MAP[catId];
            const active = selectedFilter === catId;
            return (
              <motion.button
                key={catId}
                type="button"
                whileHover={{ y: -4 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onCategoryClick(catId)}
                className={`group relative rounded-2xl border p-5 text-left flex flex-col justify-between min-h-[154px] lg:min-h-0 cursor-pointer overflow-hidden transition-all ${
                  active
                    ? 'bg-blue-50 border-blue-800 shadow-sm'
                    : 'bg-white border-slate-200 hover:border-blue-400/70 hover:shadow-[0_14px_28px_-14px_rgba(15,23,42,0.16)]'
                }`}
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  aria-hidden="true"
                />
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105 ${
                      active
                        ? 'bg-blue-900 text-white'
                        : 'bg-slate-100 text-blue-900 group-hover:bg-blue-900 group-hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                    {cat.count}
                  </span>
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-slate-900 flex items-center justify-between gap-2">
                    <span>{cat.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-slate-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                      aria-hidden="true"
                    />
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    {MINI_BADGE_MAP[catId] ?? cat.subtitle}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
