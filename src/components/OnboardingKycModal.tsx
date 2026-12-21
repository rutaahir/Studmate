import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  GraduationCap,
  Building2,
  ArrowRight,
  ArrowLeft,
  UploadCloud,
  FileText,
  Lock,
  CheckCircle2,
  ShieldAlert,
  Trash2,
  Paperclip,
  ShieldCheck,
  Home,
  UtensilsCrossed,
  Clock,
  Briefcase,
  PlaneLanding,
  ShoppingBag,
  Users,
} from 'lucide-react';
import {
  PROVIDER_CATEGORY_PROOF_MAP,
  STUDENT_SERVICE_OPTIONS,
  type KycDocumentItem,
  type KycRole,
  type KycSubmission,
} from '../data/mockData';
import { FlightPathLoader } from './FlightPathLoader';

interface OnboardingKycModalProps {
  open: boolean;
  initialRole?: KycRole;
  defaultFromCode: string;
  defaultToCode: string;
  defaultCorridor: string;
  onClose: () => void;
  onSubmitSubmission: (submission: KycSubmission) => void;
  onSwitchToAdminDesk: () => void;
}

const PROVIDER_CATEGORIES = Object.keys(PROVIDER_CATEGORY_PROOF_MAP);
const FOOD_PREFS: ('Veg' | 'Jain' | 'Halal' | 'Vegan' | 'Non-Veg')[] = [
  'Veg',
  'Jain',
  'Halal',
  'Vegan',
  'Non-Veg',
];
const MEAL_PLANS: ('Lunch' | 'Dinner' | 'Both')[] = ['Lunch', 'Dinner', 'Both'];
const ROOM_TYPES: ('Private' | 'Shared' | 'Studio')[] = ['Private', 'Shared', 'Studio'];
const PT_AVAILABILITIES: ('Up to 20 hrs/wk' | 'Flexible')[] = ['Up to 20 hrs/wk', 'Flexible'];
const PT_ROLES: ('Cafe' | 'Retail' | 'Warehouse' | 'Tutoring' | 'On-campus')[] = [
  'Cafe',
  'Retail',
  'Warehouse',
  'Tutoring',
  'On-campus',
];

const SERVICE_ICONS: Record<string, typeof Home> = {
  'PG & Housing': Home,
  'Food & Tiffin': UtensilsCrossed,
  'Part-Time Jobs': Clock,
  'Full-Time Jobs': Briefcase,
  'Airport Pickup': PlaneLanding,
  'College Finder': GraduationCap,
  'Buy / Sell Essentials': ShoppingBag,
  'Mentor Buddy': Users,
};

const SAMPLE_THUMBNAILS: Record<string, string> = {
  'PG & Housing': '/src/assets/images/listing_manchester_en_suite_1797834664439.jpg',
  'Food & Tiffin': '/src/assets/images/listing_indian_tiffin_1797834665131.jpg',
  'Part-Time Jobs': '/src/assets/images/listing_cafe_barista_1797834665302.jpg',
  'Full-Time Jobs': '/src/assets/images/listing_london_graduate_office_1797834663957.jpg',
  'Airport Pickup': '/src/assets/images/listing_airport_pickup_1797834667277.jpg',
};

interface UploadedSlot {
  fileName: string;
  fileSize: string;
  fileType: 'image' | 'pdf';
  previewUrl?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function OnboardingKycModal({
  open,
  initialRole = 'student',
  defaultFromCode,
  defaultToCode,
  defaultCorridor,
  onClose,
  onSubmitSubmission,
  onSwitchToAdminDesk,
}: OnboardingKycModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submittingPhase, setSubmittingPhase] = useState<'sending' | 'tracker'>('sending');
  const [role, setRole] = useState<KycRole>(initialRole);
  const [error, setError] = useState('');
  const [createdSubmission, setCreatedSubmission] = useState<KycSubmission | null>(null);

  // Student CORE profile fields (always required)
  const [sName, setSName] = useState('');
  const [sNationality, setSNationality] = useState('Indian');
  const [sDestCountry, setSDestCountry] = useState('United Kingdom');
  const [sDestCity, setSDestCity] = useState('Manchester');
  const [sUniversity, setSUniversity] = useState('');
  const [sCourse, setSCourse] = useState('');
  const [sWhatsapp, setSWhatsapp] = useState('');

