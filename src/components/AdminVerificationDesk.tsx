import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  FileText,
  GraduationCap,
  Building2,
  XCircle,
  CheckCircle2,
  Lock,
  Plus,
  X,
} from 'lucide-react';
import type { KycStatus, KycSubmission } from '../data/mockData';
import { PassportStampBadge } from './PassportStampBadge';

interface AdminVerificationDeskProps {
  submissions: KycSubmission[];
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
  onOpenNewOnboarding: () => void;
  embeddedInConsole?: boolean;
}

const QUICK_REASONS = [
  'Document glare or unreadable expiry date',
  'Name mismatch between ID and offer letter',
  'Expired certificate — please re-upload current copy',
];

export function AdminVerificationDesk({
  submissions,
  onApprove,
  onReject,
  onOpenNewOnboarding,
  embeddedInConsole = false,
}: AdminVerificationDeskProps) {
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'provider'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | KycStatus>('all');
  const [rejectTarget, setRejectTarget] = useState<KycSubmission | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [previewDoc, setPreviewDoc] = useState<{
    label: string;
    fileName: string;
    url: string;
  } | null>(null);

  const counts = useMemo(
    () => ({
      pending: submissions.filter((s) => s.status === 'pending').length,
      approved: submissions.filter((s) => s.status === 'approved').length,
      rejected: submissions.filter((s) => s.status === 'rejected').length,
      students: submissions.filter((s) => s.role === 'student').length,
      providers: submissions.filter((s) => s.role === 'provider').length,
    }),
    [submissions]
  );

  const visible = useMemo(() => {
    return submissions.filter((s) => {
      if (roleFilter !== 'all' && s.role !== roleFilter) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      return true;
    });
  }, [submissions, roleFilter, statusFilter]);

  const confirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    if (!rejectReason.trim()) {
      setRejectError('Please provide a reason for the applicant.');
      return;
    }
    onReject(rejectTarget.id, rejectReason.trim());
    setRejectTarget(null);
    setRejectReason('');
    setRejectError('');
  };

  return (
    <section
      id="verification-desk"
      className={
        embeddedInConsole
          ? 'text-white'
          : 'hero-midnight-grid border-b border-white/10 py-14 sm:py-16 text-white'
      }
    >
      <div className={embeddedInConsole ? 'w-full' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'}>
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Admin Verification Desk</span>
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              KYC Review Queue & Passport Stamp Approval
            </h2>
            <p className="mt-1.5 text-sm text-slate-300 max-w-2xl">
              Review pending student and provider documents side by side. Approving fires the
              emerald Verified stamp animation and updates status live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-4 rounded-xl bg-white/[0.06] border border-white/12 px-4 py-2.5 text-xs">
              <span>
                <strong className="font-mono text-amber-300 tabular-nums">{counts.pending}</strong>{' '}
                Pending
              </span>
              <span className="text-white/20">|</span>
              <span>
                <strong className="font-mono text-emerald-300 tabular-nums">
                  {counts.approved}
                </strong>{' '}
                Approved
              </span>
              <span className="text-white/20">|</span>
              <span>
                <strong className="font-mono text-rose-300 tabular-nums">{counts.rejected}</strong>{' '}
                Rejected
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenNewOnboarding}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white text-slate-950 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Test New KYC Submission</span>
            </button>
          </div>
        </div>

        {/* Role Sub-Tabs (All | Students | Providers) + Status Filters */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-xl bg-white/[0.06] border border-white/12 p-1 self-start">
            {(
              [
                { id: 'all', label: `All (${submissions.length})` },
                { id: 'student', label: `Students (${counts.students})` },
                { id: 'provider', label: `Providers (${counts.providers})` },
              ] as const
            ).map((rt) => (
              <button
                key={rt.id}
                type="button"
                onClick={() => setRoleFilter(rt.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  roleFilter === rt.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {rt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-white/[0.06] text-slate-300 border border-white/12 hover:bg-white/[0.12] hover:text-white'
                  }`}
                >
                  {tab === 'all' ? 'All Statuses' : tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cards */}
        <div className="mt-6 space-y-4">
          {visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.03] px-6 py-12 text-center text-sm text-slate-300">
              No {statusFilter} submissions in the queue right now.
            </div>
          ) : (
            visible.map((sub) => (
              <motion.article
                key={sub.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl border bg-[#101a35]/90 p-5 sm:p-6 backdrop-blur-md transition-colors ${
                  sub.status === 'approved'
                    ? 'border-emerald-400/40'
                    : sub.status === 'rejected'
                    ? 'border-rose-400/35'
                    : sub.isNew
                    ? 'border-amber-400/55 shadow-[0_0_28px_-12px_rgba(245,158,11,0.45)]'
                    : 'border-white/12'
                }`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left: Profile Details */}
                  <div className="lg:col-span-7 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${
                            sub.role === 'student'
                              ? 'bg-blue-500/20 text-sky-300 border border-sky-400/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                          }`}
                        >
                          {sub.role === 'student' ? (
                            <GraduationCap className="h-5 w-5" aria-hidden="true" />
                          ) : (
                            <Building2 className="h-5 w-5" aria-hidden="true" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-white truncate">
                              {sub.displayName}
                            </h3>
                            {sub.isNew && (
                              <span className="rounded bg-amber-400/20 border border-amber-300/40 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-200">
                                NEW
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 font-mono">
                            {sub.referenceCode} · {sub.fromCode} → {sub.toCode} · {sub.submittedAt}
                          </p>
                        </div>
                      </div>

                      {/* Live Status Indicator / Passport Stamp */}
                      <div className="shrink-0">
                        {sub.status === 'approved' ? (
                          <PassportStampBadge verified size="sm" interactive />
                        ) : sub.status === 'rejected' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/15 border border-rose-400/40 px-2.5 py-1 text-xs font-semibold text-rose-200">
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Rejected</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400/15 border border-amber-300/40 px-2.5 py-1 text-xs font-semibold text-amber-200">
                            <span>Pending Review</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Key details grid */}
                    <div className="space-y-3 rounded-xl bg-white/[0.04] border border-white/8 p-3.5 text-xs">
                      {sub.role === 'student' && sub.studentDetails ? (
                        <>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5">
                            <div>
                              <p className="text-slate-400">University</p>
                              <p className="text-white font-medium truncate">
                                {sub.studentDetails.university}
                              </p>
                            </div>
                            <div>
                              <p className="text-slate-400">Course & Intake</p>
                              <p className="text-white font-medium truncate">
                                {sub.studentDetails.courseAndIntake}
                              </p>
                            </div>
                            <div>
                              <p className="text-slate-400">Destination</p>
                              <p className="text-white font-medium truncate">
                                {sub.city} ({sub.studentDetails.destinationCountry})
                              </p>
                            </div>
                            <div>
                              <p className="text-slate-400">Nationality</p>
                              <p className="text-white font-medium">
                                {sub.studentDetails.nationality}
                              </p>
                            </div>
                            <div className="sm:col-span-2">
                              <p className="text-slate-400">WhatsApp</p>
                              <p className="text-white font-mono truncate">{sub.whatsapp}</p>
                            </div>
                          </div>

                          {/* Selected Services Badges */}
                          <div className="border-t border-white/8 pt-2.5">
                            <p className="text-slate-400 mb-1.5">Selected services</p>
                            {sub.studentDetails.selectedServices.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {sub.studentDetails.selectedServices.map((srv) => (
                                  <span
                                    key={srv}
                                    className="rounded-full bg-blue-500/15 border border-sky-400/30 px-2.5 py-0.5 text-[11px] font-medium text-sky-200"
                                  >
                                    {srv}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-slate-500 italic">
                                Core profile only — no services selected yet
                              </p>
                            )}
                          </div>

                          {/* Conditional Preferences (only show sections actually filled out) */}
                          {(sub.studentDetails.housing ||
                            sub.studentDetails.food ||
                            sub.studentDetails.partTime ||
                            sub.studentDetails.fullTime ||
                            sub.studentDetails.pickup ||
                            sub.studentDetails.college) && (
                            <div className="border-t border-white/8 pt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {sub.studentDetails.housing && (
                                <div className="rounded-lg bg-white/[0.03] border border-white/8 px-2.5 py-2">
                                  <p className="text-sky-300 font-semibold">PG & Housing</p>
                                  <p className="text-slate-200 mt-0.5">
                                    {[
                                      sub.studentDetails.housing.roomType,
                                      sub.studentDetails.housing.monthlyBudget,
                                      sub.studentDetails.housing.moveInDate
                                        ? `Move-in ${sub.studentDetails.housing.moveInDate}`
                                        : '',
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </p>
                                </div>
                              )}
                              {sub.studentDetails.food && (
                                <div className="rounded-lg bg-white/[0.03] border border-white/8 px-2.5 py-2">
                                  <p className="text-emerald-300 font-semibold">Food & Tiffin</p>
                                  <p className="text-slate-200 mt-0.5">
                                    {[
                                      sub.studentDetails.food.preference,
                                      sub.studentDetails.food.mealPlan
                                        ? `${sub.studentDetails.food.mealPlan} meals`
                                        : '',
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </p>
                                </div>
                              )}
                              {sub.studentDetails.partTime && (
                                <div className="rounded-lg bg-white/[0.03] border border-white/8 px-2.5 py-2">
                                  <p className="text-amber-300 font-semibold">Part-Time Jobs</p>
                                  <p className="text-slate-200 mt-0.5">
                                    {[
                                      sub.studentDetails.partTime.availability,
                                      sub.studentDetails.partTime.preferredRole,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </p>
                                </div>
                              )}
                              {sub.studentDetails.fullTime && (
                                <div className="rounded-lg bg-white/[0.03] border border-white/8 px-2.5 py-2">
                                  <p className="text-indigo-300 font-semibold">Full-Time Jobs</p>
                                  <p className="text-slate-200 mt-0.5">
                                    {[
                                      sub.studentDetails.fullTime.targetRole,
                                      sub.studentDetails.fullTime.pswWindow,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </p>
                                </div>
                              )}
                              {sub.studentDetails.pickup && (
                                <div className="rounded-lg bg-white/[0.03] border border-white/8 px-2.5 py-2">
                                  <p className="text-sky-200 font-semibold">Airport Pickup</p>
                                  <p className="text-slate-200 mt-0.5">
                                    {[
                                      sub.studentDetails.pickup.arrivalAirport,
                                      sub.studentDetails.pickup.arrivalDate,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </p>
                                </div>
                              )}
                              {sub.studentDetails.college && (
                                <div className="rounded-lg bg-white/[0.03] border border-white/8 px-2.5 py-2">
                                  <p className="text-slate-200 font-semibold">College Finder</p>
                                  <p className="text-slate-300 mt-0.5">
                                    {[
                                      sub.studentDetails.college.currentQualification,
                                      sub.studentDetails.college.budgetOrIntake,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      ) : sub.providerDetails ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5">
                          <div>
                            <p className="text-slate-400">Category</p>
                            <p className="text-white font-medium truncate">
                              {sub.providerDetails.category}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-400">City</p>
                            <p className="text-white font-medium truncate">{sub.city}</p>
                          </div>
                          <div>
                            <p className="text-slate-400">Reg. Number</p>
                            <p className="text-white font-mono truncate">
                              {sub.providerDetails.registrationNumber}
                            </p>
                          </div>
                          <div className="col-span-2">
                            <p className="text-slate-400">Official Email</p>
                            <p className="text-white font-medium truncate">
                              {sub.providerDetails.officialEmail}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-400">Phone</p>
                            <p className="text-white font-mono truncate">{sub.whatsapp}</p>
                          </div>
                        </div>
                      ) : null}
                    </div>

                    {sub.status === 'rejected' && sub.rejectionReason && (
                      <div className="rounded-lg bg-rose-500/12 border border-rose-400/30 px-3.5 py-2 text-xs text-rose-200">
                        <strong>Rejection note:</strong> {sub.rejectionReason}
                      </div>
                    )}
                  </div>

                  {/* Right: Uploaded Document Previews + Approve/Reject */}
                  <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 mb-2">
                        <Lock className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                        <span>Uploaded Encrypted Proofs ({sub.documents.length})</span>
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                        {sub.documents.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between gap-3 rounded-lg bg-[#0b1120]/80 border border-white/10 p-2.5"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {doc.previewUrl ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewDoc({
                                      label: doc.label,
                                      fileName: doc.fileName,
                                      url: doc.previewUrl!,
                                    })
                                  }
                                  className="h-9 w-11 rounded overflow-hidden border border-white/15 shrink-0 cursor-pointer hover:opacity-85"
                                >
                                  <img
                                    src={doc.previewUrl}
                                    alt={doc.label}
                                    className="h-full w-full object-cover"
                                  />
                                </button>
                              ) : (
                                <span className="flex h-9 w-11 items-center justify-center rounded bg-white/8 text-sky-300 shrink-0">
                                  <FileText className="h-4 w-4" aria-hidden="true" />
                                </span>
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-white truncate">
                                  {doc.label}
                                </p>
                                <p className="text-[11px] font-mono text-slate-400 truncate">
                                  {doc.fileName} · {doc.fileSize}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Approve / Reject Controls */}
                    {sub.status === 'pending' && (
                      <div className="flex items-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => onApprove(sub.id)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Approve & Stamp</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectTarget(sub);
                            setRejectReason('');
                            setRejectError('');
                          }}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/12 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 transition-colors cursor-pointer"
                        >
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.article>
            ))
          )}
        </div>
      </div>

      {/* Reject Reason Modal */}
      <AnimatePresence>
        {rejectTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRejectTarget(null)}
              className="fixed inset-0 bg-[#040812]/80 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={confirmReject}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-2xl border border-slate-200 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Reject KYC Submission</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {rejectTarget.displayName} · {rejectTarget.referenceCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">Quick reasons</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_REASONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRejectReason(r);
                        setRejectError('');
                      }}
                      className="rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 cursor-pointer text-left"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason shown to applicant *
                </label>
                <textarea
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => {
                    setRejectReason(e.target.value);
                    setRejectError('');
                  }}
                  placeholder="Describe what needs to be re-uploaded…"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
                {rejectError && (
                  <p className="mt-1 text-xs font-medium text-rose-700">{rejectError}</p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
                >
                  Confirm Rejection
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Inline Document Lightbox Preview */}
      <AnimatePresence>
        {previewDoc && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setPreviewDoc(null)}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#040812]/85 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl bg-[#101a35] border border-white/15 shadow-2xl"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                <div>
                  <p className="text-sm font-semibold text-white">{previewDoc.label}</p>
                  <p className="text-xs font-mono text-slate-400">{previewDoc.fileName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="rounded-full p-1.5 text-slate-300 hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <img
                src={previewDoc.url}
                alt={previewDoc.label}
                className="max-h-[70vh] w-full object-contain bg-black/40"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
