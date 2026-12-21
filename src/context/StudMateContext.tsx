import { createContext, useContext, useEffect, useState, useMemo, type ReactNode } from 'react';
import {
  INITIAL_LISTINGS,
  INITIAL_KYC_SUBMISSIONS,
  INITIAL_ARRIVAL_TASKS,
  INITIAL_WORK_HOURS,
  INITIAL_STUDENT_LEADS,
  INITIAL_MANAGED_LISTINGS,
  INITIAL_PLATFORM_USERS,
  INITIAL_DISPUTES,
  INITIAL_MESSAGES,
  type AppMode,
  type ArrivalTask,
  type DisputeReport,
  type KycRole,
  type KycSubmission,
  type Listing,
  type ManagedListing,
  type MockMessageThread,
  type PlatformUser,
  type StudentLead,
  type WorkHourEntry,
} from '../data/mockData';

interface StudMateContextValue {
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;

  // Corridor selection shared across Public Home & Student Portal
  originCode: string;
  setOriginCode: (code: string) => void;
  destinationCode: string;
  setDestinationCode: (code: string) => void;

  // Membership toggles kept exclusively inside Student & Provider portals
  studentIsPro: boolean;
  setStudentIsPro: (pro: boolean) => void;
  providerIsPro: boolean;
  setProviderIsPro: (pro: boolean) => void;

  // Shared live clock for all 24h early-access countdowns
  elapsedSeconds: number;

  // Listings & bookmarks
  listings: Listing[];
  savedListingIds: string[];
  toggleSavedListing: (listingId: string) => void;
  verifyListingProvider: (listingId: string) => void;

  // KYC Submissions synced between Onboarding Wizard, Admin Console, Student Portal, and Provider Portal
  kycSubmissions: KycSubmission[];
  activeStudentId: string;
  activeProviderId: string;
  activeStudentKyc: KycSubmission | undefined;
  activeProviderKyc: KycSubmission | undefined;
  submitKyc: (submission: KycSubmission) => void;
  approveKyc: (id: string) => void;
  rejectKyc: (id: string, reason: string) => void;
  updateActiveStudentNeeds: (services: string[], extraDetails?: Partial<NonNullable<KycSubmission['studentDetails']>>) => void;

  // Student Portal state
  arrivalTasks: ArrivalTask[];
  toggleArrivalTask: (id: string) => void;
  workHours: WorkHourEntry[];
  addWorkHour: (day: string, employer: string, hours: number) => void;
  removeWorkHour: (id: string) => void;
  messageThreads: MockMessageThread[];
  sendMessageReply: (threadId: string, text: string) => void;

  // Provider Portal state
  studentLeads: StudentLead[];
  markLeadReplied: (id: string) => void;
  managedListings: ManagedListing[];
  addProviderListing: (listing: Omit<ManagedListing, 'id' | 'ticketCode' | 'status' | 'submittedAgo' | 'inquiriesCount' | 'earlyAccessHoursLeft'>) => void;
  toggleListingPause: (id: string) => void;
  updateProviderListing: (id: string, updates: Partial<ManagedListing>) => void;

  // Admin Console state
  approveListingModeration: (id: string) => void;
  rejectListingModeration: (id: string) => void;
  platformUsers: PlatformUser[];
  toggleUserPro: (id: string) => void;
  disputes: DisputeReport[];
  updateDisputeStatus: (id: string, status: DisputeReport['status']) => void;

  // Global Onboarding modal trigger
  onboardingModal: { open: boolean; role: KycRole };
  openOnboarding: (role?: KycRole) => void;
  closeOnboarding: () => void;

  // Toast feedback
  toast: string | null;
  showToast: (message: string) => void;
}

const StudMateContext = createContext<StudMateContextValue | null>(null);