  // Progressive Profiling: Selected services & conditional sub-fields
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  // PG & Housing conditional fields
  const [hBudget, setHBudget] = useState('');
  const [hRoomType, setHRoomType] = useState<'Private' | 'Shared' | 'Studio'>('Private');
  const [hMoveIn, setHMoveIn] = useState('');

  // Food & Tiffin conditional fields
  const [fPref, setFPref] = useState<'Veg' | 'Jain' | 'Halal' | 'Vegan' | 'Non-Veg'>('Veg');
  const [fMealPlan, setFMealPlan] = useState<'Lunch' | 'Dinner' | 'Both'>('Both');

  // Part-Time Jobs conditional fields
  const [ptAvailability, setPtAvailability] = useState<'Up to 20 hrs/wk' | 'Flexible'>(
    'Up to 20 hrs/wk'
  );
  const [ptRole, setPtRole] = useState<'Cafe' | 'Retail' | 'Warehouse' | 'Tutoring' | 'On-campus'>(
    'Cafe'
  );

  // Full-Time Jobs conditional fields
  const [ftTargetRole, setFtTargetRole] = useState('');
  const [ftPswWindow, setFtPswWindow] = useState('');

  // Airport Pickup conditional fields
  const [apAirport, setApAirport] = useState('');
  const [apDate, setApDate] = useState('');

  // College Finder conditional fields
  const [cfQualification, setCfQualification] = useState('');
  const [cfBudgetIntake, setCfBudgetIntake] = useState('');

