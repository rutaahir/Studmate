import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Phone, Mail, MessageSquare, CheckCircle2, ShieldAlert, Send } from 'lucide-react';
import type { DemoRole, Listing } from '../data/mockData';
import { PassportStampBadge } from './PassportStampBadge';
import { EarlyAccessLock } from './EarlyAccessLock';

interface ListingDetailModalProps {
  listing: Listing | null;
  viewerRole: DemoRole;
  remainingSeconds: number;
  onClose: () => void;
  onUpgradeClick: () => void;
  onVerifyProvider: (listingId: string) => void;
}

export function ListingDetailModal({
  listing,
  viewerRole,
  remainingSeconds,
  onClose,
  onUpgradeClick,
  onVerifyProvider,
}: ListingDetailModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setError('');
    setSubmitted(false);
    setMessage('');
  }, [listing?.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (listing) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [listing, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid student or personal email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <AnimatePresence>
      {listing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="listing-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200"
          >
            {/* Top image banner */}
            <div className="relative aspect-[16/9] w-full bg-slate-100 overflow-hidden">
              <img
                src={listing.imageUrl}
                alt={listing.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/75 to-transparent" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close listing details"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-900 hover:bg-white shadow-sm cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 text-white">
                <div>
                  <div className="flex items-center gap-2 text-xs text-white/85">
                    <span className="font-mono">{listing.ticketCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{listing.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{listing.city}</span>
                  </div>
                  <h2
                    id="listing-modal-title"
                    className="mt-1 text-xl sm:text-2xl font-semibold tracking-tight leading-tight"
                  >
                    {listing.title}
                  </h2>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-2xl font-semibold tabular-nums">
                    {listing.priceDisplay}
                  </div>
                  <div className="text-xs text-white/80">{listing.priceCadence}</div>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Summary + highlights */}
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-600 mb-3">
                  <MapPin className="w-3.5 h-3.5 text-blue-800 shrink-0" aria-hidden="true" />
                  <span>{listing.campusProximity}</span>
                  <span aria-hidden="true">·</span>
                  <span>{listing.availability}</span>
                </div>
                <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700">
                  {listing.summary}
                </p>
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-700">
                  {listing.highlights.map((item) => (
                    <li key={item} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Inspection note */}
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900">
                    {listing.provider.name} · {listing.provider.role}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {listing.inspectionNote}
                  </p>
                </div>
                <PassportStampBadge
                  verified={listing.provider.verified}
                  size="md"
                  interactive
                  onVerify={
                    viewerRole === 'admin' ? () => onVerifyProvider(listing.id) : undefined
                  }
                />
              </div>

              {/* Provider contact section with EarlyAccessLock */}
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Direct Provider Contact
                    </h3>
                    <span className="text-xs text-slate-500">
                      Response rate: {listing.provider.responseRate}
                    </span>
                  </div>

                  {(() => {
                    const locked =
                      listing.isEarlyAccess && remainingSeconds > 0 && viewerRole === 'free';
                    return (
                      <>
                        <div
                          className={`grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs ${
                            locked ? 'select-none opacity-30 blur-[2px]' : ''
                          }`}
                          aria-hidden={locked}
                        >
                          <div className="rounded-lg bg-slate-50 p-3">
                            <div className="flex items-center gap-1.5 text-slate-500">
                              <Phone className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                              <span>Phone</span>
                            </div>
                            <div className="mt-1 font-mono font-medium text-slate-900 tabular-nums">
                              {listing.provider.phone}
                            </div>
                          </div>
                          <div className="rounded-lg bg-slate-50 p-3">
                            <div className="flex items-center gap-1.5 text-slate-500">
                              <MessageSquare className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                              <span>WhatsApp</span>
                            </div>
                            <div className="mt-1 font-mono font-medium text-slate-900 tabular-nums">
                              {listing.provider.whatsapp}
                            </div>
                          </div>
                          <div className="rounded-lg bg-slate-50 p-3">
                            <div className="flex items-center gap-1.5 text-slate-500">
                              <Mail className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                              <span>Email</span>
                            </div>
                            <div className="mt-1 font-medium text-slate-900 truncate">
                              {listing.provider.email}
                            </div>
                          </div>
                        </div>

                        {locked && (
                          <EarlyAccessLock
                            remainingSeconds={remainingSeconds}
                            onUpgradeClick={onUpgradeClick}
                          />
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Inquiry Form */}
              {!(listing.isEarlyAccess && remainingSeconds > 0 && viewerRole === 'free') && (
                <div className="border-t border-slate-200 pt-5">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">
                    Send a Verified Inquiry
                  </h3>
                  {submitted ? (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3 text-sm text-emerald-900">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>
                        Inquiry recorded for <strong>{listing.provider.name}</strong>. In production,
                        this dispatches via your Django API and opens a mediated thread.
                      </span>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="inq-name" className="block text-xs font-medium text-slate-700 mb-1">
                            Full name
                          </label>
                          <input
                            id="inq-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Aarav Mehta"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                          />
                        </div>
                        <div>
                          <label htmlFor="inq-email" className="block text-xs font-medium text-slate-700 mb-1">
                            Email address
                          </label>
                          <input
                            id="inq-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="aarav@university.ac.uk"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="inq-msg" className="block text-xs font-medium text-slate-700 mb-1">
                          Arrival date or question
                        </label>
                        <textarea
                          id="inq-msg"
                          rows={2}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Arriving Jan 12 via MAN — would love to book a live video tour."
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                        />
                      </div>
                      {error && (
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{error}</span>
                        </p>
                      )}
                      <div className="flex justify-end pt-1">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors cursor-pointer"
                        >
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>Send Inquiry</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
