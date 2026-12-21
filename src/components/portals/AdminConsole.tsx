import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ShieldCheck,
  ClipboardCheck,
  Users,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Clock,
  Search,
  Scale,
  GraduationCap,
  Building2,
} from 'lucide-react';
import { useStudMate } from '../../context/StudMateContext';
import { AdminVerificationDesk } from '../AdminVerificationDesk';
import type { DisputeReport, ManagedListing } from '../../data/mockData';

type AdminTab = 'overview' | 'kyc' | 'moderation' | 'users' | 'disputes';

const NAV_ITEMS: {
  id: AdminTab;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'kyc', label: 'KYC Verification Queue', shortLabel: 'KYC', icon: ShieldCheck },
  { id: 'moderation', label: 'Listing Moderation', shortLabel: 'Listings', icon: ClipboardCheck },
  { id: 'users', label: 'Users & Memberships', shortLabel: 'Users', icon: Users },
  { id: 'disputes', label: 'Disputes & Reports', shortLabel: 'Disputes', icon: AlertTriangle },
];

const MOD_BADGE: Record<ManagedListing['status'], { label: string; className: string }> = {
  pending_approval: {
    label: 'Pending Approval',
    className: 'bg-amber-400/15 text-amber-200 border-amber-300/35',
  },
  live: {
    label: 'Live',
    className: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
  },
  paused: {
    label: 'Paused',
    className: 'bg-slate-500/20 text-slate-300 border-slate-400/30',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-rose-500/15 text-rose-200 border-rose-400/35',
  },
};

const SEVERITY_BADGE: Record<DisputeReport['severity'], string> = {
  High: 'bg-rose-500/15 text-rose-200 border-rose-400/35',
  Medium: 'bg-amber-400/15 text-amber-200 border-amber-300/35',
  Low: 'bg-sky-500/15 text-sky-200 border-sky-400/35',
};

