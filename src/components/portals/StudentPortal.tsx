import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Compass,
  Bookmark,
  CheckSquare,
  Clock,
  MessageSquare,
  Plus,
  ShieldCheck,
  XCircle,
  Lock,
  Unlock,
  Send,
  Trash2,
  X,
  CheckCircle2,
  AlertTriangle,
  Check,
  ArrowRight,
  PlaneTakeoff,
} from 'lucide-react';
import {
  ORIGIN_COUNTRIES,
  DESTINATION_COUNTRIES,
  STUDENT_SERVICE_OPTIONS,
  type Listing,
} from '../../data/mockData';
import { useStudMate } from '../../context/StudMateContext';
import { MarketplaceSection, type MarketplaceFilter } from '../MarketplaceSection';
import { PassportStampBadge } from '../PassportStampBadge';
import { ListingDetailModal } from '../ListingDetailModal';
import { MatchThinkingModal } from '../MatchThinkingModal';

type StudentTab = 'overview' | 'explore' | 'saved' | 'checklist' | 'hours' | 'messages';

const NAV_ITEMS: { id: StudentTab; label: string; shortLabel: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'explore', label: 'Explore Marketplace', shortLabel: 'Explore', icon: Compass },
  { id: 'saved', label: 'My Requests & Saved', shortLabel: 'Saved', icon: Bookmark },
  { id: 'checklist', label: 'Arrival Checklist', shortLabel: 'Tasks', icon: CheckSquare },
  { id: 'hours', label: 'Visa Work-Hour Tracker', shortLabel: 'Hours', icon: Clock },
  { id: 'messages', label: 'Messages & Membership', shortLabel: 'Inbox', icon: MessageSquare },
];