  // Provider form fields
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<string>('PG & Housing');
  const [pCity, setPCity] = useState('Manchester');
  const [pRegNo, setPRegNo] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pPhone, setPPhone] = useState('');

  // Upload slots keyed by slot id
  const [uploads, setUploads] = useState<Record<string, UploadedSlot>>({});
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (open) {
      setRole(initialRole);
      setStep(1);
      setSubmittingPhase('sending');
      setError('');
      setCreatedSubmission(null);
      setUploads({});
    }
  }, [open, initialRole]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const toggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((item) => item !== service) : [...prev, service]
    );
  };

  const hasService = (service: string) => selectedServices.includes(service);

  const categoryProof =
    PROVIDER_CATEGORY_PROOF_MAP[pCategory] ?? PROVIDER_CATEGORY_PROOF_MAP['PG & Housing'];

  const docSlots =
    role === 'student'
      ? [
          {
            id: 'passport',
            label: 'Passport Front / Back',
            hint: 'Clear photo or PDF showing full name & MRZ strip',
            required: true,
          },
          {
            id: 'offer',
            label: 'University Offer Letter / CAS',
            hint: 'Unconditional offer or CAS confirmation document',
            required: true,
          },
          {
            id: 'visa',
            label: 'Student Visa / BRP (Optional Badge Upgrade)',
            hint: 'Unlocks Priority Student Verification badge faster',
            required: false,
          },
        ]
      : [
          {
            id: 'gov-id',
            label: 'Government Photo ID',
            hint: 'Passport or driving licence of authorised signatory',
            required: true,
          },
          {
            id: 'biz-license',
            label: 'Business / Tax License',
            hint: 'Companies House certificate, VAT letter, or UTR proof',
            required: true,
          },
          {
            id: 'cat-proof',
            label: categoryProof.label,
            hint: categoryProof.hint,
            required: true,
          },
        ];

  const handleFileSelected = (slotId: string, file: File | undefined) => {
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    if (isImage) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploads((prev) => ({
          ...prev,
          [slotId]: {
            fileName: file.name,
            fileSize: formatBytes(file.size),
            fileType: 'image',
            previewUrl: typeof reader.result === 'string' ? reader.result : undefined,
          },
        }));
      };
      reader.readAsDataURL(file);
    } else {
      setUploads((prev) => ({
        ...prev,
        [slotId]: {
          fileName: file.name,
          fileSize: formatBytes(file.size),
          fileType: 'pdf',
        },
      }));
    }
    setError('');
  };

  const attachSampleProof = (slotId: string, slotLabel: string) => {
    const useImg = slotId === 'cat-proof' || slotId === 'visa' || slotId === 'passport';
    const previewUrl =
      slotId === 'cat-proof'
        ? SAMPLE_THUMBNAILS[pCategory] ??
          '/src/assets/images/listing_manchester_en_suite_1797834664439.jpg'
        : slotId === 'visa'
        ? '/src/assets/images/listing_london_graduate_office_1797834663957.jpg'
        : undefined;

    setUploads((prev) => ({
      ...prev,
      [slotId]: {
        fileName: `${slotLabel.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.${
          previewUrl ? 'jpg' : 'pdf'
        }`,
        fileSize: useImg ? '1.1 MB' : '840 KB',
        fileType: previewUrl ? 'image' : 'pdf',
        previewUrl,
      },
    }));
    setError('');
  };

  const removeUpload = (slotId: string) => {
    setUploads((prev) => {
      const next = { ...prev };
      delete next[slotId];
      return next;
    });
  };

  const handleNextFromStep2 = () => {
    if (role === 'student') {
      if (
        !sName.trim() ||
        !sNationality.trim() ||
        !sDestCity.trim() ||
        !sUniversity.trim() ||
        !sCourse.trim() ||
        !sWhatsapp.trim()
      ) {
        setError(
          'Please complete all core profile fields: name, nationality, destination city, university, course & intake, and WhatsApp.'
        );
        return;
      }
    } else {
      if (
        !pName.trim() ||
        !pCity.trim() ||
        !pRegNo.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pEmail.trim()) ||
        !pPhone.trim()
      ) {
        setError('Please fill in all provider details with a valid official email address.');
        return;
      }
    }
    setError('');
    setStep(3);
  };

  const handleSubmitVerification = () => {
    const missingRequired = docSlots.filter((s) => s.required && !uploads[s.id]);
    if (missingRequired.length > 0) {
      setError(`Please upload required document: ${missingRequired[0].label}.`);
      return;
    }

    setError('');
    setStep(4);
    setSubmittingPhase('sending');

    const documents: KycDocumentItem[] = docSlots
      .filter((s) => Boolean(uploads[s.id]))
      .map((s) => ({
        id: `${s.id}-${Date.now()}`,
        label: s.label,
        required: s.required,
        fileName: uploads[s.id].fileName,
        fileSize: uploads[s.id].fileSize,
        fileType: uploads[s.id].fileType,
        previewUrl: uploads[s.id].previewUrl,
      }));

    const refNum = Math.floor(420 + Math.random() * 540);
    const submission: KycSubmission =
      role === 'student'
        ? {
            id: `kyc-${Date.now()}`,
            referenceCode: `KYC-2026-${refNum}`,
            role: 'student',
            status: 'pending',
            submittedAt: 'Just now',
            isNew: true,
            displayName: sName.trim(),
            corridor: `${sNationality.trim()} → ${sDestCountry.trim()}`,
            fromCode: defaultFromCode,
            toCode: defaultToCode,
            city: sDestCity.trim(),
            whatsapp: sWhatsapp.trim(),
            studentDetails: {
              nationality: sNationality.trim(),
              destinationCountry: sDestCountry.trim(),
              university: sUniversity.trim(),
              courseAndIntake: sCourse.trim(),
              selectedServices: [...selectedServices],
              ...(hasService('PG & Housing')
                ? {
                    housing: {
                      monthlyBudget: hBudget.trim() || undefined,
                      roomType: hRoomType,
                      moveInDate: hMoveIn || undefined,
                    },
                  }
                : {}),
              ...(hasService('Food & Tiffin')
                ? {
                    food: {
                      preference: fPref,
                      mealPlan: fMealPlan,
                    },
                  }
                : {}),
              ...(hasService('Part-Time Jobs')
                ? {
                    partTime: {
                      availability: ptAvailability,
                      preferredRole: ptRole,
                    },
                  }
                : {}),
              ...(hasService('Full-Time Jobs') && (ftTargetRole.trim() || ftPswWindow.trim())
                ? {
                    fullTime: {
                      targetRole: ftTargetRole.trim() || undefined,
                      pswWindow: ftPswWindow.trim() || undefined,
                    },
                  }
                : {}),
              ...(hasService('Airport Pickup') && (apAirport.trim() || apDate)
                ? {
                    pickup: {
                      arrivalAirport: apAirport.trim() || undefined,
                      arrivalDate: apDate || undefined,
                    },
                  }
                : {}),
              ...(hasService('College Finder') &&
              (cfQualification.trim() || cfBudgetIntake.trim())
                ? {
                    college: {
                      currentQualification: cfQualification.trim() || undefined,
                      budgetOrIntake: cfBudgetIntake.trim() || undefined,
                    },
                  }
                : {}),
            },
            documents,
          }
        : {
            id: `kyc-${Date.now()}`,
            referenceCode: `KYC-2026-${refNum}`,
            role: 'provider',
            status: 'pending',
            submittedAt: 'Just now',
            isNew: true,
            displayName: pName.trim(),
            corridor: defaultCorridor,
            fromCode: defaultFromCode,
            toCode: defaultToCode,
            city: pCity.trim(),
            contactEmail: pEmail.trim(),
            whatsapp: pPhone.trim(),
            providerDetails: {
              category: pCategory,
              registrationNumber: pRegNo.trim(),
              officialEmail: pEmail.trim(),
            },
            documents,
          };

    window.setTimeout(() => {
      setCreatedSubmission(submission);
      onSubmitSubmission(submission);
      setSubmittingPhase('tracker');
    }, 2400);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kyc-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#040812]/78 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            {/* Dark Midnight Navy Header Strip */}
            <div className="sticky top-0 z-20 hero-midnight-grid px-6 py-5 border-b border-white/10 text-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-sky-300">
                    Step {step} of 4 · StudMate Verification Onboarding
                  </p>
                  <h2 id="kyc-modal-title" className="mt-1 text-xl font-bold tracking-tight">
                    {step === 1 && 'Choose your account type'}
                    {step === 2 &&
                      (role === 'student'
                        ? 'Student relocation profile'
                        : 'Provider & business profile')}
                    {step === 3 && 'Legal & identity verification'}
                    {step === 4 &&
                      (submittingPhase === 'sending'
                        ? 'Submitting encrypted proofs'
                        : 'Verification tracker')}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close onboarding wizard"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-slate-200 hover:bg-white/20 cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Step Progress Bar */}
              <div className="mt-4 grid grid-cols-4 gap-2" aria-hidden="true">
                {[1, 2, 3, 4].map((num) => (
                  <div
                    key={num}
                    className={`h-1.5 rounded-full transition-colors duration-300 ${
                      num < step
                        ? 'bg-emerald-400'
                        : num === step
                        ? 'bg-blue-400'
                        : 'bg-white/15'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="p-6 sm:p-7">
              <AnimatePresence mode="wait">
                {/* STEP 1: ROLE SELECTION */}
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    <p className="text-sm text-slate-600">
                      Every student and provider clears one neutral verification flow before direct
                      contact details unlock.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setRole('student')}
                        className={`rounded-2xl border-2 p-5 text-left transition-all cursor-pointer ${
                          role === 'student'
                            ? 'border-blue-600 bg-blue-50/70 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                              role === 'student'
                                ? 'bg-blue-900 text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            <GraduationCap className="h-5 w-5" aria-hidden="true" />
                          </span>
                          {role === 'student' && (
                            <CheckCircle2 className="h-5 w-5 text-blue-700" aria-hidden="true" />
                          )}
                        </div>
                        <h3 className="mt-4 text-base font-bold text-slate-900">
                          International Student
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          Relocating for study. Access verified housing, home-style tiffins,
                          visa-safe part-time jobs, and arrival pickup.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRole('provider')}
                        className={`rounded-2xl border-2 p-5 text-left transition-all cursor-pointer ${
                          role === 'provider'
                            ? 'border-emerald-600 bg-emerald-50/70 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                              role === 'provider'
                                ? 'bg-emerald-700 text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            <Building2 className="h-5 w-5" aria-hidden="true" />
                          </span>
                          {role === 'provider' && (
                            <CheckCircle2
                              className="h-5 w-5 text-emerald-700"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <h3 className="mt-4 text-base font-bold text-slate-900">
                          Verified Provider / Recruiter / Landlord
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          Offering rooms, tiffins, jobs, pickup, or essentials to pre-screened
                          incoming students with zero broker noise.
                        </p>
                      </button>
                    </div>

                    <div className="flex items-center justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#0b1120] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 transition-colors cursor-pointer"
                      >
                        <span>Continue to Profile Details</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 2: DYNAMIC PROFILE DETAILS WITH PROGRESSIVE PROFILING */}
                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    {role === 'student' ? (
                      <>
                        {/* Core Minimal Required Fields */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Full legal name *
                            </label>
                            <input
                              type="text"
                              value={sName}
                              onChange={(e) => setSName(e.target.value)}
                              placeholder="Aarav Mehta"
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Nationality *
                            </label>
                            <input
                              type="text"
                              value={sNationality}
                              onChange={(e) => setSNationality(e.target.value)}
                              placeholder="Indian"
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Destination country *
                            </label>
                            <select
                              value={sDestCountry}
                              onChange={(e) => setSDestCountry(e.target.value)}
                              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                            >
                              <option>United Kingdom</option>
                              <option>Canada</option>
                              <option>Australia</option>
                              <option>Germany</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Destination city *
                            </label>
                            <input
                              type="text"
                              value={sDestCity}
                              onChange={(e) => setSDestCity(e.target.value)}
                              placeholder="Manchester"
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              University *
                            </label>
                            <input
                              type="text"
                              value={sUniversity}
                              onChange={(e) => setSUniversity(e.target.value)}
                              placeholder="University of Manchester"
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Course & intake *
                            </label>
                            <input
                              type="text"
                              value={sCourse}
                              onChange={(e) => setSCourse(e.target.value)}
                              placeholder="MSc Computer Science · Jan 2027"
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              WhatsApp number *
                            </label>
                            <input
                              type="tel"
                              value={sWhatsapp}
                              onChange={(e) => setSWhatsapp(e.target.value)}
                              placeholder="+91 98250 12345"
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                            />
                          </div>
                        </div>

                        {/* Progressive Profiling Multi-Select */}
                        <div className="border-t border-slate-200 pt-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-slate-900">
                              What do you need help with right now?
                            </h3>
                            {selectedServices.length > 0 && (
                              <span className="font-mono text-xs font-semibold text-blue-800">
                                {selectedServices.length} selected
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            You can always add more services later from your dashboard — we&apos;ll
                            only ask for details you need right now.
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            {STUDENT_SERVICE_OPTIONS.map((service) => {
                              const Icon = SERVICE_ICONS[service] ?? Home;
                              const active = hasService(service);
                              return (
                                <button
                                  key={service}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => toggleService(service)}
                                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                                    active
                                      ? 'bg-[#0b1120] text-white border-[#0b1120] shadow-xs'
                                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-400 hover:bg-blue-50/50'
                                  }`}
                                >
                                  <Icon
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      active ? 'text-emerald-400' : 'text-slate-500'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span>{service}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Conditional Preference Sub-Sections (AnimatePresence) */}
                        <div className="space-y-3">
                          <AnimatePresence initial={false}>
                            {hasService('PG & Housing') && (
                              <motion.div
                                key="cond-housing"
                                initial={{ opacity: 0, y: -8, height: 0 }}
                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                exit={{ opacity: 0, y: -8, height: 0 }}
                                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="rounded-xl border border-blue-200 bg-blue-50/45 p-4 space-y-3">
                                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-950">
                                    <Home className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                                    <span>PG & Housing preferences</span>
                                  </p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                      <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Monthly housing budget
                                      </label>
                                      <input
                                        type="text"
                                        value={hBudget}
                                        onChange={(e) => setHBudget(e.target.value)}
                                        placeholder="£650 / mo"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Move-in date
                                      </label>
                                      <input
                                        type="date"
                                        value={hMoveIn}
                                        onChange={(e) => setHMoveIn(e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                                      />
                                    </div>
                                  </div>
                                  <div>
                                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                                      Room type
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                      {ROOM_TYPES.map((rt) => (
                                        <button
                                          key={rt}
                                          type="button"
                                          onClick={() => setHRoomType(rt)}
                                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                            hRoomType === rt
                                              ? 'bg-blue-900 text-white'
                                              : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-400'
                                          }`}
                                        >
                                          {rt}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}

                            {hasService('Food & Tiffin') && (
                              <motion.div
                                key="cond-food"
                                initial={{ opacity: 0, y: -8, height: 0 }}
                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                exit={{ opacity: 0, y: -8, height: 0 }}
                                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="rounded-xl border border-emerald-200 bg-emerald-50/45 p-4 space-y-3">
                                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-950">
                                    <UtensilsCrossed
                                      className="h-3.5 w-3.5 text-emerald-700"
                                      aria-hidden="true"
                                    />
                                    <span>Food & Tiffin preferences</span>
                                  </p>
                                  <div>
                                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                                      Food preference
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                      {FOOD_PREFS.map((pref) => (
                                        <button
                                          key={pref}
                                          type="button"
                                          onClick={() => setFPref(pref)}
                                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                            fPref === pref
                                              ? 'bg-emerald-700 text-white'
                                              : 'bg-white border border-slate-200 text-slate-700 hover:border-emerald-400'
                                          }`}
                                        >
                                          {pref}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                  <div>
                                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                                      Meal plan
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                      {MEAL_PLANS.map((plan) => (
                                        <button
                                          key={plan}
                                          type="button"
                                          onClick={() => setFMealPlan(plan)}
                                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                            fMealPlan === plan
                                              ? 'bg-emerald-700 text-white'
                                              : 'bg-white border border-slate-200 text-slate-700 hover:border-emerald-400'
                                          }`}
                                        >
                                          {plan}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}

                            {hasService('Part-Time Jobs') && (
                              <motion.div
                                key="cond-part-time"
                                initial={{ opacity: 0, y: -8, height: 0 }}
                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                exit={{ opacity: 0, y: -8, height: 0 }}
                                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-3">
                                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-950">
                                    <Clock
                                      className="h-3.5 w-3.5 text-amber-700"
                                      aria-hidden="true"
                                    />
                                    <span>Part-Time Jobs preferences</span>
                                  </p>
                                  <div>
                                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                                      Weekly availability
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                      {PT_AVAILABILITIES.map((av) => (
                                        <button
                                          key={av}
                                          type="button"
                                          onClick={() => setPtAvailability(av)}
                                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                            ptAvailability === av
                                              ? 'bg-amber-600 text-white'
                                              : 'bg-white border border-slate-200 text-slate-700 hover:border-amber-400'
                                          }`}
                                        >
                                          {av}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                  <div>
                                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                                      Preferred role
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                      {PT_ROLES.map((r) => (
                                        <button
                                          key={r}
                                          type="button"
                                          onClick={() => setPtRole(r)}
                                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                            ptRole === r
                                              ? 'bg-amber-600 text-white'
                                              : 'bg-white border border-slate-200 text-slate-700 hover:border-amber-400'
                                          }`}
                                        >
                                          {r}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}

                            {hasService('Full-Time Jobs') && (
                              <motion.div
                                key="cond-full-time"
                                initial={{ opacity: 0, y: -8, height: 0 }}
                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                exit={{ opacity: 0, y: -8, height: 0 }}
                                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="rounded-xl border border-indigo-200 bg-indigo-50/45 p-4 space-y-3">
                                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-950">
                                    <Briefcase
                                      className="h-3.5 w-3.5 text-indigo-700"
                                      aria-hidden="true"
                                    />
                                    <span>Full-Time Jobs preferences</span>
                                  </p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                      <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Target role / field
                                      </label>
                                      <input
                                        type="text"
                                        value={ftTargetRole}
                                        onChange={(e) => setFtTargetRole(e.target.value)}
                                        placeholder="Product Analyst / FinTech"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Expected graduation / PSW window
                                      </label>
                                      <input
                                        type="text"
                                        value={ftPswWindow}
                                        onChange={(e) => setFtPswWindow(e.target.value)}
                                        placeholder="Sep 2027 (2-yr Graduate Route)"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
                                      />
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}

                            {hasService('Airport Pickup') && (
                              <motion.div
                                key="cond-pickup"
                                initial={{ opacity: 0, y: -8, height: 0 }}
                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                exit={{ opacity: 0, y: -8, height: 0 }}
                                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4 space-y-3">
                                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-950">
                                    <PlaneLanding
                                      className="h-3.5 w-3.5 text-sky-700"
                                      aria-hidden="true"
                                    />
                                    <span>Airport Pickup preferences</span>
                                  </p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                      <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Arrival airport
                                      </label>
                                      <input
                                        type="text"
                                        value={apAirport}
                                        onChange={(e) => setApAirport(e.target.value)}
                                        placeholder="MAN / LHR Terminal 2"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-700 focus:outline-none"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Expected arrival date
                                      </label>
                                      <input
                                        type="date"
                                        value={apDate}
                                        onChange={(e) => setApDate(e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-700 focus:outline-none"
                                      />
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}

                            {hasService('College Finder') && (
                              <motion.div
                                key="cond-college"
                                initial={{ opacity: 0, y: -8, height: 0 }}
                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                exit={{ opacity: 0, y: -8, height: 0 }}
                                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="rounded-xl border border-slate-300 bg-slate-50 p-4 space-y-3">
                                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                                    <GraduationCap
                                      className="h-3.5 w-3.5 text-blue-900"
                                      aria-hidden="true"
                                    />
                                    <span>College Finder preferences</span>
                                  </p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                      <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Current qualification
                                      </label>
                                      <input
                                        type="text"
                                        value={cfQualification}
                                        onChange={(e) => setCfQualification(e.target.value)}
                                        placeholder="B.Tech CS (8.4 CGPA)"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Preferred budget / intake
                                      </label>
                                      <input
                                        type="text"
                                        value={cfBudgetIntake}
                                        onChange={(e) => setCfBudgetIntake(e.target.value)}
                                        placeholder="£18k–£24k · Sep 2027"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                                      />
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Business / individual name *
                          </label>
                          <input
                            type="text"
                            value={pName}
                            onChange={(e) => setPName(e.target.value)}
                            placeholder="Harbourfront Student Homes Ltd"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Provider category
                          </label>
                          <select
                            value={pCategory}
                            onChange={(e) => setPCategory(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                          >
                            {PROVIDER_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            City of operation *
                          </label>
                          <input
                            type="text"
                            value={pCity}
                            onChange={(e) => setPCity(e.target.value)}
                            placeholder="Manchester"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Registration / licence number *
                          </label>
                          <input
                            type="text"
                            value={pRegNo}
                            onChange={(e) => setPRegNo(e.target.value)}
                            placeholder="UK-CH-14908211"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Official email *
                          </label>
                          <input
                            type="email"
                            value={pEmail}
                            onChange={(e) => setPEmail(e.target.value)}
                            placeholder="desk@company.co.uk"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Phone / WhatsApp *
                          </label>
                          <input
                            type="tel"
                            value={pPhone}
                            onChange={(e) => setPPhone(e.target.value)}
                            placeholder="+44 7700 900412"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                          />
                        </div>
                      </div>
                    )}

                    {error && (
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{error}</span>
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setError('');
                          setStep(1);
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleNextFromStep2}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#0b1120] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 transition-colors cursor-pointer"
                      >
                        <span>Continue to Document Upload</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3: STRICTLY LEGAL & IDENTITY DOCUMENTS */}
                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs font-semibold text-emerald-900">
                      <Lock className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                      <span>
                        Private & Encrypted — Only visible to StudMate Verification Team
                      </span>
                    </div>

                    <div className="space-y-3">
                      {docSlots.map((slot) => {
                        const file = uploads[slot.id];
                        const isOver = dragOverSlot === slot.id;
                        return (
                          <div
                            key={slot.id}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDragOverSlot(slot.id);
                            }}
                            onDragLeave={() => setDragOverSlot(null)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setDragOverSlot(null);
                              handleFileSelected(slot.id, e.dataTransfer.files?.[0]);
                            }}
                            className={`rounded-xl border border-dashed p-4 transition-colors ${
                              file
                                ? 'border-emerald-400 bg-emerald-50/40'
                                : isOver
                                ? 'border-blue-600 bg-blue-50'
                                : 'border-slate-300 bg-slate-50/60 hover:border-blue-400'
                            }`}
                          >
                            <input
                              ref={(el) => {
                                fileInputRefs.current[slot.id] = el;
                              }}
                              type="file"
                              accept="image/*,.pdf"
                              className="hidden"
                              onChange={(e) => handleFileSelected(slot.id, e.target.files?.[0])}
                            />

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-start gap-3 min-w-0">
                                {file?.previewUrl ? (
                                  <img
                                    src={file.previewUrl}
                                    alt={slot.label}
                                    className="h-12 w-14 rounded-lg object-cover border border-slate-200 shrink-0"
                                  />
                                ) : (
                                  <span
                                    className={`flex h-10 w-10 items-center justify-center rounded-lg shrink-0 ${
                                      file
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-white border border-slate-200 text-slate-600'
                                    }`}
                                  >
                                    {file ? (
                                      <FileText className="h-4 w-4" aria-hidden="true" />
                                    ) : (
                                      <UploadCloud className="h-4 w-4" aria-hidden="true" />
                                    )}
                                  </span>
                                )}
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-slate-900">
                                    {slot.label}{' '}
                                    {slot.required ? (
                                      <span className="text-xs font-medium text-amber-700">
                                        * Required
                                      </span>
                                    ) : (
                                      <span className="text-xs font-normal text-slate-500">
                                        (Optional)
                                      </span>
                                    )}
                                  </p>
                                  {file ? (
                                    <p className="mt-0.5 text-xs text-emerald-800 truncate font-mono">
                                      {file.fileName} · {file.fileSize}
                                    </p>
                                  ) : (
                                    <p className="mt-0.5 text-xs text-slate-500">{slot.hint}</p>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {file ? (
                                  <button
                                    type="button"
                                    onClick={() => removeUpload(slot.id)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 hover:border-red-200 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Remove</span>
                                  </button>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => fileInputRefs.current[slot.id]?.click()}
                                      className="rounded-lg bg-white border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-blue-700 cursor-pointer whitespace-nowrap"
                                    >
                                      Upload File
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => attachSampleProof(slot.id, slot.label)}
                                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-100 cursor-pointer whitespace-nowrap"
                                    >
                                      <Paperclip className="h-3 w-3" aria-hidden="true" />
                                      <span>Attach sample</span>
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {error && (
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{error}</span>
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setError('');
                          setStep(2);
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleSubmitVerification}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 shadow-sm transition-colors cursor-pointer"
                      >
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        <span>Submit for Verification</span>
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 4: ANIMATED FLIGHT LOADER -> PENDING VERIFICATION TRACKER */}
                {step === 4 && (
                  <motion.div
                    key="step-4"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="py-2"
                  >
                    {submittingPhase === 'sending' ? (
                      <div className="rounded-2xl hero-midnight-grid p-8 text-white">
                        <FlightPathLoader
                          fromCode={defaultFromCode}
                          toCode={defaultToCode}
                          theme="dark"
                          customMessages={[
                            'Encrypting proofs…',
                            'Routing to corridor verification desk…',
                          ]}
                        />
                        <p className="mt-4 text-center text-xs text-slate-400">
                          Applying AES-256 envelope before queuing for manual Admin stamp review
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-5">
                        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="font-mono text-xs font-semibold text-blue-900">
                                {createdSubmission?.referenceCode}
                              </p>
                              <h3 className="mt-0.5 text-lg font-bold text-slate-900">
                                {createdSubmission?.displayName}
                              </h3>
                              <p className="text-xs text-slate-600">
                                {createdSubmission?.role === 'student'
                                  ? 'International Student KYC'
                                  : `Provider KYC · ${createdSubmission?.providerDetails?.category}`}{' '}
                                · {createdSubmission?.city}
                              </p>
                            </div>
                            <span className="rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-semibold text-amber-900">
                              Pending Review
                            </span>
                          </div>

                          {createdSubmission?.studentDetails?.selectedServices &&
                            createdSubmission.studentDetails.selectedServices.length > 0 && (
                              <div className="mt-4 flex flex-wrap gap-1.5">
                                {createdSubmission.studentDetails.selectedServices.map((srv) => (
                                  <span
                                    key={srv}
                                    className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                                  >
                                    {srv}
                                  </span>
                                ))}
                              </div>
                            )}

                          {/* 3-Step Pending Verification Tracker */}
                          <div className="mt-6 grid grid-cols-3 gap-2">
                            {[
                              { label: 'Submitted', state: 'done' },
                              { label: 'Under Review', state: 'active' },
                              { label: 'Verified', state: 'upcoming' },
                            ].map((item, idx) => (
                              <div key={item.label} className="text-center">
                                <div className="relative flex items-center justify-center">
                                  <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                                      item.state === 'done'
                                        ? 'bg-emerald-600 text-white'
                                        : item.state === 'active'
                                        ? 'bg-amber-400 text-slate-950 ring-4 ring-amber-200/70'
                                        : 'bg-white border border-slate-300 text-slate-400'
                                    }`}
                                  >
                                    {item.state === 'done' ? (
                                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                    ) : (
                                      idx + 1
                                    )}
                                  </span>
                                </div>
                                <p
                                  className={`mt-2 text-xs font-semibold ${
                                    item.state === 'upcoming'
                                      ? 'text-slate-400'
                                      : 'text-slate-900'
                                  }`}
                                >
                                  {item.label}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <p className="text-sm text-slate-600 text-center">
                          Your application is now live inside the{' '}
                          <strong>Admin Verification Desk</strong>. Switch to Admin view to inspect
                          only the preferences you selected and test the live passport stamp.
                        </p>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSwitchToAdminDesk();
                            }}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b1120] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 transition-colors cursor-pointer"
                          >
                            <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                            <span>Open in Admin Verification Desk</span>
                          </button>
                          <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                          >
                            Back to Marketplace
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