export function StudMateProvider({ children }: { children: ReactNode }) {
  const [appMode, setAppMode] = useState<AppMode>('public');
  const [originCode, setOriginCode] = useState<string>('IN');
  const [destinationCode, setDestinationCode] = useState<string>('GB');

  const [studentIsPro, setStudentIsPro] = useState<boolean>(false);
  const [providerIsPro, setProviderIsPro] = useState<boolean>(false);

  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const [listings, setListings] = useState<Listing[]>(INITIAL_LISTINGS);
  const [savedListingIds, setSavedListingIds] = useState<string[]>(['lst-101', 'lst-102']);

  const [kycSubmissions, setKycSubmissions] = useState<KycSubmission[]>(INITIAL_KYC_SUBMISSIONS);
  const [activeStudentId, setActiveStudentId] = useState<string>('kyc-201');
  const [activeProviderId, setActiveProviderId] = useState<string>('kyc-202');

  const [arrivalTasks, setArrivalTasks] = useState<ArrivalTask[]>(INITIAL_ARRIVAL_TASKS);
  const [workHours, setWorkHours] = useState<WorkHourEntry[]>(INITIAL_WORK_HOURS);
  const [messageThreads, setMessageThreads] = useState<MockMessageThread[]>(INITIAL_MESSAGES);

  const [studentLeads, setStudentLeads] = useState<StudentLead[]>(INITIAL_STUDENT_LEADS);
  const [managedListings, setManagedListings] = useState<ManagedListing[]>(INITIAL_MANAGED_LISTINGS);

  const [platformUsers, setPlatformUsers] = useState<PlatformUser[]>(INITIAL_PLATFORM_USERS);
  const [disputes, setDisputes] = useState<DisputeReport[]>(INITIAL_DISPUTES);

  const [onboardingModal, setOnboardingModal] = useState<{ open: boolean; role: KycRole }>({
    open: false,
    role: 'student',
  });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3200);
  };

  const activeStudentKyc = useMemo(
    () =>
      kycSubmissions.find((s) => s.id === activeStudentId && s.role === 'student') ??
      kycSubmissions.find((s) => s.role === 'student'),
    [kycSubmissions, activeStudentId]
  );

  const activeProviderKyc = useMemo(
    () =>
      kycSubmissions.find((s) => s.id === activeProviderId && s.role === 'provider') ??
      kycSubmissions.find((s) => s.role === 'provider'),
    [kycSubmissions, activeProviderId]
  );

  const toggleSavedListing = (listingId: string) => {
    setSavedListingIds((prev) => {
      const exists = prev.includes(listingId);
      showToast(exists ? 'Removed from saved shortlist.' : 'Saved to My Requests & Saved.');
      return exists ? prev.filter((id) => id !== listingId) : [...prev, listingId];
    });
  };

  const verifyListingProvider = (listingId: string) => {
    setListings((prev) =>
      prev.map((item) =>
        item.id === listingId
          ? {
              ...item,
              provider: { ...item.provider, verified: true, verifiedDate: 'Dec 2026' },
            }
          : item
      )
    );
    showToast('Provider stamped VERIFIED.');
  };

  const submitKyc = (submission: KycSubmission) => {
    setKycSubmissions((prev) => [submission, ...prev]);
    if (submission.role === 'student') {
      setActiveStudentId(submission.id);
    } else {
      setActiveProviderId(submission.id);
    }

    setPlatformUsers((prev) => [
      {
        id: `usr-${submission.id}`,
        name: submission.displayName,
        email: submission.contactEmail ?? `${submission.displayName.toLowerCase().replace(/\s+/g, '.')}@studmate.org`,
        role: submission.role,
        city: submission.city,
        corridor: submission.corridor,
        kycStatus: 'pending',
        isPro: submission.role === 'student' ? studentIsPro : providerIsPro,
        joinedDate: 'Just now',
      },
      ...prev,
    ]);

    showToast(`KYC ${submission.referenceCode} queued in Admin Console.`);
  };

  const approveKyc = (id: string) => {
    const target = kycSubmissions.find((s) => s.id === id);
    setKycSubmissions((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: 'approved', isNew: false, reviewedAt: 'Approved · Just now' }
          : item
      )
    );
    if (target) {
      setPlatformUsers((prev) =>
        prev.map((u) => (u.name === target.displayName ? { ...u, kycStatus: 'approved' } : u))
      );
      showToast(`${target.displayName} stamped VERIFIED — synced live to their portal.`);
    }
  };

  const rejectKyc = (id: string, reason: string) => {
    const target = kycSubmissions.find((s) => s.id === id);
    setKycSubmissions((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'rejected',
              isNew: false,
              rejectionReason: reason,
              reviewedAt: 'Rejected · Just now',
            }
          : item
      )
    );
    if (target) {
      setPlatformUsers((prev) =>
        prev.map((u) => (u.name === target.displayName ? { ...u, kycStatus: 'rejected' } : u))
      );
      showToast(`${target.displayName} marked rejected with reason note.`);
    }
  };

  const updateActiveStudentNeeds = (
    services: string[],
    extraDetails?: Partial<NonNullable<KycSubmission['studentDetails']>>
  ) => {
    setKycSubmissions((prev) =>
      prev.map((item) =>
        item.id === (activeStudentKyc?.id ?? activeStudentId) && item.studentDetails
          ? {
              ...item,
              studentDetails: {
                ...item.studentDetails,
                ...extraDetails,
                selectedServices: services,
              },
            }
          : item
      )
    );
    showToast('Updated your active relocation needs.');
  };

  const toggleArrivalTask = (id: string) => {
    setArrivalTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const addWorkHour = (day: string, employer: string, hours: number) => {
    setWorkHours((prev) => [
      ...prev,
      { id: `wh-${Date.now()}`, day, employer: employer.trim() || 'Campus Shift', hours },
    ]);
    showToast(`Logged ${hours} hrs on ${day}.`);
  };

  const removeWorkHour = (id: string) => {
    setWorkHours((prev) => prev.filter((e) => e.id !== id));
  };

  const sendMessageReply = (threadId: string, text: string) => {
    if (!text.trim()) return;
    setMessageThreads((prev) =>
      prev.map((th) =>
        th.id === threadId
          ? {
              ...th,
              unread: false,
              messages: [
                ...th.messages,
                { id: `m-${Date.now()}`, sender: 'me', text: text.trim(), time: 'Just now' },
              ],
            }
          : th
      )
    );
  };

  const markLeadReplied = (id: string) => {
    setStudentLeads((prev) =>
      prev.map((lead) => (lead.id === id ? { ...lead, status: 'replied' } : lead))
    );
    showToast('Response sent to student lead.');
  };

  const addProviderListing = (
    payload: Omit<
      ManagedListing,
      'id' | 'ticketCode' | 'status' | 'submittedAgo' | 'inquiriesCount' | 'earlyAccessHoursLeft'
    >
  ) => {
    const code = `SM-${payload.city.slice(0, 3).toUpperCase()}-${Math.floor(500 + Math.random() * 400)}`;
    const newItem: ManagedListing = {
      ...payload,
      id: `ml-${Date.now()}`,
      ticketCode: code,
      status: 'pending_approval',
      submittedAgo: 'Just now',
      inquiriesCount: 0,
      earlyAccessHoursLeft: 24,
    };
    setManagedListings((prev) => [newItem, ...prev]);
    showToast(`${code} submitted to Admin Console → Listing Moderation.`);
  };

  const toggleListingPause = (id: string) => {
    setManagedListings((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus = item.status === 'live' ? 'paused' : 'live';
        showToast(`${item.ticketCode} marked ${nextStatus}.`);
        return { ...item, status: nextStatus };
      })
    );
  };

  const updateProviderListing = (id: string, updates: Partial<ManagedListing>) => {
    setManagedListings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
    showToast('Listing details updated.');
  };

  const approveListingModeration = (id: string) => {
    setManagedListings((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: 'live', earlyAccessHoursLeft: 24 }
          : item
      )
    );
    showToast('Listing approved — 24h Early Access clock started.');
  };

  const rejectListingModeration = (id: string) => {
    setManagedListings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'rejected' } : item))
    );
    showToast('Listing rejected in moderation.');
  };

  const toggleUserPro = (id: string) => {
    setPlatformUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        const nextPro = !u.isPro;
        // Also mirror active demo user's portal toggle if matching name
        if (activeStudentKyc && u.name === activeStudentKyc.displayName) {
          setStudentIsPro(nextPro);
        }
        if (activeProviderKyc && u.name === activeProviderKyc.displayName) {
          setProviderIsPro(nextPro);
        }
        showToast(`${u.name} switched to ${nextPro ? 'Pro' : 'Free'}.`);
        return { ...u, isPro: nextPro };
      })
    );
  };

  const updateDisputeStatus = (id: string, status: DisputeReport['status']) => {
    setDisputes((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status } : d))
    );
    showToast(`Dispute updated to ${status}.`);
  };

  return (
    <StudMateContext.Provider
      value={{
        appMode,
        setAppMode,
        originCode,
        setOriginCode,
        destinationCode,
        setDestinationCode,
        studentIsPro,
        setStudentIsPro,
        providerIsPro,
        setProviderIsPro,
        elapsedSeconds,
        listings,
        savedListingIds,
        toggleSavedListing,
        verifyListingProvider,
        kycSubmissions,
        activeStudentId,
        activeProviderId,
        activeStudentKyc,
        activeProviderKyc,
        submitKyc,
        approveKyc,
        rejectKyc,
        updateActiveStudentNeeds,
        arrivalTasks,
        toggleArrivalTask,
        workHours,
        addWorkHour,
        removeWorkHour,
        messageThreads,
        sendMessageReply,
        studentLeads,
        markLeadReplied,
        managedListings,
        addProviderListing,
        toggleListingPause,
        updateProviderListing,
        approveListingModeration,
        rejectListingModeration,
        platformUsers,
        toggleUserPro,
        disputes,
        updateDisputeStatus,
        onboardingModal,
        openOnboarding: (role = 'student') => setOnboardingModal({ open: true, role }),
        closeOnboarding: () => setOnboardingModal((prev) => ({ ...prev, open: false })),
        toast,
        showToast,
      }}
    >
      {children}
    </StudMateContext.Provider>
  );
}

export function useStudMate() {
  const ctx = useContext(StudMateContext);
  if (!ctx) throw new Error('useStudMate must be used inside StudMateProvider');
  return ctx;
}