export function StudentPortal() {
  const {
    originCode,
    destinationCode,
    studentIsPro,
    setStudentIsPro,
    elapsedSeconds,
    listings,
    savedListingIds,
    toggleSavedListing,
    activeStudentKyc,
    updateActiveStudentNeeds,
    arrivalTasks,
    toggleArrivalTask,
    workHours,
    addWorkHour,
    removeWorkHour,
    messageThreads,
    sendMessageReply,
    verifyListingProvider,
    openOnboarding,
    showToast,
  } = useStudMate();

  const [activeTab, setActiveTab] = useState<StudentTab>('overview');
  const [selectedFilter, setSelectedFilter] = useState<MarketplaceFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [matchModalOpen, setMatchModalOpen] = useState(false);
  const [matchActive, setMatchActive] = useState(false);
  const [matchPulseKey, setMatchPulseKey] = useState(0);

  // Add New Need modal state
  const [needModalOpen, setNeedModalOpen] = useState(false);
  const [draftServices, setDraftServices] = useState<string[]>([]);

  // Work-hour form state
  const [whDay, setWhDay] = useState('Thu');
  const [whEmployer, setWhEmployer] = useState('');
  const [whHours, setWhHours] = useState('4');

  // Messages state
  const [selectedThreadId, setSelectedThreadId] = useState<string>(messageThreads[0]?.id ?? '');
  const [replyText, setReplyText] = useState('');

  const origin = ORIGIN_COUNTRIES.find((c) => c.code === originCode) ?? ORIGIN_COUNTRIES[0];
  const destination =
    DESTINATION_COUNTRIES.find((c) => c.code === destinationCode) ?? DESTINATION_COUNTRIES[0];
  const corridorLabel = `${origin.name} → ${destination.name}`;

  const selectedServices = activeStudentKyc?.studentDetails?.selectedServices ?? [];
  const kycStatus = activeStudentKyc?.status ?? 'pending';

  const completedTasks = arrivalTasks.filter((t) => t.completed).length;
  const checklistPct = Math.round((completedTasks / Math.max(1, arrivalTasks.length)) * 100);

  const totalWeeklyHours = useMemo(
    () => workHours.reduce((sum, entry) => sum + entry.hours, 0),
    [workHours]
  );
  const hoursPct = Math.min(100, Math.round((totalWeeklyHours / 20) * 100));
  const hoursOverLimit = totalWeeklyHours > 20;
  const hoursWarning = totalWeeklyHours >= 17 && totalWeeklyHours <= 20;

  const savedListings = useMemo(
    () => listings.filter((l) => savedListingIds.includes(l.id)),
    [listings, savedListingIds]
  );

  const selectedListing: Listing | null = useMemo(
    () => listings.find((l) => l.id === selectedListingId) ?? null,
    [listings, selectedListingId]
  );

  const activeThread =
    messageThreads.find((t) => t.id === selectedThreadId) ?? messageThreads[0];

  const openAddNeedModal = () => {
    setDraftServices([...selectedServices]);
    setNeedModalOpen(true);
  };

  const handleSaveNeeds = () => {
    updateActiveStudentNeeds(draftServices);
    setNeedModalOpen(false);
  };

  const handleLogHours = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(whHours);
    if (Number.isNaN(parsed) || parsed <= 0 || parsed > 16) {
      showToast('Enter a valid shift between 0.5 and 16 hours.');
      return;
    }
    addWorkHour(whDay, whEmployer, parsed);
    setWhEmployer('');
    setWhHours('4');
  };

  return (
    <div className="min-h-[calc(100vh-44px)] bg-[#f4f6fa] text-slate-900 flex">
      {/* Dedicated Student Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white border-r border-slate-200 sticky top-11 h-[calc(100vh-44px)]">
        <div className="px-5 py-5 border-b border-slate-100">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-900 text-white">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>StudMate</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Student Portal · {origin.airportCode} → {destination.airportCode}</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Student portal navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-50 text-blue-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-blue-700' : 'text-slate-400'}`} aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'saved' && savedListings.length > 0 && (
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {savedListings.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Membership Toggle ONLY inside Student Portal */}
        <div className="p-4 border-t border-slate-100 space-y-3">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-semibold text-slate-600">Membership Preview</span>
              <span
                className={`text-[10px] font-mono font-bold uppercase ${
                  studentIsPro ? 'text-amber-700' : 'text-slate-500'
                }`}
              >
                {studentIsPro ? 'Pro' : 'Free'}
              </span>
            </div>
            <div className="grid grid-cols-2 rounded-lg bg-white border border-slate-200 p-0.5">
              <button
                type="button"
                onClick={() => {
                  setStudentIsPro(false);
                  showToast('Student tier set to Free — 24h early-access locks active.');
                }}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  !studentIsPro ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
              >
                Free
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudentIsPro(true);
                  showToast('Student Pro enabled — 24h early-access unlocked.');
                }}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  studentIsPro ? 'bg-amber-400 text-slate-950' : 'text-slate-600'
                }`}
              >
                Student Pro
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-900 text-xs font-bold text-white shrink-0">
              {(activeStudentKyc?.displayName ?? 'DS')
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {activeStudentKyc?.displayName ?? 'Diya Sharma'}
              </p>
              <p className="text-[11px] text-slate-500 truncate capitalize">
                KYC {kycStatus}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
        {/* Top Portal Header */}
        <header className="sticky top-11 z-30 h-14 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-400 hidden sm:inline">Student Portal /</span>
            <h1 className="font-semibold text-slate-900 truncate">
              {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Compact mobile membership toggle */}
            <button
              type="button"
              onClick={() => setStudentIsPro(!studentIsPro)}
              className={`lg:hidden inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                studentIsPro
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-100 text-slate-700 border border-slate-200'
              }`}
            >
              {studentIsPro ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
              <span>{studentIsPro ? 'Pro' : 'Free'}</span>
            </button>

            <button
              type="button"
              onClick={openAddNeedModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b1120] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add New Need</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Welcome Banner */}
              <div className="hero-midnight-grid rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-300">
                    <PlaneTakeoff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {origin.airportCode} → {destination.airportCode} ·{' '}
                      {activeStudentKyc?.studentDetails?.university ?? 'University of Manchester'}
                    </span>
                  </div>
                  <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                    Welcome, {activeStudentKyc?.displayName.split(' ')[0] ?? 'Diya'}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-300 max-w-xl">
                    {activeStudentKyc?.studentDetails?.courseAndIntake ?? 'MSc Data Science · Jan 2027'} ·
                    Track your verification status, arrival tasks, and unlocked early-access deals.
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  {kycStatus === 'approved' ? (
                    <PassportStampBadge verified size="md" interactive />
                  ) : (
                    <div className="rounded-xl bg-white/[0.07] border border-white/15 px-4 py-3 text-right">
                      <p className="text-[11px] font-mono text-slate-300">KYC STATUS</p>
                      <p
                        className={`text-sm font-bold capitalize mt-0.5 ${
                          kycStatus === 'rejected' ? 'text-rose-300' : 'text-amber-300'
                        }`}
                      >
                        {kycStatus === 'pending' ? 'Pending Review' : 'Rejected'}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {activeStudentKyc?.referenceCode}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Rejection banner synced from Admin */}
              {kycStatus === 'rejected' && activeStudentKyc?.rejectionReason && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-rose-900">
                  <div className="flex items-start gap-2.5">
                    <XCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold">Action needed on your KYC proofs</p>
                      <p className="text-xs mt-0.5">{activeStudentKyc.rejectionReason}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openOnboarding('student')}
                    className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500 whitespace-nowrap cursor-pointer"
                  >
                    Re-upload Proofs
                  </button>
                </div>
              )}

              {/* Quick KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl bg-white border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">KYC Verification</p>
                  <p
                    className={`mt-1 text-lg font-bold capitalize ${
                      kycStatus === 'approved'
                        ? 'text-emerald-700'
                        : kycStatus === 'rejected'
                        ? 'text-rose-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {kycStatus}
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">Active Needs</p>
                  <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                    {selectedServices.length}
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">Arrival Checklist</p>
                  <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                    {completedTasks}/{arrivalTasks.length}
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">Visa Hours This Week</p>
                  <p
                    className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                      hoursOverLimit
                        ? 'text-rose-600'
                        : hoursWarning
                        ? 'text-amber-600'
                        : 'text-slate-900'
                    }`}
                  >
                    {totalWeeklyHours} / 20 hrs
                  </p>
                </div>
              </div>

              {/* Active Relocation Needs & Tracker */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Your Active Needs</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Synced from your progressive onboarding profile.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openAddNeedModal}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-100 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add New Need</span>
                    </button>
                  </div>

                  {selectedServices.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {selectedServices.map((srv) => (
                        <span
                          key={srv}
                          className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-800"
                        >
                          {srv}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-slate-500">
                      No needs selected yet. Click &ldquo;Add New Need&rdquo; to tailor your
                      relocation feed.
                    </p>
                  )}

                  <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-600">
                      Membership:{' '}
                      <strong className={studentIsPro ? 'text-amber-700' : 'text-slate-900'}>
                        {studentIsPro ? 'Student Pro (24h Early Access Active)' : 'Free Tier'}
                      </strong>
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('explore')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
                    >
                      <span>Browse matched listings</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Live KYC Progress Card */}
                <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6">
                  <h3 className="text-base font-bold text-slate-900">Verification Tracker</h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono">
                    {activeStudentKyc?.referenceCode ?? 'KYC-2026-412'}
                  </p>
                  <div className="mt-5 space-y-3">
                    {[
                      { label: 'Submitted', done: true },
                      { label: 'Under Admin Review', done: kycStatus !== 'pending', active: kycStatus === 'pending' },
                      {
                        label: kycStatus === 'rejected' ? 'Action Required' : 'Verified Stamp Issued',
                        done: kycStatus === 'approved',
                        rejected: kycStatus === 'rejected',
                      },
                    ].map((step) => (
                      <div key={step.label} className="flex items-center gap-3 text-sm">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full shrink-0 ${
                            step.rejected
                              ? 'bg-rose-100 text-rose-600'
                              : step.done
                              ? 'bg-emerald-600 text-white'
                              : step.active
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {step.rejected ? (
                            <XCircle className="h-3.5 w-3.5" />
                          ) : step.done ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                        </span>
                        <span
                          className={
                            step.done || step.active || step.rejected
                              ? 'font-medium text-slate-900'
                              : 'text-slate-400'
                          }
                        >
                          {step.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* EXPLORE MARKETPLACE */}
          {activeTab === 'explore' && (
            <div className="-mx-4 sm:-mx-6 lg:-mx-8 -my-4 sm:-my-6 lg:-my-8">
              <MarketplaceSection
                listings={listings}
                viewerRole={studentIsPro ? 'premium' : 'free'}
                elapsedSeconds={elapsedSeconds}
                selectedFilter={selectedFilter}
                onFilterChange={setSelectedFilter}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onSelectListing={(l) => setSelectedListingId(l.id)}
                onUpgradeClick={() => {
                  setStudentIsPro(true);
                  showToast('Student Pro activated — 24h early-access unlocked.');
                }}
                onVerifyProvider={verifyListingProvider}
                onRoleChange={(r) => setStudentIsPro(r === 'premium')}
                onOpenMatch={() => setMatchModalOpen(true)}
                matchActive={matchActive}
                matchPulseKey={matchPulseKey}
                onClearMatch={() => {
                  setMatchActive(false);
                  setMatchPulseKey((k) => k + 1);
                }}
                corridorLabel={corridorLabel}
                standalone
              />
            </div>
          )}

          {/* MY REQUESTS & SAVED */}
          {activeTab === 'saved' && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h2 className="text-lg font-bold text-slate-900">Submitted Service Needs</h2>
                  <button
                    type="button"
                    onClick={openAddNeedModal}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0b1120] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Need</span>
                  </button>
                </div>
                {selectedServices.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    You have not added any service needs yet.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedServices.map((srv) => (
                      <span
                        key={srv}
                        className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-900"
                      >
                        {srv}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-3">
                  Bookmarked Listings ({savedListings.length})
                </h2>
                {savedListings.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                    No saved listings yet. Click any card in Explore Marketplace to bookmark it.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedListings.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.imageUrl}
                            alt={item.imageAlt}
                            className="h-14 w-20 rounded-lg object-cover shrink-0 bg-slate-100"
                          />
                          <div className="min-w-0">
                            <p className="font-mono text-[11px] text-blue-800">{item.ticketCode}</p>
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              {item.priceDisplay} · {item.city}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSelectedListingId(item.id)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSavedListing(item.id)}
                            aria-label="Remove bookmark"
                            className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ARRIVAL CHECKLIST */}
          {activeTab === 'checklist' && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Arrival Checklist</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Step-by-step relocation milestones for your {destination.name} arrival.
                    </p>
                  </div>
                  <span className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                    {checklistPct}% complete
                  </span>
                </div>
                <div className="mt-4 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${checklistPct}%` }}
                    transition={{ duration: 0.35 }}
                    className="h-full rounded-full bg-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {arrivalTasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => toggleArrivalTask(task.id)}
                    className={`w-full rounded-xl border p-4 text-left flex items-start gap-3.5 transition-colors cursor-pointer ${
                      task.completed
                        ? 'bg-emerald-50/40 border-emerald-200'
                        : 'bg-white border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded border shrink-0 ${
                        task.completed
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-slate-300'
                      }`}
                    >
                      {task.completed && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p
                          className={`text-sm font-semibold ${
                            task.completed ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </p>
                        <span className="text-[11px] font-medium text-slate-500">{task.stage}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{task.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* VISA WORK-HOUR TRACKER */}
          {activeTab === 'hours' && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Visa Work-Hour Tracker</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Log term-time shifts to stay compliant with the 20 hrs/week Student Visa cap.
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-mono text-2xl font-bold tabular-nums ${
                        hoursOverLimit
                          ? 'text-rose-600'
                          : hoursWarning
                          ? 'text-amber-600'
                          : 'text-emerald-700'
                      }`}
                    >
                      {totalWeeklyHours} / 20 hrs
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {hoursOverLimit
                        ? 'Limit exceeded'
                        : hoursWarning
                        ? 'Approaching cap'
                        : `${(20 - totalWeeklyHours).toFixed(1)} hrs remaining`}
                    </p>
                  </div>
                </div>

                <div className="mt-4 h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${hoursPct}%` }}
                    className={`h-full rounded-full transition-colors ${
                      hoursOverLimit
                        ? 'bg-rose-500'
                        : hoursWarning
                        ? 'bg-amber-400'
                        : 'bg-emerald-500'
                    }`}
                  />
                </div>

                {hoursOverLimit && (
                  <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 flex items-center gap-2 text-xs font-medium text-rose-800">
                    <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
                    <span>
                      You exceeded 20 hrs/week during term time. Adjust your shifts immediately to
                      protect visa compliance.
                    </span>
                  </div>
                )}
              </div>

              <form
                onSubmit={handleLogHours}
                className="rounded-2xl bg-white border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Day</label>
                  <select
                    value={whDay}
                    onChange={(e) => setWhDay(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Employer</label>
                  <input
                    type="text"
                    value={whEmployer}
                    onChange={(e) => setWhEmployer(e.target.value)}
                    placeholder="Alder & Bean"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="16"
                    value={whHours}
                    onChange={(e) => setWhHours(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0b1120] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900 cursor-pointer"
                >
                  Log Shift
                </button>
              </form>

              <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
                {workHours.map((entry) => (
                  <div
                    key={entry.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs font-semibold text-slate-500 w-9">
                        {entry.day}
                      </span>
                      <span className="font-medium text-slate-900 truncate">{entry.employer}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {entry.hours} hrs
                      </span>
                      <button
                        type="button"
                        onClick={() => removeWorkHour(entry.id)}
                        aria-label="Remove entry"
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MESSAGES & MEMBERSHIP */}
          {activeTab === 'messages' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-12 min-h-[380px]">
                  <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-slate-200 divide-y divide-slate-100">
                    {messageThreads.map((th) => (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() => setSelectedThreadId(th.id)}
                        className={`w-full p-4 text-left cursor-pointer transition-colors ${
                          activeThread?.id === th.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900 truncate">
                            {th.providerName}
                          </span>
                          {th.verified && (
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">{th.listingCode}</p>
                        <p className="text-xs text-slate-600 truncate mt-1">
                          {th.messages[th.messages.length - 1]?.text}
                        </p>
                      </button>
                    ))}
                  </div>

                  <div className="sm:col-span-7 flex flex-col">
                    {activeThread && (
                      <>
                        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              {activeThread.providerName}
                            </p>
                            <p className="text-xs text-slate-500">{activeThread.categoryLabel}</p>
                          </div>
                        </div>
                        <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[260px]">
                          {activeThread.messages.map((m) => (
                            <div
                              key={m.id}
                              className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                                m.sender === 'me'
                                  ? 'ml-auto bg-[#0b1120] text-white'
                                  : 'bg-slate-100 text-slate-800'
                              }`}
                            >
                              <p>{m.text}</p>
                              <p className="mt-1 text-[10px] opacity-60">{m.time}</p>
                            </div>
                          ))}
                        </div>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            sendMessageReply(activeThread.id, replyText);
                            setReplyText('');
                          }}
                          className="p-3 border-t border-slate-100 flex gap-2"
                        >
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write a reply…"
                            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-blue-700 focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-lg bg-blue-900 px-3.5 text-white hover:bg-blue-800 cursor-pointer"
                            aria-label="Send reply"
                          >
                            <Send className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Membership Upgrade Card */}
              <div className="lg:col-span-4 rounded-2xl hero-midnight-grid p-6 text-white space-y-4">
                <p className="text-xs font-mono text-amber-300">YOUR PLAN</p>
                <h3 className="text-xl font-bold">
                  {studentIsPro ? 'Student Pro Active' : 'Free Student Plan'}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {studentIsPro
                    ? 'You have instant unlock across every 24h Early Access room, tiffin kitchen, and shift.'
                    : 'Upgrade to unlock newly verified rooms and visa-safe shifts 24 hours before public release.'}
                </p>
                <ul className="space-y-2 text-xs text-slate-200">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Direct verified WhatsApp & email</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Priority live video tours</span>
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={() => setStudentIsPro(!studentIsPro)}
                  className={`w-full rounded-lg py-2.5 text-xs font-bold cursor-pointer transition-colors ${
                    studentIsPro
                      ? 'bg-white/12 text-white hover:bg-white/20'
                      : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  }`}
                >
                  {studentIsPro ? 'Switch Back to Free (Demo)' : 'Activate Student Pro (Demo)'}
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Student portal mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1 py-1.5 grid grid-cols-6 gap-0.5"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium cursor-pointer ${
                active ? 'text-blue-900 bg-blue-50' : 'text-slate-500'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="truncate max-w-full px-0.5">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Add New Need Modal */}
      <AnimatePresence>
        {needModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNeedModalOpen(false)}
              className="fixed inset-0 bg-[#040812]/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Add or update your needs</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select any additional services you want matched on your dashboard.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNeedModalOpen(false)}
                  className="rounded-full p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {STUDENT_SERVICE_OPTIONS.map((service) => {
                  const active = draftServices.includes(service);
                  return (
                    <button
                      key={service}
                      type="button"
                      onClick={() =>
                        setDraftServices((prev) =>
                          prev.includes(service)
                            ? prev.filter((s) => s !== service)
                            : [...prev, service]
                        )
                      }
                      className={`rounded-full px-3.5 py-2 text-xs font-semibold border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#0b1120] text-white border-[#0b1120]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      {service}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNeedModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveNeeds}
                  className="rounded-lg bg-[#0b1120] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 cursor-pointer"
                >
                  Save Needs
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
          setMatchActive(true);
          setMatchPulseKey((k) => k + 1);
          setActiveTab('explore');
        }}
      />

      <ListingDetailModal
        listing={selectedListing}
        viewerRole={studentIsPro ? 'premium' : 'free'}
        remainingSeconds={
          selectedListing ? Math.max(0, selectedListing.unlocksInSeconds - elapsedSeconds) : 0
        }
        onClose={() => setSelectedListingId(null)}
        onUpgradeClick={() => setStudentIsPro(true)}
        onVerifyProvider={verifyListingProvider}
      />
    </div>
  );
}
