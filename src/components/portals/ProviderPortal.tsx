import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Building2,
  ShieldCheck,
  CreditCard,
  Plus,
  Pause,
  Play,
  Pencil,
  Mail,
  Phone,
  MessageCircle,
  CheckCircle2,
  XCircle,
  Clock,
  Lock,
  Unlock,
  FileText,
  X,
  ArrowRight,
  Sparkles,
  Check,
  Eye,
} from 'lucide-react';
import {
  type ListingCategory,
  type ManagedListing,
} from '../../data/mockData';
import { useStudMate } from '../../context/StudMateContext';
import { PassportStampBadge } from '../PassportStampBadge';
import { EarlyAccessLock } from '../EarlyAccessLock';

type ProviderTab = 'overview' | 'leads' | 'listings' | 'verification' | 'billing';

const NAV_ITEMS: {
  id: ProviderTab;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'leads', label: 'Incoming Student Leads', shortLabel: 'Leads', icon: Users },
  { id: 'listings', label: 'My Listings', shortLabel: 'Listings', icon: Building2 },
  { id: 'verification', label: 'Verification & Proofs', shortLabel: 'KYC', icon: ShieldCheck },
  { id: 'billing', label: 'Plan & Billing', shortLabel: 'Plan', icon: CreditCard },
];

const CATEGORY_OPTIONS: { value: ListingCategory; label: string; imageUrl: string }[] = [
  {
    value: 'housing',
    label: 'PG & Housing',
    imageUrl: '/src/assets/images/listing_manchester_en_suite_1797834664439.jpg',
  },
  {
    value: 'food',
    label: 'Food & Tiffin',
    imageUrl: '/src/assets/images/listing_indian_tiffin_1797834665131.jpg',
  },
  {
    value: 'part-time',
    label: 'Part-Time Jobs',
    imageUrl: '/src/assets/images/listing_cafe_barista_1797834665302.jpg',
  },
  {
    value: 'full-time',
    label: 'Full-Time Jobs',
    imageUrl: '/src/assets/images/listing_london_graduate_office_1797834663957.jpg',
  },
  {
    value: 'pickup',
    label: 'Airport Pickup',
    imageUrl: '/src/assets/images/listing_airport_pickup_1797834667277.jpg',
  },
  {
    value: 'essentials',
    label: 'Buy / Sell Essentials',
    imageUrl: '/src/assets/images/listing_campus_essentials_1797834666897.jpg',
  },
];

const STATUS_BADGE: Record<
  ManagedListing['status'],
  { label: string; className: string }