export function AdminConsole() {
  const {
    kycSubmissions,
    approveKyc,
    rejectKyc,
    managedListings,
    approveListingModeration,
    rejectListingModeration,
    platformUsers,
    toggleUserPro,
    disputes,
    updateDisputeStatus,
    openOnboarding,
  } = useStudMate();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [modFilter, setModFilter] = useState<'all' | ManagedListing['status']>('all');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'student' | 'provider'>('all');
  const [userQuery, setUserQuery] = useState('');
  const [disputeFilter, setDisputeFilter] = useState<'all' | DisputeReport['status']>('all');

  const stats = useMemo(() => {
    const totalStudents = platformUsers.filter((u) => u.role === 'student').length;
    const totalProviders = platformUsers.filter((u) => u.role === 'provider').length;
    const pendingKyc = kycSubmissions.filter((s) => s.status === 'pending').length;
    const pendingListings = managedListings.filter((l) => l.status === 'pending_approval').length;
    const activeListings = managedListings.filter((l) => l.status === 'live').length;
    const openDisputes = disputes.filter((d) => d.status !== 'resolved').length;
    return {
      totalStudents,
      totalProviders,
      pendingKyc,
      pendingListings,
      activeListings,
      openDisputes,
    };
  }, [platformUsers, kycSubmissions, managedListings, disputes]);

  const filteredListings = useMemo(() => {
    if (modFilter === 'all') return managedListings;
    return managedListings.filter((l) => l.status === modFilter);
  }, [managedListings, modFilter]);

  const filteredUsers = useMemo(() => {
    return platformUsers.filter((u) => {
      if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
      if (userQuery.trim()) {
        const q = userQuery.trim().toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.city.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [platformUsers, userRoleFilter, userQuery]);

  const filteredDisputes = useMemo(() => {
    if (disputeFilter === 'all') return disputes;
    return disputes.filter((d) => d.status === disputeFilter);
  }, [disputes, disputeFilter]);

  return (
    <div className="min-h-[calc(100vh-44px)] hero-midnight-grid text-white flex">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#070d1b]/95 border-r border-white/10 sticky top-11 h-[calc(100vh-44px)] justify-between">
        <div className="p-4 overflow-y-auto">
          <div className="flex items-center gap-2.5 px-2 pb-4 border-b border-white/10">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 shrink-0">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate leading-tight">Admin Console</p>
              <p className="text-[11px] font-medium text-emerald-300 truncate">
                Trust & Moderation Desk
              </p>
            </div>
          </div>

          <nav className="mt-4 space-y-1" aria-label="Admin Console navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const badgeCount =
                item.id === 'kyc'
                  ? stats.pendingKyc
                  : item.id === 'moderation'
                  ? stats.pendingListings
                  : item.id === 'disputes'
                  ? stats.openDisputes
                  : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {badgeCount > 0 && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                        active ? 'bg-slate-950 text-emerald-300' : 'bg-amber-400/20 text-amber-200'
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <p className="text-[11px] font-semibold text-slate-400">Live Sync Summary</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-white/[0.05] border border-white/10 px-2.5 py-2">
              <p className="text-slate-400 text-[10px]">Pending KYC</p>
              <p className="font-mono font-bold text-amber-300 tabular-nums mt-0.5">
                {stats.pendingKyc}
              </p>
            </div>
            <div className="rounded-lg bg-white/[0.05] border border-white/10 px-2.5 py-2">
              <p className="text-slate-400 text-[10px]">Moderation</p>
              <p className="font-mono font-bold text-sky-300 tabular-nums mt-0.5">
                {stats.pendingListings}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">
            Approvals & Pro toggles reflect immediately inside Student & Provider portals.
          </p>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col pb-24 lg:pb-10">
        <header className="sticky top-11 z-30 bg-[#0b1120]/92 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white truncate">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h1>
              <p className="text-xs text-slate-400 truncate">
                Corridor trust operations · KYC stamps, listing approvals, and memberships
              </p>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="rounded-2xl border border-white/10 bg-[#101a35]/85 p-4">
                    <p className="text-xs text-slate-400">Total Students</p>
                    <p className="mt-2 text-2xl sm:text-3xl font-bold text-white font-mono tabular-nums">
                      {stats.totalStudents}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#101a35]/85 p-4">
                    <p className="text-xs text-slate-400">Total Providers</p>
                    <p className="mt-2 text-2xl sm:text-3xl font-bold text-white font-mono tabular-nums">
                      {stats.totalProviders}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-amber-400/35 bg-amber-400/[0.08] p-4">
                    <p className="text-xs text-amber-200">Pending KYC</p>
                    <p className="mt-2 text-2xl sm:text-3xl font-bold text-amber-300 font-mono tabular-nums">
                      {stats.pendingKyc}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.08] p-4">
                    <p className="text-xs text-emerald-200">Active Listings</p>
                    <p className="mt-2 text-2xl sm:text-3xl font-bold text-emerald-300 font-mono tabular-nums">
                      {stats.activeListings}
                    </p>
                  </div>
                  <div className="col-span-2 lg:col-span-1 rounded-2xl border border-rose-400/30 bg-rose-500/[0.08] p-4">
                    <p className="text-xs text-rose-200">Open Disputes</p>
                    <p className="mt-2 text-2xl sm:text-3xl font-bold text-rose-300 font-mono tabular-nums">
                      {stats.openDisputes}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <section className="rounded-2xl border border-white/10 bg-[#101a35]/85 p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-sm font-bold text-white">KYC Queue Snapshot</h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('kyc')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer whitespace-nowrap"
                      >
                        <span>Open queue</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {kycSubmissions.slice(0, 3).map((sub) => (
                        <div
                          key={sub.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/8 text-sky-300 shrink-0">
                              {sub.role === 'student' ? (
                                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <Building2 className="h-4 w-4" aria-hidden="true" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-white truncate">
                                {sub.displayName}
                              </p>
                              <p className="text-[11px] font-mono text-slate-400">
                                {sub.referenceCode} · {sub.city}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold capitalize whitespace-nowrap shrink-0 ${
                              sub.status === 'approved'
                                ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35'
                                : sub.status === 'rejected'
                                ? 'bg-rose-500/15 text-rose-200 border-rose-400/35'
                                : 'bg-amber-400/15 text-amber-200 border-amber-300/35'
                            }`}
                          >
                            {sub.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-2xl border border-white/10 bg-[#101a35]/85 p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-sm font-bold text-white">Listings Awaiting Clock Start</h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('moderation')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer whitespace-nowrap"
                      >
                        <span>Review listings</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {managedListings
                        .filter((l) => l.status === 'pending_approval')
                        .slice(0, 3)
                        .map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-amber-300/25 bg-amber-400/[0.06] px-3.5 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-white truncate">
                                {item.title}
                              </p>
                              <p className="text-[11px] font-mono text-slate-300">
                                {item.ticketCode} · {item.providerName}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => approveListingModeration(item.id)}
                              className="rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer whitespace-nowrap shrink-0"
                            >
                              Approve 24h
                            </button>
                          </div>
                        ))}
                      {stats.pendingListings === 0 && (
                        <div className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-center text-xs text-slate-400">
                          All submitted listings have been reviewed.
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              </motion.div>
            )}

            {activeTab === 'kyc' && (
              <motion.div
                key="kyc"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <AdminVerificationDesk
                  embeddedInConsole
                  submissions={kycSubmissions}
                  onApprove={approveKyc}
                  onReject={rejectKyc}
                  onOpenNewOnboarding={() => openOnboarding('student')}
                />
              </motion.div>
            )}

            {activeTab === 'moderation' && (
              <motion.div
                key="moderation"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'all', label: `All (${managedListings.length})` },
                      { id: 'pending_approval', label: `Pending (${stats.pendingListings})` },
                      { id: 'live', label: `Live (${stats.activeListings})` },
                      { id: 'paused', label: 'Paused' },
                      { id: 'rejected', label: 'Rejected' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setModFilter(f.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        modFilter === f.id
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-white/[0.06] border border-white/12 text-slate-300 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {filteredListings.map((item) => {
                    const badge = MOD_BADGE[item.status];
                    return (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-white/12 bg-[#101a35]/90 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="h-16 w-22 rounded-xl object-cover shrink-0 border border-white/15"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] text-sky-300">
                                {item.ticketCode}
                              </span>
                              <span
                                className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                              {item.status === 'live' && item.earlyAccessHoursLeft > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-amber-400/15 border border-amber-300/35 px-2 py-0.5 font-mono text-[10px] text-amber-200 whitespace-nowrap">
                                  <Clock className="h-3 w-3" aria-hidden="true" />
                                  {item.earlyAccessHoursLeft}h clock live
                                </span>
                              )}
                            </div>
                            <h3 className="text-sm sm:text-base font-bold text-white truncate">
                              {item.title}
                            </h3>
                            <p className="text-xs text-slate-300">
                              {item.providerName} · {item.categoryLabel} · {item.city} ·{' '}
                              <span className="font-mono text-white">{item.priceDisplay}</span>{' '}
                              {item.priceCadence}
                            </p>
                          </div>
                        </div>

                        {item.status === 'pending_approval' ? (
                          <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
                            <button
                              type="button"
                              onClick={() => approveListingModeration(item.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer whitespace-nowrap"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Approve (Starts 24h Clock)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => rejectListingModeration(item.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/12 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 cursor-pointer whitespace-nowrap"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Reject</span>
                            </button>
                          </div>
                        ) : (
                          <div className="text-xs font-mono text-slate-400 shrink-0 tabular-nums">
                            {item.inquiriesCount} inquiries · {item.submittedAgo}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {activeTab === 'users' && (
              <motion.div
                key="users"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-xl bg-white/[0.06] border border-white/12 p-1 self-start">
                    {(['all', 'student', 'provider'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setUserRoleFilter(r)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer whitespace-nowrap ${
                          userRoleFilter === r
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {r === 'all' ? 'All Users' : `${r}s`}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search
                      className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={userQuery}
                      onChange={(e) => setUserQuery(e.target.value)}
                      placeholder="Search name, email, city…"
                      className="w-full rounded-xl bg-white/[0.06] border border-white/12 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-white/12 bg-[#101a35]/90">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400">
                        <th className="py-3 px-4 font-semibold">User</th>
                        <th className="py-3 px-4 font-semibold">Role</th>
                        <th className="py-3 px-4 font-semibold">City</th>
                        <th className="py-3 px-4 font-semibold">KYC Status</th>
                        <th className="py-3 px-4 font-semibold">Joined</th>
                        <th className="py-3 px-4 font-semibold text-right">Membership</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-white/[0.03] transition-colors">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-white whitespace-nowrap">{user.name}</p>
                            <p className="text-[11px] font-mono text-slate-400">{user.email}</p>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold capitalize ${
                                user.role === 'student'
                                  ? 'bg-blue-500/20 text-sky-200 border border-sky-400/30'
                                  : 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/30'
                              }`}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-300 whitespace-nowrap">{user.city}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold capitalize whitespace-nowrap ${
                                user.kycStatus === 'approved'
                                  ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35'
                                  : user.kycStatus === 'rejected'
                                  ? 'bg-rose-500/15 text-rose-200 border-rose-400/35'
                                  : 'bg-amber-400/15 text-amber-200 border-amber-300/35'
                              }`}
                            >
                              {user.kycStatus}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-400 font-mono whitespace-nowrap">
                            {user.joinedDate}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => toggleUserPro(user.id)}
                              className={`inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                                user.isPro
                                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                                  : 'bg-white/[0.08] border border-white/15 text-slate-200 hover:bg-white/[0.15]'
                              }`}
                            >
                              <span>{user.isPro ? 'Pro Active' : 'Free'}</span>
                              <span className="text-[10px] opacity-80">Toggle</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === 'disputes' && (
              <motion.div
                key="disputes"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {(['all', 'open', 'investigating', 'resolved'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setDisputeFilter(status)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer whitespace-nowrap ${
                        disputeFilter === status
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-white/[0.06] border border-white/12 text-slate-300 hover:text-white'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {filteredDisputes.map((dsp) => (
                    <article
                      key={dsp.id}
                      className="rounded-2xl border border-white/12 bg-[#101a35]/90 p-5 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs text-slate-400">
                              {dsp.referenceCode}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${SEVERITY_BADGE[dsp.severity]}`}
                            >
                              {dsp.severity} Severity
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold capitalize ${
                                dsp.status === 'resolved'
                                  ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35'
                                  : dsp.status === 'investigating'
                                  ? 'bg-blue-500/15 text-sky-200 border-sky-400/35'
                                  : 'bg-rose-500/15 text-rose-200 border-rose-400/35'
                              }`}
                            >
                              {dsp.status}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-white">{dsp.listingTitle}</h3>
                          <p className="text-xs text-slate-400">
                            Reported by <strong className="text-slate-200">{dsp.reportedBy}</strong>{' '}
                            against <strong className="text-slate-200">{dsp.againstProvider}</strong>{' '}
                            · {dsp.createdAgo}
                          </p>
                        </div>

                        {dsp.status !== 'resolved' && (
                          <div className="flex items-center gap-2 shrink-0">
                            {dsp.status === 'open' && (
                              <button
                                type="button"
                                onClick={() => updateDisputeStatus(dsp.id, 'investigating')}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 cursor-pointer whitespace-nowrap"
                              >
                                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Investigate</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => updateDisputeStatus(dsp.id, 'resolved')}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer whitespace-nowrap"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Resolve</span>
                            </button>
                          </div>
                        )}
                      </div>

                      <p className="rounded-xl bg-white/[0.04] border border-white/8 p-3 text-sm text-slate-200">
                        {dsp.reason}
                      </p>
                    </article>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <nav
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#070d1b] border-t border-white/10 grid grid-cols-5 px-1 py-1.5"
        aria-label="Admin mobile navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10px] font-semibold cursor-pointer ${
                active ? 'text-emerald-300 bg-white/[0.08]' : 'text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
