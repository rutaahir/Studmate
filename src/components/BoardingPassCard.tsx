import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Building2,
  Clock3,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import type { DemoRole, Listing } from '../data/mockData';
import { EarlyAccessLock } from './EarlyAccessLock';
import { PassportStampBadge } from './PassportStampBadge';
import { TiltCard } from './TiltCard';

interface BoardingPassCardProps {
  listing: Listing;
  viewerRole: DemoRole;
  remainingSeconds: number;
  onSelect: (listing: Listing) => void;
  onUpgradeClick: () => void;
  onVerifyProvider?: (listingId: string) => void;
  forceMode?: 'free' | 'premium';
  notchSurface?: 'white' | 'slate' | 'dark';
  variant?: 'light' | 'dark';
  showBarcode?: boolean;
  staggerIndex?: number;
}

export function BoardingPassCard({
  listing,
  viewerRole,
  remainingSeconds,
  onSelect,
  onUpgradeClick,
  onVerifyProvider,
  forceMode,
  notchSurface = 'white',
  variant = 'light',
  showBarcode = true,
  staggerIndex = 0,
}: BoardingPassCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const isDark = variant === 'dark';
  const effectiveRole: DemoRole = forceMode ?? viewerRole;
  const isLocked =
    listing.isEarlyAccess && remainingSeconds > 0 && effectiveRole === 'free';
  const showAdminActions = !forceMode && viewerRole === 'admin';
  const isEarlyUnlocked =
    listing.isEarlyAccess && (effectiveRole === 'premium' || effectiveRole === 'admin');

  const cardInner = (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.38,
        delay: Math.min(staggerIndex * 0.055, 0.35),
        ease: [0.16, 1, 0.3, 1],
      }}
      onClick={() => onSelect(listing)}
      className={`group flex h-full flex-col rounded-xl overflow-hidden cursor-pointer transition-shadow duration-300 ${
        isDark
          ? isLocked
            ? 'bg-[#101a33]'
            : 'bg-[#101a33] border border-emerald-400/35 shadow-[0_0_40px_-16px_rgba(16,185,129,0.45)]'
          : isLocked
          ? 'bg-white'
          : isEarlyUnlocked
          ? 'bg-white border border-blue-200 hover:shadow-[0_18px_36px_-14px_rgba(30,58,138,0.24)]'
          : 'bg-white border border-slate-200 hover:shadow-[0_18px_36px_-14px_rgba(15,23,42,0.18)]'
      } ${
        notchSurface === 'slate'
          ? 'ticket-notch-surface-slate'
          : notchSurface === 'dark'
          ? 'ticket-notch-surface-dark'
          : ''
      }`}
    >
      {/* Photo Header */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
        {!imgFailed ? (
          <img
            src={listing.imageUrl}
            alt={listing.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-blue-950 to-slate-900 p-6 text-center">
            <Building2 className="w-8 h-8 text-blue-300/70 mb-2" aria-hidden="true" />
            <span className="text-sm font-semibold text-white">{listing.title}</span>
          </div>
        )}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs text-white">
          <span className="font-mono tracking-tight tabular-nums font-medium">
            {listing.ticketCode}
          </span>
          <span className="truncate font-medium">{listing.city}</span>
        </div>
      </div>

      {/* Main Ticket Body */}
      <div className="flex flex-1 flex-col p-5 pb-4">
        <div
          className={`flex items-center justify-between gap-2 text-xs ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className={`font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              {listing.categoryLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{listing.postedAgo}</span>
          </div>
          {isEarlyUnlocked ? (
            <span
              className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                isDark ? 'text-emerald-400' : 'text-amber-700'
              }`}
            >
              {isDark ? 'Unlocked' : 'Early Access'}
            </span>
          ) : listing.isEarlyAccess && remainingSeconds > 0 ? (
            <span
              className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                isDark ? 'text-amber-300' : 'text-amber-700'
              }`}
            >
              Priority Window
            </span>
          ) : (
            <span
              className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                isDark ? 'text-emerald-400' : 'text-emerald-700'
              }`}
            >
              Public
            </span>
          )}
        </div>

        <h3
          className={`mt-2 text-[17px] font-semibold leading-snug transition-colors ${
            isDark
              ? 'text-white group-hover:text-sky-300'
              : 'text-slate-900 group-hover:text-blue-900'
          }`}
        >
          {listing.title}
        </h3>

        <div
          className={`mt-1.5 flex items-center gap-1.5 text-xs ${
            isDark ? 'text-slate-400' : 'text-slate-600'
          }`}
        >
          <MapPin
            className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}
            aria-hidden="true"
          />
          <span className="truncate">{listing.campusProximity}</span>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span
              className={`font-mono text-xl font-semibold tabular-nums ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {listing.priceDisplay}
            </span>
            <span className={`text-xs truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {listing.priceCadence}
            </span>
          </div>
          <span className={`text-xs shrink-0 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {listing.availability}
          </span>
        </div>
      </div>

      {/* Perforated Ticket Divider */}
      <div className={isDark ? 'ticket-divider-dark mx-0' : 'ticket-divider mx-0'}>
        <span className="ticket-notch-left" aria-hidden="true" />
        <span className="ticket-notch-right" aria-hidden="true" />
      </div>

      {/* Stub Section */}
      <div
        className={`relative min-h-[120px] px-5 py-4 flex flex-col justify-between ${
          isDark ? 'bg-[#0d162c]' : 'bg-slate-50/75'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p
              className={`text-sm font-semibold truncate ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {listing.provider.name}
            </p>
            <p
              className={`text-xs truncate flex items-center gap-1.5 mt-0.5 ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {listing.provider.verified ? (
                <>
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isDark ? 'text-emerald-400' : 'text-emerald-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span>Verified {listing.provider.verifiedDate ?? ''}</span>
                </>
              ) : (
                <>
                  <Clock3 className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                  <span>Awaiting Admin Stamp</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="truncate">{listing.provider.responseRate}</span>
            </p>
          </div>

          <div className="shrink-0">
            {showAdminActions ? (
              <PassportStampBadge
                verified={listing.provider.verified}
                size="sm"
                interactive
                onVerify={onVerifyProvider ? () => onVerifyProvider(listing.id) : undefined}
              />
            ) : listing.provider.verified ? (
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${
                  isDark ? 'text-emerald-400' : 'text-emerald-700'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Verified</span>
              </span>
            ) : (
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                In Review
              </span>
            )}
          </div>
        </div>

        {/* Contact details underneath overlay */}
        <div
          className={`mt-3 flex flex-wrap items-center justify-between gap-2 text-xs ${
            isLocked
              ? 'select-none opacity-35 blur-[2px]'
              : isDark
              ? 'text-slate-200'
              : 'text-slate-700'
          }`}
          aria-hidden={isLocked}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
            <span className="inline-flex items-center gap-1 font-mono tabular-nums truncate">
              <Phone
                className={`w-3 h-3 shrink-0 ${isDark ? 'text-sky-400' : 'text-blue-700'}`}
                aria-hidden="true"
              />
              {listing.provider.phone}
            </span>
            <span className="inline-flex items-center gap-1 truncate max-w-[180px]">
              <Mail
                className={`w-3 h-3 shrink-0 ${isDark ? 'text-sky-400' : 'text-blue-700'}`}
                aria-hidden="true"
              />
              {listing.provider.email}
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1 font-semibold group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0 ${
              isDark ? 'text-sky-300' : 'text-blue-900'
            }`}
          >
            <span>Details</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>

        {/* Subtle boarding-pass barcode strip */}
        {showBarcode && (
          <div
            className={`mt-3 flex items-center justify-between gap-3 pt-2 border-t ${
              isDark ? 'border-white/5 text-slate-500/70' : 'border-slate-200/70 text-slate-400/70'
            }`}
            aria-hidden="true"
          >
            <div className="barcode-strip h-3.5 flex-1 opacity-60" />
            <span className="font-mono text-[10px] tracking-widest uppercase">
              {listing.ticketCode}
            </span>
          </div>
        )}

        <AnimatePresence>
          {isLocked && (
            <EarlyAccessLock
              remainingSeconds={remainingSeconds}
              onUpgradeClick={onUpgradeClick}
              compact
              variant={variant}
            />
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );

  return (
    <TiltCard maxTilt={4.5} liftY={-5} className="h-full">
      {isLocked ? (
        <div
          className={`h-full rounded-[13px] p-[1.5px] amber-shimmer-ring ${
            isDark
              ? 'shadow-[0_14px_40px_-14px_rgba(245,158,11,0.38)]'
              : 'shadow-[0_12px_28px_-14px_rgba(245,158,11,0.34)]'
          }`}
        >
          {cardInner}
        </div>
      ) : (
        cardInner
      )}
    </TiltCard>
  );
}