> = {
  live: {
    label: 'Live',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  paused: {
    label: 'Paused',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  pending_approval: {
    label: 'Pending Admin Review',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-rose-50 text-rose-800 border-rose-200',
  },
};

export function ProviderPortal() {
  const {
    providerIsPro,
    setProviderIsPro,
    elapsedSeconds,
    activeProviderKyc,
    studentLeads,
    markLeadReplied,
    managedListings,
    addProviderListing,
    toggleListingPause,
    updateProviderListing,
    openOnboarding,
  } = useStudMate();

  const [activeTab, setActiveTab] = useState<ProviderTab>('overview');
  const [leadFilter, setLeadFilter] = useState<'all' | 'new' | 'replied'>('all');

  const [listingModalOpen, setListingModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<ManagedListing | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<ListingCategory>('food');
  const [formCity, setFormCity] = useState('London (Wembley)');
  const [formPrice, setFormPrice] = useState('');
  const [formCadence, setFormCadence] = useState('per meal');
  const [formError, setFormError] = useState('');

  const [previewDoc, setPreviewDoc] = useState<{
    label: string;
    fileName: string;
    url: string;
  } | null>(null);

  const kycStatus = activeProviderKyc?.status ?? 'pending';
  const businessName = activeProviderKyc?.displayName ?? 'Kensington Tiffin Co.';

  const liveCount = useMemo(
    () => managedListings.filter((l) => l.status === 'live').length,
    [managedListings]
  );
  const pendingModCount = useMemo(
    () => managedListings.filter((l) => l.status === 'pending_approval').length,
    [managedListings]
  );
  const newLeadsCount = useMemo(
    () => studentLeads.filter((l) => l.status === 'new').length,
    [studentLeads]
  );
  const totalInquiries = useMemo(
    () => managedListings.reduce((sum, l) => sum + l.inquiriesCount, 0),
    [managedListings]
  );

  const filteredLeads = useMemo(() => {
    if (leadFilter === 'all') return studentLeads;
    return studentLeads.filter((l) => l.status === leadFilter);
  }, [studentLeads, leadFilter]);

  const openAddListingModal = () => {
    setEditingListing(null);
    setFormTitle('');
    setFormCategory(
      activeProviderKyc?.providerDetails?.category === 'PG & Housing' ? 'housing' : 'food'
    );
    setFormCity(activeProviderKyc?.city ?? 'Manchester');
    setFormPrice('');
    setFormCadence(
      activeProviderKyc?.providerDetails?.category === 'PG & Housing' ? 'per month' : 'per meal'
    );
    setFormError('');
    setListingModalOpen(true);
  };

  const openEditListingModal = (listing: ManagedListing) => {
    setEditingListing(listing);
    setFormTitle(listing.title);
    setFormCategory(listing.category);
    setFormCity(listing.city);
    setFormPrice(listing.priceDisplay);
    setFormCadence(listing.priceCadence);
    setFormError('');
    setListingModalOpen(true);
  };

  const handleSaveListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formCity.trim() || !formPrice.trim()) {
      setFormError('Please fill in listing title, city, and price.');
      return;
    }
    const catMeta = CATEGORY_OPTIONS.find((c) => c.value === formCategory) ?? CATEGORY_OPTIONS[0];
    if (editingListing) {
      updateProviderListing(editingListing.id, {
        title: formTitle.trim(),
        category: catMeta.value,
        categoryLabel: catMeta.label,
        city: formCity.trim(),
        priceDisplay: formPrice.trim(),
        priceCadence: formCadence.trim() || 'per month',
        imageUrl: catMeta.imageUrl,
      });
    } else {
      addProviderListing({
        title: formTitle.trim(),
        category: catMeta.value,
        categoryLabel: catMeta.label,
        providerName: businessName,
        city: formCity.trim(),
        priceDisplay: formPrice.trim(),
        priceCadence: formCadence.trim() || 'per month',
        imageUrl: catMeta.imageUrl,
      });
    }
    setListingModalOpen(false);
    setActiveTab('listings');
  };

  return (
    <div className="min-h-[calc(100vh-44px)] bg-[#F5F7FC] text-slate-900 flex">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white border-r border-indigo-100 sticky top-11 h-[calc(100vh-44px)] justify-between">
        <div className="p-4 overflow-y-auto">
          <div className="flex items-center gap-2.5 px-2 pb-4 border-b border-slate-100">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-900 text-white shadow-sm shrink-0">
              <Building2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate leading-tight">
                {businessName}
              </p>
              <p className="text-[11px] font-medium text-indigo-700 truncate">
                {activeProviderKyc?.providerDetails?.category ?? 'Provider Portal'}
              </p>
            </div>
          </div>

          <nav className="mt-4 space-y-1" aria-label="Provider Portal navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-indigo-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-950'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'leads' && newLeadsCount > 0 && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                        active ? 'bg-amber-400 text-slate-950' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {newLeadsCount}
                    </span>
                  )}
                  {item.id === 'listings' && pendingModCount > 0 && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                        active ? 'bg-white/20 text-white' : 'bg-indigo-100 text-indigo-800'
                      }`}
                    >
                      {pendingModCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={openAddListingModal}
            className="mt-5 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer shadow-sm whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add New Listing</span>
          </button>
        </div>

        <div className="p-4 border-t border-slate-100 bg-indigo-50/40">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-semibold text-slate-600">Preview Plan</span>
            <span
              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                providerIsPro
                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                  : 'bg-slate-200/80 text-slate-700'
              }`}
            >
              {providerIsPro ? (
                <Unlock className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Lock className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{providerIsPro ? 'Provider Pro' : 'Free Plan'}</span>
            </span>
          </div>
          <div className="grid grid-cols-2 rounded-lg bg-white border border-indigo-100 p-1">
            <button
              type="button"
              onClick={() => setProviderIsPro(false)}
              className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                !providerIsPro ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Free
            </button>
            <button
              type="button"
              onClick={() => setProviderIsPro(true)}
              className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                providerIsPro ? 'bg-amber-400 text-slate-950' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pro
            </button>
          </div>
          <p className="mt-2 text-[11px] text-slate-500 leading-snug">
            {providerIsPro
              ? 'Early-access student leads unlocked immediately.'
              : 'New leads unlock 24h after posting on Free tier.'}
          </p>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col pb-24 lg:pb-10">
        <header className="sticky top-11 z-30 bg-white/95 backdrop-blur-md border-b border-indigo-100 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 truncate">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h1>
              <p className="text-xs text-slate-500 truncate">
                {businessName} · {activeProviderKyc?.city ?? 'London (Wembley)'} ·{' '}
                {activeProviderKyc?.referenceCode ?? 'KYC-2026-409'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex lg:hidden items-center rounded-lg bg-slate-100 p-0.5">
                <button
                  type="button"
                  onClick={() => setProviderIsPro(false)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                    !providerIsPro ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Free
                </button>
                <button
                  type="button"
                  onClick={() => setProviderIsPro(true)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                    providerIsPro ? 'bg-amber-400 text-slate-950' : 'text-slate-500'
                  }`}
                >
                  Pro
                </button>
              </div>

              <button
                type="button"
                onClick={openAddListingModal}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-900 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-800 cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Add Listing</span>
              </button>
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
                <section className="rounded-2xl border border-indigo-100 bg-white p-5 sm:p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-indigo-700">
                        Business Verification Status
                      </p>
                      <h2 className="text-xl font-bold text-slate-900">
                        {kycStatus === 'approved'
                          ? 'Your business is stamped StudMate Verified'
                          : kycStatus === 'rejected'
                          ? 'Action required on your KYC proofs'
                          : 'Documents under Admin Console review'}
                      </h2>
                      <p className="text-sm text-slate-600 max-w-xl">
                        {kycStatus === 'approved'
                          ? 'Your listings carry the emerald verified passport stamp across student corridors and priority search.'
                          : kycStatus === 'rejected'
                          ? activeProviderKyc?.rejectionReason ||
                            'One of your uploaded certificates could not be verified. Please re-upload a clear copy.'
                          : 'Switch to Admin Console → KYC Verification Queue to approve this account and watch the live Verified stamp land here.'}
                      </p>
                    </div>

                    <div className="shrink-0">
                      {kycStatus === 'approved' ? (
                        <PassportStampBadge verified size="md" interactive />
                      ) : kycStatus === 'rejected' ? (
                        <button
                          type="button"
                          onClick={() => openOnboarding('provider')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer whitespace-nowrap"
                        >
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Re-upload KYC Proofs</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs font-semibold text-amber-800 whitespace-nowrap">
                          <Clock className="h-4 w-4" aria-hidden="true" />
                          <span>Pending Verification</span>
                        </span>
                      )}
                    </div>
                  </div>
                </section>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="rounded-2xl border border-indigo-100 bg-white p-5">
                    <p className="text-xs font-medium text-slate-500">Live Listings</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                      {liveCount}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {pendingModCount} awaiting admin approval
                    </p>
                  </div>
                  <div className="rounded-2xl border border-indigo-100 bg-white p-5">
                    <p className="text-xs font-medium text-slate-500">Student Leads</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-indigo-900 font-mono tabular-nums">
                      {studentLeads.length}
                    </p>
                    <p className="mt-1 text-xs text-amber-700 font-medium">
                      {newLeadsCount} waiting for reply
                    </p>
                  </div>
                  <div className="rounded-2xl border border-indigo-100 bg-white p-5">
                    <p className="text-xs font-medium text-slate-500">Total Inquiries</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                      {totalInquiries}
                    </p>
                    <p className="mt-1 text-xs text-emerald-700 font-medium">
                      Avg reply time · 34 min
                    </p>
                  </div>
                  <div className="rounded-2xl border border-indigo-100 bg-white p-5">
                    <p className="text-xs font-medium text-slate-500">Current Tier</p>
                    <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                      {providerIsPro ? 'Provider Pro' : 'Free Tier'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {providerIsPro ? '24h Early Access unlocked' : '24h lead delay active'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-2xl border border-indigo-100 bg-white p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        Priority Incoming Leads
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('leads')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 cursor-pointer whitespace-nowrap"
                      >
                        <span>View all</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      {studentLeads.slice(0, 2).map((lead) => {
                        const locked = lead.isEarlyAccess && !providerIsPro;
                        return (
                          <div
                            key={lead.id}
                            className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {lead.studentName}
                              </p>
                              <span
                                className={`rounded px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                                  locked
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {locked ? '24h Locked' : 'Unlocked'}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                              {lead.requestSummary}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-indigo-100 bg-white p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">Listing Moderation Feed</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('listings')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 cursor-pointer whitespace-nowrap"
                      >
                        <span>Manage</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      {managedListings.slice(0, 3).map((item) => {
                        const badge = STATUS_BADGE[item.status];
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={item.imageUrl}
                                alt={item.title}
                                className="h-10 w-12 rounded-lg object-cover shrink-0 border border-slate-200"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-slate-900 truncate">
                                  {item.title}
                                </p>
                                <p className="text-[11px] font-mono text-slate-500">
                                  {item.ticketCode} · {item.priceDisplay}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap shrink-0 ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'leads' && (
              <motion.div
                key="leads"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-xl bg-white border border-indigo-100 p-1 self-start">
                    {(['all', 'new', 'replied'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setLeadFilter(tab)}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                          leadFilter === tab
                            ? 'bg-indigo-900 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab === 'all' ? `All (${studentLeads.length})` : tab}
                      </button>
                    ))}
                  </div>

                  {!providerIsPro && (
                    <button
                      type="button"
                      onClick={() => setProviderIsPro(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 cursor-pointer self-start sm:self-auto whitespace-nowrap"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview Provider Pro (Unlock All)</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredLeads.map((lead) => {
                    const locked = lead.isEarlyAccess && !providerIsPro;
                    const remaining = Math.max(0, lead.unlocksInSeconds - elapsedSeconds);
                    return (
                      <article
                        key={lead.id}
                        className={`rounded-2xl border bg-white overflow-hidden shadow-xs transition-colors ${
                          locked ? 'border-amber-300/80' : 'border-indigo-100'
                        }`}
                      >
                        <div className="p-5 border-b border-dashed border-slate-200 space-y-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="text-base font-bold text-slate-900 truncate">
                                {lead.studentName}
                              </h3>
                              <p className="text-xs text-slate-500 truncate">
                                {lead.university} · {lead.city}
                              </p>
                            </div>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                                lead.status === 'replied'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                              }`}
                            >
                              {lead.status === 'replied' ? 'Replied' : 'New Lead'}
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 leading-relaxed">
                            {lead.requestSummary}
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-indigo-800">
                              {lead.budgetOrDetail}
                            </span>
                            <span className="text-slate-400 font-mono">{lead.postedAgo}</span>
                          </div>
                        </div>

                        <div className="relative p-5 min-h-[118px] flex flex-col justify-between bg-slate-50/60">
                          <div
                            className={`space-y-2 text-xs transition-all ${
                              locked ? 'blur-[6px] select-none pointer-events-none opacity-55' : ''
                            }`}
                          >
                            <div className="flex items-center gap-2 text-slate-700">
                              <Mail className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                              <span className="font-mono truncate">{lead.email}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-700">
                              <span className="inline-flex items-center gap-1.5 font-mono">
                                <Phone className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                                {lead.phone}
                              </span>
                              <span className="inline-flex items-center gap-1.5 font-mono">
                                <MessageCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                {lead.whatsapp}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center justify-end gap-2">
                            {lead.status === 'replied' ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                <span>Response Sent</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={locked}
                                onClick={() => markLeadReplied(lead.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-800 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                              >
                                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Send Reply & Mark Contacted</span>
                              </button>
                            )}
                          </div>

                          <AnimatePresence>
                            {locked && (
                              <EarlyAccessLock
                                remainingSeconds={remaining}
                                onUpgradeClick={() => setProviderIsPro(true)}
                                variant="light"
                                compact
                              />
                            )}
                          </AnimatePresence>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {activeTab === 'listings' && (
              <motion.div
                key="listings"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-white p-4">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Published & Pending Moderation Listings ({managedListings.length})
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      New submissions enter Admin Console → Listing Moderation before the 24h
                      early-access clock starts.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddListingModal}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer self-start sm:self-auto whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Listing</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {managedListings.map((item) => {
                    const badge = STATUS_BADGE[item.status];
                    const canTogglePause = item.status === 'live' || item.status === 'paused';
                    return (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-indigo-100 bg-white p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="h-16 w-20 rounded-xl object-cover shrink-0 border border-slate-200"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                                {item.ticketCode}
                              </span>
                              <span
                                className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                              {item.status === 'live' && item.earlyAccessHoursLeft > 0 && (
                                <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-mono font-medium text-amber-800 whitespace-nowrap">
                                  {item.earlyAccessHoursLeft}h Pro Window
                                </span>
                              )}
                            </div>
                            <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                              {item.title}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {item.categoryLabel} · {item.city} ·{' '}
                              <span className="font-semibold text-slate-800 font-mono">
                                {item.priceDisplay}
                              </span>{' '}
                              {item.priceCadence} ·{' '}
                              <span className="tabular-nums">{item.inquiriesCount} inquiries</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
                          <button
                            type="button"
                            onClick={() => openEditListingModal(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          {canTogglePause && (
                            <button
                              type="button"
                              onClick={() => toggleListingPause(item.id)}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                                item.status === 'live'
                                  ? 'border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                                  : 'bg-emerald-600 text-white hover:bg-emerald-500'
                              }`}
                            >
                              {item.status === 'live' ? (
                                <>
                                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Pause</span>
                                </>
                              ) : (
                                <>
                                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Resume</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {activeTab === 'verification' && (
              <motion.div
                key="verification"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <section className="rounded-2xl border border-indigo-100 bg-white p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Verification & Encrypted Business Proofs
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono">
                        {activeProviderKyc?.referenceCode ?? 'KYC-2026-409'} · Submitted{' '}
                        {activeProviderKyc?.submittedAt ?? '1 hour ago'}
                      </p>
                    </div>
                    {kycStatus === 'approved' ? (
                      <PassportStampBadge verified size="sm" interactive />
                    ) : kycStatus === 'rejected' ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-800">
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Rejected</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-800">
                        <Clock className="h-4 w-4" aria-hidden="true" />
                        <span>Pending Review</span>
                      </span>
                    )}
                  </div>

                  {kycStatus === 'rejected' && activeProviderKyc?.rejectionReason && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
                      <strong>Reviewer feedback:</strong> {activeProviderKyc.rejectionReason}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                      <p className="text-slate-500">Category</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {activeProviderKyc?.providerDetails?.category ?? 'Food & Tiffin'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                      <p className="text-slate-500">Registration Number</p>
                      <p className="mt-1 font-mono font-semibold text-slate-900">
                        {activeProviderKyc?.providerDetails?.registrationNumber ?? 'UK-CH-14928310'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                      <p className="text-slate-500">Official Email</p>
                      <p className="mt-1 font-medium text-slate-900 truncate">
                        {activeProviderKyc?.providerDetails?.officialEmail ??
                          'ops@kensingtontiffin.co.uk'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                      <p className="text-slate-500">Phone / WhatsApp</p>
                      <p className="mt-1 font-mono font-medium text-slate-900">
                        {activeProviderKyc?.whatsapp ?? '+44 7700 900314'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-900">Uploaded Documents</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {(activeProviderKyc?.documents ?? []).map((doc) => (
                        <div
                          key={doc.id}
                          className="rounded-xl border border-slate-200 bg-white p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {doc.previewUrl ? (
                              <img
                                src={doc.previewUrl}
                                alt={doc.label}
                                className="h-10 w-12 rounded-lg object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <span className="flex h-10 w-12 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 shrink-0">
                                <FileText className="h-5 w-5" aria-hidden="true" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 truncate">
                                {doc.label}
                              </p>
                              <p className="text-[11px] font-mono text-slate-500 truncate">
                                {doc.fileName}
                              </p>
                            </div>
                          </div>
                          {doc.previewUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewDoc({
                                  label: doc.label,
                                  fileName: doc.fileName,
                                  url: doc.previewUrl!,
                                })
                              }
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer shrink-0"
                              aria-label={`Preview ${doc.label}`}
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => openOnboarding('provider')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-800 cursor-pointer whitespace-nowrap"
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Submit / Re-upload KYC Proofs</span>
                    </button>
                  </div>
                </section>
              </motion.div>
            )}

            {activeTab === 'billing' && (
              <motion.div
                key="billing"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                <div
                  className={`rounded-2xl border p-6 bg-white space-y-5 ${
                    !providerIsPro ? 'border-indigo-900 ring-1 ring-indigo-900/15' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Provider Free</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Standard corridor listing access</p>
                    </div>
                    {!providerIsPro && (
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
                    £0 <span className="text-sm font-normal text-slate-500">/ month</span>
                  </p>
                  <ul className="space-y-2.5 text-sm text-slate-600">
                    {[
                      'Up to 3 active corridor listings',
                      'Standard student lead unlock after 24h',
                      'Basic KYC review queue',
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => setProviderIsPro(false)}
                    disabled={!providerIsPro}
                    className="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                  >
                    {!providerIsPro ? 'Currently Active' : 'Switch to Free Preview'}
                  </button>
                </div>

                <div
                  className={`rounded-2xl border p-6 bg-[#0B1120] text-white space-y-5 ${
                    providerIsPro ? 'border-amber-400 shadow-[0_0_32px_-12px_rgba(245,158,11,0.45)]' : 'border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-white">Provider Pro</h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Instant access to verified student demand
                      </p>
                    </div>
                    {providerIsPro && (
                      <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-3xl font-bold text-white font-mono tabular-nums">
                    £39 <span className="text-sm font-normal text-slate-400">/ month</span>
                  </p>
                  <ul className="space-y-2.5 text-sm text-slate-200">
                    {[
                      'Instant unlock on all 24h Early Access student leads',
                      'Unlimited listings with priority placement',
                      'Official StudMate Verified passport stamp badge',
                      'Direct WhatsApp & CAS-verified inquiry screening',
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check
                          className="h-4 w-4 text-amber-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => setProviderIsPro(true)}
                    disabled={providerIsPro}
                    className="w-full rounded-xl bg-amber-400 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-60 cursor-pointer"
                  >
                    {providerIsPro ? 'Provider Pro Active' : 'Switch to Provider Pro Preview'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <nav
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white border-t border-indigo-100 grid grid-cols-5 px-1 py-1.5"
        aria-label="Provider mobile navigation"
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
                active ? 'text-indigo-900 bg-indigo-50' : 'text-slate-500'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      <AnimatePresence>
        {listingModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setListingModalOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleSaveListing}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {editingListing ? 'Edit Listing Details' : 'Add New Listing'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {editingListing
                      ? `Updating ${editingListing.ticketCode}`
                      : 'Submitted listings enter Admin Console → Listing Moderation first.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setListingModalOpen(false)}
                  className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Listing title *
                  </label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g., Weekly Jain Home-Style Tiffin Delivery"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Category
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as ListingCategory)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      value={formCity}
                      onChange={(e) => setFormCity(e.target.value)}
                      placeholder="Manchester / London"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Price *
                    </label>
                    <input
                      type="text"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      placeholder="e.g., £650 or £8.50"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Cadence
                    </label>
                    <input
                      type="text"
                      value={formCadence}
                      onChange={(e) => setFormCadence(e.target.value)}
                      placeholder="per month / per meal"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    />
                  </div>
                </div>

                {formError && <p className="text-xs font-medium text-rose-700">{formError}</p>}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setListingModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 cursor-pointer"
                >
                  {editingListing ? 'Save Changes' : 'Submit for Moderation'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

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
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-xl rounded-2xl overflow-hidden bg-white shadow-2xl border border-slate-200"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{previewDoc.label}</p>
                  <p className="text-xs font-mono text-slate-500">{previewDoc.fileName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <img
                src={previewDoc.url}
                alt={previewDoc.label}
                className="max-h-[70vh] w-full object-contain bg-slate-900"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
