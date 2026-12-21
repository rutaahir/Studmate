export type DemoRole = 'free' | 'premium' | 'admin';

export type ListingCategory =
  | 'housing'
  | 'food'
  | 'part-time'
  | 'full-time'
  | 'colleges'
  | 'pickup'
  | 'essentials'
  | 'mentor';

export interface CountryOption {
  code: string;
  name: string;
  flag: string;
  airportCode: string;
  city: string;
}

export interface CorridorConfig {
  id: string;
  from: CountryOption;
  to: CountryOption;
  activeListings: number;
  verifiedProviders: number;
  avgMatchTime: string;
  highlightCities: string[];
}

export interface CategoryItem {
  id: ListingCategory;
  label: string;
  subtitle: string;
  count: number;
}

export interface ProviderInfo {
  id: string;
  name: string;
  role: string;
  verified: boolean;
  verifiedDate?: string;
  responseRate: string;
  phone: string;
  email: string;
  whatsapp: string;
}

export interface Listing {
  id: string;
  ticketCode: string;
  title: string;
  category: ListingCategory;
  categoryLabel: string;
  corridorId: string;
  city: string;
  campusProximity: string;
  priceDisplay: string;
  priceCadence: string;
  summary: string;
  highlights: string[];
  imageUrl: string;
  imageAlt: string;
  postedAgo: string;
  isEarlyAccess: boolean;
  /** Seconds remaining until public unlock from initial mount */
  unlocksInSeconds: number;
  provider: ProviderInfo;
  visaCompliant?: boolean;
  availability: string;
  inspectionNote: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  audience: string;
  priceMonthly: string;
  priceAnnual: string;
  description: string;
  features: string[];
  ctaLabel: string;
  highlighted?: boolean;
}

export interface TimelineStep {
  stepNumber: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  protectionDetail: string;
}

export const ORIGIN_COUNTRIES: CountryOption[] = [
  { code: 'IN', name: 'India', flag: '🇮🇳', airportCode: 'AMD', city: 'Ahmedabad' },
  { code: 'IN-BOM', name: 'India (Mumbai)', flag: '🇮🇳', airportCode: 'BOM', city: 'Mumbai' },
  { code: 'IN-DEL', name: 'India (Delhi)', flag: '🇮🇳', airportCode: 'DEL', city: 'New Delhi' },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬', airportCode: 'LOS', city: 'Lagos' },
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰', airportCode: 'LHE', city: 'Lahore' },
];

export const DESTINATION_COUNTRIES: CountryOption[] = [
  { code: 'GB', name: 'UK', flag: '🇬🇧', airportCode: 'MAN', city: 'Manchester' },
  { code: 'GB-LON', name: 'UK (London)', flag: '🇬🇧', airportCode: 'LHR', city: 'London' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', airportCode: 'YYZ', city: 'Toronto' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', airportCode: 'MEL', city: 'Melbourne' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', airportCode: 'FRA', city: 'Frankfurt' },
];

export const CORRIDOR_STATS: Record<string, { listings: number; providers: number; avgMatch: string; cities: string[] }> = {
  GB: {
    listings: 1480,
    providers: 312,
    avgMatch: '38 min',
    cities: ['Manchester', 'London', 'Birmingham', 'Leeds'],
  },
  'GB-LON': {
    listings: 940,
    providers: 215,
    avgMatch: '44 min',
    cities: ['Canary Wharf', 'Stratford', 'Wembley', 'Ealing'],
  },
  CA: {
    listings: 1120,
    providers: 248,
    avgMatch: '52 min',
    cities: ['Toronto', 'Waterloo', 'Brampton', 'Vancouver'],
  },
  AU: {
    listings: 860,
    providers: 194,
    avgMatch: '41 min',
    cities: ['Melbourne', 'Sydney', 'Adelaide', 'Brisbane'],
  },
  DE: {
    listings: 630,
    providers: 146,
    avgMatch: '55 min',
    cities: ['Berlin', 'Munich', 'Frankfurt', 'Aachen'],
  },
};

export const CATEGORIES: CategoryItem[] = [
  { id: 'housing', label: 'PG & Housing', subtitle: 'Video-checked rooms & halls', count: 482 },
  { id: 'food', label: 'Food & Tiffin', subtitle: 'Home-style veg & Jain meals', count: 164 },
  { id: 'part-time', label: 'Part-Time Jobs', subtitle: '20 hr/week visa-safe shifts', count: 318 },
  { id: 'full-time', label: 'Full-Time Jobs', subtitle: 'Graduate & sponsor roles', count: 129 },
  { id: 'colleges', label: 'College Finder', subtitle: 'Course fees & intakes', count: 214 },
  { id: 'pickup', label: 'Airport Pickup', subtitle: 'Fixed-fare arrivals desk', count: 87 },
  { id: 'essentials', label: 'Buy / Sell Essentials', subtitle: 'Starter kits & furniture', count: 295 },
  { id: 'mentor', label: 'Mentor Buddy', subtitle: 'Verified senior students', count: 152 },
];

export const INITIAL_LISTINGS: Listing[] = [
  {
    id: 'lst-101',
    ticketCode: 'SM-MAN-402',
    title: 'Sunlit En-Suite Studio near Fallowfield',
    category: 'housing',
    categoryLabel: 'PG & Housing',
    corridorId: 'IN-GB',
    city: 'Manchester',
    campusProximity: '8 min walk to UoM',
    priceDisplay: '£645',
    priceCadence: 'per month · bills incl.',
    summary:
      'Red-brick converted student residence with private bath, solid oak study desk, high-speed fibre, and council-tax exemption letter ready for CAS enrollment.',
    highlights: ['All bills included', 'Deposit protected (DPS)', 'Live video tour verified'],
    imageUrl: '/src/assets/images/listing_manchester_en_suite_1797834664439.jpg',
    imageAlt: 'Sunlit modern student en-suite bedroom in a converted Manchester red-brick building with oak desk',
    postedAgo: '2 hours ago',
    isEarlyAccess: true,
    unlocksInSeconds: 14 * 3600 + 22 * 60 + 8, // 14h 22m 08s
    provider: {
      id: 'prv-01',
      name: 'Oakfield Student Lets',
      role: 'Verified Landlord · Manchester',
      verified: true,
      verifiedDate: 'Dec 2026',
      responseRate: '98% within 1 hr',
      phone: '+44 161 496 0418',
      email: 'lettings@oakfieldstudents.co.uk',
      whatsapp: '+44 7700 900418',
    },
    availability: 'Available Jan 2027 intake',
    inspectionNote: 'In-person walk-through and HMRC landlord title check completed by StudMate desk.',
  },
  {
    id: 'lst-102',
    ticketCode: 'SM-LDN-219',
    title: 'Daily Gujarati & North Indian Veg Tiffin',
    category: 'food',
    categoryLabel: 'Food & Tiffin',
    corridorId: 'IN-GB',
    city: 'London (Wembley)',
    campusProximity: 'Delivers to Zone 1–4 halls',
    priceDisplay: '£8.50',
    priceCadence: 'per meal · weekly plan',
    summary:
      'Freshly cooked home-style lunch and dinner dabbas prepared in a 5-star FSA hygiene-rated kitchen. Rotating weekly menu with Jain and low-oil options.',
    highlights: ['FSA Hygiene 5/5', 'Jain & vegan options', 'No minimum lock-in'],
    imageUrl: '/src/assets/images/listing_indian_tiffin_1797834665131.jpg',
    imageAlt: 'Home-cooked vegetarian Indian tiffin meal in stainless steel dabba containers on an oak table',
    postedAgo: '5 days ago',
    isEarlyAccess: false,
    unlocksInSeconds: 0,
    provider: {
      id: 'prv-02',
      name: 'Annapurna Home Kitchen',
      role: 'Verified Tiffin Service · Wembley',
      verified: true,
      verifiedDate: 'Nov 2026',
      responseRate: '96% within 2 hrs',
      phone: '+44 20 7946 0823',
      email: 'orders@annapurnatiffin.co.uk',
      whatsapp: '+44 7700 900823',
    },
    availability: 'Accepting 18 new subscribers',
    inspectionNote: 'Food Standards Agency certificate and allergen chart verified.',
  },
  {
    id: 'lst-103',
    ticketCode: 'SM-MAN-188',
    title: 'Weekend Barista & Roastery Assistant',
    category: 'part-time',
    categoryLabel: 'Part-Time Jobs',
    corridorId: 'IN-GB',
    city: 'Manchester (Northern Quarter)',
    campusProximity: '11 min bus from Oxford Rd',
    priceDisplay: '£12.40',
    priceCadence: 'per hour · 16 hrs/wk',
    summary:
      'Independent specialty cafe hiring two student baristas for Friday afternoon and weekend shifts. Full espresso training provided, payslip compliant with UK Student Visa.',
    highlights: ['20 hr/wk visa compliant', 'Paid training shift', 'Staff meals included'],
    imageUrl: '/src/assets/images/listing_cafe_barista_1797834665302.jpg',
    imageAlt: 'Warm independent specialty coffee shop counter with brass espresso machine in UK university neighborhood',
    postedAgo: '3 hours ago',
    isEarlyAccess: true,
    unlocksInSeconds: 6 * 3600 + 48 * 60 + 35, // 06h 48m 35s
    provider: {
      id: 'prv-03',
      name: 'Alder & Bean Roasters',
      role: 'Verified Employer · Manchester',
      verified: true,
      verifiedDate: 'Dec 2026',
      responseRate: '94% within 3 hrs',
      phone: '+44 161 496 0731',
      email: 'careers@alderandbean.co.uk',
      whatsapp: '+44 7700 900731',
    },
    visaCompliant: true,
    availability: 'Immediate start after NI check',
    inspectionNote: 'Companies House registration, PAYE payroll, and Student Visa hours limit verified.',
  },
  {
    id: 'lst-104',
    ticketCode: 'SM-LON-504',
    title: 'Graduate Product Analyst (PSW Eligible)',
    category: 'full-time',
    categoryLabel: 'Full-Time Jobs',
    corridorId: 'IN-GB',
    city: 'London (Shoreditch)',
    campusProximity: 'Hybrid · 3 days on-site',
    priceDisplay: '£36,500',
    priceCadence: 'per year · sponsor path',
    summary:
      'FinTech analytics team welcoming May/September graduates on UK Graduate Route visas. Clear pathway to Skilled Worker sponsorship after 12 months.',
    highlights: ['PSW / Graduate Route open', 'Skilled Worker sponsor', '£1,500 relocation bonus'],
    imageUrl: '/src/assets/images/listing_london_graduate_office_1797834663957.jpg',
    imageAlt: 'Modern bright East London tech startup office workspace with oak desks and glass meeting rooms',
    postedAgo: '45 mins ago',
    isEarlyAccess: true,
    unlocksInSeconds: 19 * 3600 + 11 * 60 + 42, // 19h 11m 42s
    provider: {
      id: 'prv-04',
      name: 'Northbridge Ledger Ltd',
      role: 'Home Office Licensed Sponsor',
      verified: false,
      responseRate: '91% within 24 hrs',
      phone: '+44 20 7946 0392',
      email: 'grads@northbridgeledger.co.uk',
      whatsapp: '+44 7700 900392',
    },
    visaCompliant: true,
    availability: 'Rolling interviews open',
    inspectionNote: 'Sponsor licence cross-check queued for final Admin stamp.',
  },
  {
    id: 'lst-105',
    ticketCode: 'SM-LHR-092',
    title: 'Fixed-Fare Airport Pickup & SIM Handover',
    category: 'pickup',
    categoryLabel: 'Airport Pickup',
    corridorId: 'IN-GB',
    city: 'Manchester & Heathrow',
    campusProximity: 'Arrivals meet-and-greet',
    priceDisplay: '£48',
    priceCadence: 'flat fare · 3 bags incl.',
    summary:
      'DBS-checked student-friendly drivers tracking live flight delays. Includes free pre-activated UK SIM card option and direct drop-off to university halls.',
    highlights: ['Live flight tracking', 'DBS-checked driver', 'Free 60 min wait'],
    imageUrl: '/src/assets/images/listing_airport_pickup_1797834667277.jpg',
    imageAlt: 'Executive dark navy sedan waiting outside modern airport arrivals pickup lane in soft daylight',
    postedAgo: '3 days ago',
    isEarlyAccess: false,
    unlocksInSeconds: 0,
    provider: {
      id: 'prv-05',
      name: 'Arrivals Desk Transfers',
      role: 'Verified Mobility Partner',
      verified: true,
      verifiedDate: 'Oct 2026',
      responseRate: '99% within 20 min',
      phone: '+44 161 496 0195',
      email: 'dispatch@arrivalsdesk.co.uk',
      whatsapp: '+44 7700 900195',
    },
    availability: '24/7 advance booking',
    inspectionNote: 'Private Hire licence, insurance certificate, and DBS badge verified.',
  },
  {
    id: 'lst-106',
    ticketCode: 'SM-MAN-331',
    title: 'Complete First-Week Dorm Starter Bundle',
    category: 'essentials',
    categoryLabel: 'Buy / Sell Essentials',
    corridorId: 'IN-GB',
    city: 'Manchester (Victoria Park)',
    campusProximity: 'Pickup or £6 campus drop',
    priceDisplay: '£75',
    priceCadence: 'one-time · 12-item kit',
    summary:
      'Passed-down and sanitized essentials from graduating seniors: double duvet set, brushed steel kettle, LED desk lamp, ceramic tableware, saucepan, and extension lead.',
    highlights: ['Sanitized & tested', 'UK plug compliant', 'Save ~£140 vs retail'],
    imageUrl: '/src/assets/images/listing_campus_essentials_1797834666897.jpg',
    imageAlt: 'Organized university student starter essentials kit with folded bedding, electric kettle, desk lamp, and cookware',
    postedAgo: '2 days ago',
    isEarlyAccess: false,
    unlocksInSeconds: 0,
    provider: {
      id: 'prv-06',
      name: 'Riya Patel (MSc Alumni)',
      role: 'Verified Senior Student Seller',
      verified: true,
      verifiedDate: 'Dec 2026',
      responseRate: '95% within 1 hr',
      phone: '+44 7700 900512',
      email: 'riya.p@alumni-studmate.org',
      whatsapp: '+44 7700 900512',
    },
    availability: '3 bundles left this week',
    inspectionNote: 'University email (.ac.uk) and item condition photos verified.',
  },
];

export const TIMELINE_STEPS: TimelineStep[] = [
  {
    stepNumber: '01',
    code: 'CHECK-IN',
    title: 'Verify Identity & Corridor',
    subtitle: 'Students, landlords, kitchens, and employers pass one shared screening.',
    description:
      'Every provider clears title, hygiene, or payroll checks before publishing. Students confirm university offer letters so serious inquiries go straight to the front of the queue.',
    protectionDetail: 'Zero anonymous listings or unverified WhatsApp brokers.',
  },
  {
    stepNumber: '02',
    code: 'PRIORITY BOARDING',
    title: 'Instant Match & 24h Early Access',
    subtitle: 'Beat peak-intake competition with transparent, escrow-ready contact unlocks.',
    description:
      'Fresh housing near campus and visa-compliant shifts open first to Student Pro members for 24 hours with a live public countdown, then unlock to everyone with identical verified facts.',
    protectionDetail: 'Direct verified phone, email, and live video tour booking.',
  },
  {
    stepNumber: '03',
    code: 'ARRIVAL',
    title: 'Land Safely & Settle Fast',
    subtitle: 'Coordinate airport pickup, tiffin meals, and starter essentials on one timeline.',
    description:
      'From the moment your flight touches down at Manchester or Heathrow, your deposit-protected keys, first hot meal, and senior mentor buddy are already confirmed.',
    protectionDetail: 'StudMate mediation desk covers move-in day discrepancies.',
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    audience: 'Students exploring corridors',
    priceMonthly: '£0',
    priceAnnual: '£0',
    description: 'Browse verified listings once the 24-hour early-access window ends and save your shortlist.',
    features: [
      'Full access to public verified listings',
      'Corridor & college comparison guides',
      'Standard provider contact after 24h window',
      'Access to senior student Q&A threads',
    ],
    ctaLabel: 'Start Free',
  },
  {
    id: 'student-pro',
    name: 'Student Pro',
    audience: 'Active intake relocators',
    priceMonthly: '£14',
    priceAnnual: '£9',
    description: 'Unlock newly listed campus housing, tiffin spots, and visa-safe shifts 24 hours before public release.',
    features: [
      'Instant unlock on all 24h Early Access listings',
      'Direct verified WhatsApp, phone & email access',
      'Priority live video tour scheduling',
      'Airport pickup & deposit mediation support',
      '1-on-1 matched senior mentor introduction',
    ],
    ctaLabel: 'Get Student Pro',
    highlighted: true,
  },
  {
    id: 'provider-pro',
    name: 'Provider Pro',
    audience: 'Landlords, kitchens & employers',
    priceMonthly: '£39',
    priceAnnual: '£29',
    description: 'Reach pre-screened international students with verified offer letters and zero brokerage noise.',
    features: [
      'Official StudMate Verified passport stamp badge',
      'Priority placement in the 24h Early Access feed',
      'Pre-qualified student inquiry screening',
      'Bulk listing sync for rooms or shifts',
      'Dedicated corridor account desk',
    ],
    ctaLabel: 'List as Provider',
  },
];

export const FLIGHT_STATUS_MESSAGES: Record<string, string[]> = {
  default: [
    'Checking verified listings…',
    'Scanning student-visa compliant jobs…',
    'Cross-checking landlord DPS records…',
    'Matching FSA 5-star tiffin kitchens…',
  ],
  GB: [
    'Checking verified UK listings…',
    'Scanning 20 hr/wk visa-safe shifts…',
    'Confirming Manchester & London halls…',
  ],
  CA: [
    'Checking verified Canada listings…',
    'Scanning PGWP-friendly employers…',
    'Matching Toronto & Waterloo residences…',
  ],
  AU: [
    'Checking verified Australia listings…',
    'Scanning subclass 500 compliant jobs…',
    'Confirming Melbourne & Sydney studios…',
  ],
  DE: [
    'Checking verified Germany listings…',
    'Confirming Anmeldung-ready rooms…',
    'Scanning English-friendly Werkstudent roles…',
  ],
};

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

export type KycRole = 'student' | 'provider';
export type KycStatus = 'pending' | 'approved' | 'rejected';

export interface KycDocumentItem {
  id: string;
  label: string;
  required: boolean;
  fileName: string;
  fileSize: string;
  fileType: 'image' | 'pdf';
  previewUrl?: string;
}

export interface KycSubmission {
  id: string;
  referenceCode: string;
  role: KycRole;
  status: KycStatus;
  submittedAt: string;
  isNew?: boolean;
  displayName: string;
  corridor: string;
  fromCode: string;
  toCode: string;
  city: string;
  contactEmail?: string;
  whatsapp: string;
  rejectionReason?: string;
  reviewedAt?: string;
  studentDetails?: {
    nationality: string;
    destinationCountry: string;
    university: string;
    courseAndIntake: string;
    selectedServices: string[];
    housing?: {
      monthlyBudget?: string;
      roomType?: 'Private' | 'Shared' | 'Studio';
      moveInDate?: string;
    };
    food?: {
      preference?: 'Veg' | 'Jain' | 'Halal' | 'Vegan' | 'Non-Veg';
      mealPlan?: 'Lunch' | 'Dinner' | 'Both';
    };
    partTime?: {
      availability?: 'Up to 20 hrs/wk' | 'Flexible';
      preferredRole?: 'Cafe' | 'Retail' | 'Warehouse' | 'Tutoring' | 'On-campus';
    };
    fullTime?: {
      targetRole?: string;
      pswWindow?: string;
    };
    pickup?: {
      arrivalAirport?: string;
      arrivalDate?: string;
    };
    college?: {
      currentQualification?: string;
      budgetOrIntake?: string;
    };
  };
  providerDetails?: {
    category: string;
    registrationNumber: string;
    officialEmail: string;
  };
  documents: KycDocumentItem[];
}

export const STUDENT_SERVICE_OPTIONS = [
  'PG & Housing',
  'Food & Tiffin',
  'Part-Time Jobs',
  'Full-Time Jobs',
  'Airport Pickup',
  'College Finder',
  'Buy / Sell Essentials',
  'Mentor Buddy',
] as const;

export const PROVIDER_CATEGORY_PROOF_MAP: Record<string, { label: string; hint: string }> = {
  'PG & Housing': {
    label: 'Property Ownership / Utility Bill',
    hint: 'Title deed, council tax bill, or DPS landlord certificate',
  },
  'Food & Tiffin': {
    label: 'Hygiene Rating Certificate',
    hint: 'FSA 4/5 or 5/5 food hygiene rating & allergen register',
  },
  'Part-Time Jobs': {
    label: 'Company Domain Verification',
    hint: 'Companies House registration & PAYE employer letter',
  },
  'Full-Time Jobs': {
    label: 'Company Domain Verification',
    hint: 'Sponsor licence number & corporate domain confirmation',
  },
  'Airport Pickup': {
    label: 'Private Hire & DBS Licence',
    hint: 'Council private hire badge & commercial insurance sheet',
  },
  'Buy / Sell Essentials': {
    label: 'Proof of Identity / Address',
    hint: 'University ID or recent utility bill matching pickup city',
  },
  'Mentor Buddy': {
    label: 'University Enrollment Proof',
    hint: 'Active .ac.uk / student card confirming senior year status',
  },
};

export const INITIAL_KYC_SUBMISSIONS: KycSubmission[] = [
  {
    id: 'kyc-201',
    referenceCode: 'KYC-2026-412',
    role: 'student',
    status: 'pending',
    submittedAt: '18 mins ago',
    displayName: 'Diya Sharma',
    corridor: 'India → UK',
    fromCode: 'AMD',
    toCode: 'MAN',
    city: 'Manchester',
    contactEmail: 'diya.sharma@applicant-example.ac.uk',
    whatsapp: '+91 98250 41209',
    studentDetails: {
      nationality: 'Indian',
      destinationCountry: 'United Kingdom',
      university: 'University of Manchester',
      courseAndIntake: 'MSc Data Science · Jan 2027',
      selectedServices: ['PG & Housing', 'Food & Tiffin', 'Airport Pickup'],
      housing: {
        monthlyBudget: '£700 / mo',
        roomType: 'Private',
        moveInDate: '2027-01-12',
      },
      food: {
        preference: 'Veg',
        mealPlan: 'Both',
      },
      pickup: {
        arrivalAirport: 'MAN (Manchester Airport)',
        arrivalDate: '2027-01-10',
      },
    },
    documents: [
      {
        id: 'doc-1',
        label: 'Passport Front / Back',
        required: true,
        fileName: 'passport_diya_sharma_redacted.pdf',
        fileSize: '1.4 MB',
        fileType: 'pdf',
      },
      {
        id: 'doc-2',
        label: 'University Offer Letter / CAS',
        required: true,
        fileName: 'uom_cas_statement_2027.pdf',
        fileSize: '820 KB',
        fileType: 'pdf',
      },
      {
        id: 'doc-3',
        label: 'Student Visa / BRP',
        required: false,
        fileName: 'uk_evisa_share_code.png',
        fileSize: '640 KB',
        fileType: 'image',
        previewUrl: '/src/assets/images/listing_london_graduate_office_1797834663957.jpg',
      },
    ],
  },
  {
    id: 'kyc-202',
    referenceCode: 'KYC-2026-409',
    role: 'provider',
    status: 'pending',
    submittedAt: '1 hour ago',
    displayName: 'Kensington Tiffin Co.',
    corridor: 'India → UK',
    fromCode: 'BOM',
    toCode: 'LHR',
    city: 'London (Wembley)',
    contactEmail: 'ops@kensingtontiffin.co.uk',
    whatsapp: '+44 7700 900314',
    providerDetails: {
      category: 'Food & Tiffin',
      registrationNumber: 'UK-CH-14928310',
      officialEmail: 'ops@kensingtontiffin.co.uk',
    },
    documents: [
      {
        id: 'doc-4',
        label: 'Government Photo ID',
        required: true,
        fileName: 'director_driving_licence.pdf',
        fileSize: '980 KB',
        fileType: 'pdf',
      },
      {
        id: 'doc-5',
        label: 'Business / Tax License',
        required: true,
        fileName: 'hmrc_vat_certificate_2026.pdf',
        fileSize: '740 KB',
        fileType: 'pdf',
      },
      {
        id: 'doc-6',
        label: 'Hygiene Rating Certificate',
        required: true,
        fileName: 'fsa_hygiene_5_star_kitchen.jpg',
        fileSize: '1.1 MB',
        fileType: 'image',
        previewUrl: '/src/assets/images/listing_indian_tiffin_1797834665131.jpg',
      },
    ],
  },
  {
    id: 'kyc-203',
    referenceCode: 'KYC-2026-398',
    role: 'provider',
    status: 'approved',
    submittedAt: 'Yesterday',
    reviewedAt: 'Approved · Dec 2026',
    displayName: 'Oakfield Student Lets',
    corridor: 'India → UK',
    fromCode: 'DEL',
    toCode: 'MAN',
    city: 'Manchester',
    contactEmail: 'lettings@oakfieldstudents.co.uk',
    whatsapp: '+44 7700 900418',
    providerDetails: {
      category: 'PG & Housing',
      registrationNumber: 'UK-DPS-882410',
      officialEmail: 'lettings@oakfieldstudents.co.uk',
    },
    documents: [
      {
        id: 'doc-7',
        label: 'Government Photo ID',
        required: true,
        fileName: 'landlord_passport_verified.pdf',
        fileSize: '1.2 MB',
        fileType: 'pdf',
      },
      {
        id: 'doc-8',
        label: 'Property Ownership / Utility Bill',
        required: true,
        fileName: 'fallowfield_title_deed.jpg',
        fileSize: '1.5 MB',
        fileType: 'image',
        previewUrl: '/src/assets/images/listing_manchester_en_suite_1797834664439.jpg',
      },
    ],
  },
];

export type AppMode = 'public' | 'student' | 'provider' | 'admin';

export interface ArrivalTask {
  id: string;
  title: string;
  stage: 'Before Flight' | 'First 7 Days' | 'First Month';
  description: string;
  completed: boolean;
}

export interface WorkHourEntry {
  id: string;
  day: string;
  employer: string;
  hours: number;
}

export interface StudentLead {
  id: string;
  studentName: string;
  university: string;
  city: string;
  category: string;
  requestSummary: string;
  budgetOrDetail: string;
  postedAgo: string;
  isEarlyAccess: boolean;
  unlocksInSeconds: number;
  phone: string;
  whatsapp: string;
  email: string;
  status: 'new' | 'replied';
}

export type ModerationStatus = 'live' | 'paused' | 'pending_approval' | 'rejected';

export interface ManagedListing {
  id: string;
  ticketCode: string;
  title: string;
  category: ListingCategory;
  categoryLabel: string;
  providerName: string;
  city: string;
  priceDisplay: string;
  priceCadence: string;
  status: ModerationStatus;
  submittedAgo: string;
  inquiriesCount: number;
  earlyAccessHoursLeft: number;
  imageUrl: string;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'provider';
  city: string;
  corridor: string;
  kycStatus: KycStatus;
  isPro: boolean;
  joinedDate: string;
}

export interface DisputeReport {
  id: string;
  referenceCode: string;
  listingTitle: string;
  reportedBy: string;
  againstProvider: string;
  reason: string;
  severity: 'High' | 'Medium' | 'Low';
  status: 'open' | 'investigating' | 'resolved';
  createdAgo: string;
}

export interface MessageItem {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
}

export interface MockMessageThread {
  id: string;
  providerName: string;
  categoryLabel: string;
  listingCode: string;
  verified: boolean;
  unread: boolean;
  messages: MessageItem[];
}

export const INITIAL_ARRIVAL_TASKS: ArrivalTask[] = [
  {
    id: 'tsk-1',
    title: 'Receive CAS Letter',
    stage: 'Before Flight',
    description: 'Confirm unconditional offer and verify course start date & tuition paid.',
    completed: true,
  },
  {
    id: 'tsk-2',
    title: 'Complete TB Test Certificate',
    stage: 'Before Flight',
    description: 'Book at a Home Office approved clinic in your home city.',
    completed: true,
  },
  {
    id: 'tsk-3',
    title: 'Student Visa / eVisa Share Code',
    stage: 'Before Flight',
    description: 'Upload your UKVI share code or BRP copy for priority verification.',
    completed: false,
  },
  {
    id: 'tsk-4',
    title: 'Forex Card & Arrival Cash',
    stage: 'Before Flight',
    description: 'Load first month rent + £400 emergency GBP buffer before departure.',
    completed: false,
  },
  {
    id: 'tsk-5',
    title: 'Open Local Bank Account',
    stage: 'First 7 Days',
    description: 'Bring passport + university enrolment letter to Monzo, Starling, or HSBC.',
    completed: false,
  },
  {
    id: 'tsk-6',
    title: 'Register with Campus GP',
    stage: 'First 7 Days',
    description: 'Complete NHS GP registration using your UK term-time address.',
    completed: false,
  },
  {
    id: 'tsk-7',
    title: 'Apply for National Insurance (NI) Number',
    stage: 'First Month',
    description: 'Required to start compliant part-time PAYE shifts smoothly.',
    completed: false,
  },
];

export const INITIAL_WORK_HOURS: WorkHourEntry[] = [
  { id: 'wh-1', day: 'Mon', employer: 'University Library Desk', hours: 4.5 },
  { id: 'wh-2', day: 'Wed', employer: 'Alder & Bean Roasters', hours: 5 },
  { id: 'wh-3', day: 'Sat', employer: 'Alder & Bean Roasters', hours: 6 },
];

export const INITIAL_STUDENT_LEADS: StudentLead[] = [
  {
    id: 'lead-1',
    studentName: 'Aarav Mehta',
    university: 'University of Manchester',
    city: 'Manchester',
    category: 'Food & Tiffin',
    requestSummary: 'Looking for daily Jain lunch + dinner dabba near Fallowfield starting Jan 14.',
    budgetOrDetail: 'Jain · Both meals · £8–£9/meal',
    postedAgo: '18 mins ago',
    isEarlyAccess: true,
    unlocksInSeconds: 18 * 3600 + 14 * 60 + 22,
    phone: '+91 98250 77812',
    whatsapp: '+91 98250 77812',
    email: 'aarav.mehta@manchester-intake.org',
    status: 'new',
  },
  {
    id: 'lead-2',
    studentName: 'Diya Sharma',
    university: 'University of Manchester',
    city: 'Manchester',
    category: 'Food & Tiffin',
    requestSummary: 'Vegetarian weekly tiffin subscription with low-oil home-style roti and dal.',
    budgetOrDetail: 'Veg · Both meals · 5 days/wk',
    postedAgo: '2 hours ago',
    isEarlyAccess: true,
    unlocksInSeconds: 9 * 3600 + 42 * 60 + 10,
    phone: '+91 98250 41209',
    whatsapp: '+91 98250 41209',
    email: 'diya.sharma@applicant-example.ac.uk',
    status: 'new',
  },
  {
    id: 'lead-3',
    studentName: 'Rohan Desai',
    university: 'University of West London',
    city: 'London (Wembley)',
    category: 'Food & Tiffin',
    requestSummary: 'Weekly vegetarian lunch boxes delivered to Wembley Park student halls.',
    budgetOrDetail: 'Veg · Lunch only · £180/mo',
    postedAgo: '2 days ago',
    isEarlyAccess: false,
    unlocksInSeconds: 0,
    phone: '+44 7700 900642',
    whatsapp: '+44 7700 900642',
    email: 'rohan.desai@uwl-student.org',
    status: 'replied',
  },
  {
    id: 'lead-4',
    studentName: 'Neha Kulkarni',
    university: 'King’s College London',
    city: 'London (Stratford)',
    category: 'PG & Housing',
    requestSummary: 'Seeking DPS-protected en-suite studio under £950/mo for Jan 2027 intake.',
    budgetOrDetail: 'Studio · Move-in Jan 10 · £950/mo',
    postedAgo: '3 days ago',
    isEarlyAccess: false,
    unlocksInSeconds: 0,
    phone: '+44 7700 900289',
    whatsapp: '+44 7700 900289',
    email: 'neha.k@kcl-incoming.org',
    status: 'new',
  },
];

export const INITIAL_MANAGED_LISTINGS: ManagedListing[] = [
  {
    id: 'ml-1',
    ticketCode: 'SM-LDN-219',
    title: 'Daily Gujarati & North Indian Veg Tiffin',
    category: 'food',
    categoryLabel: 'Food & Tiffin',
    providerName: 'Kensington Tiffin Co.',
    city: 'London (Wembley)',
    priceDisplay: '£8.50',
    priceCadence: 'per meal',
    status: 'live',
    submittedAgo: '5 days ago',
    inquiriesCount: 24,
    earlyAccessHoursLeft: 0,
    imageUrl: '/src/assets/images/listing_indian_tiffin_1797834665131.jpg',
  },
  {
    id: 'ml-2',
    ticketCode: 'SM-MAN-408',
    title: 'Jain Home-Cooked Exam Week Dabba Plan',
    category: 'food',
    categoryLabel: 'Food & Tiffin',
    providerName: 'Kensington Tiffin Co.',
    city: 'Manchester',
    priceDisplay: '£42',
    priceCadence: 'per 5-day bundle',
    status: 'pending_approval',
    submittedAgo: '42 mins ago',
    inquiriesCount: 0,
    earlyAccessHoursLeft: 24,
    imageUrl: '/src/assets/images/listing_indian_tiffin_1797834665131.jpg',
  },
  {
    id: 'ml-3',
    ticketCode: 'SM-MAN-402',
    title: 'Sunlit En-Suite Studio near Fallowfield',
    category: 'housing',
    categoryLabel: 'PG & Housing',
    providerName: 'Oakfield Student Lets',
    city: 'Manchester',
    priceDisplay: '£645',
    priceCadence: 'per month',
    status: 'live',
    submittedAgo: '2 hours ago',
    inquiriesCount: 19,
    earlyAccessHoursLeft: 14,
    imageUrl: '/src/assets/images/listing_manchester_en_suite_1797834664439.jpg',
  },
  {
    id: 'ml-4',
    ticketCode: 'SM-BIR-118',
    title: 'Shared 2-Bed Student Flat near Selly Oak',
    category: 'housing',
    categoryLabel: 'PG & Housing',
    providerName: 'Oakfield Student Lets',
    city: 'Birmingham',
    priceDisplay: '£510',
    priceCadence: 'per month',
    status: 'pending_approval',
    submittedAgo: '3 hours ago',
    inquiriesCount: 0,
    earlyAccessHoursLeft: 24,
    imageUrl: '/src/assets/images/listing_manchester_en_suite_1797834664439.jpg',
  },
];

export const INITIAL_PLATFORM_USERS: PlatformUser[] = [
  {
    id: 'usr-s1',
    name: 'Diya Sharma',
    email: 'diya.sharma@applicant-example.ac.uk',
    role: 'student',
    city: 'Manchester',
    corridor: 'India → UK',
    kycStatus: 'pending',
    isPro: false,
    joinedDate: 'Dec 20, 2026',
  },
  {
    id: 'usr-s2',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@manchester-intake.org',
    role: 'student',
    city: 'Manchester',
    corridor: 'India → UK',
    kycStatus: 'approved',
    isPro: true,
    joinedDate: 'Dec 12, 2026',
  },
  {
    id: 'usr-p1',
    name: 'Kensington Tiffin Co.',
    email: 'ops@kensingtontiffin.co.uk',
    role: 'provider',
    city: 'London (Wembley)',
    corridor: 'India → UK',
    kycStatus: 'pending',
    isPro: false,
    joinedDate: 'Dec 19, 2026',
  },
  {
    id: 'usr-p2',
    name: 'Oakfield Student Lets',
    email: 'lettings@oakfieldstudents.co.uk',
    role: 'provider',
    city: 'Manchester',
    corridor: 'India → UK',
    kycStatus: 'approved',
    isPro: true,
    joinedDate: 'Nov 28, 2026',
  },
  {
    id: 'usr-p3',
    name: 'Alder & Bean Roasters',
    email: 'careers@alderandbean.co.uk',
    role: 'provider',
    city: 'Manchester',
    corridor: 'India → UK',
    kycStatus: 'approved',
    isPro: true,
    joinedDate: 'Dec 03, 2026',
  },
];

export const INITIAL_DISPUTES: DisputeReport[] = [
  {
    id: 'dsp-1',
    referenceCode: 'DSP-904',
    listingTitle: 'Private Room near Stratford Station',
    reportedBy: 'Kabir Joshi',
    againstProvider: 'EastEnd Quick Lets',
    reason: 'Requested £300 holding transfer outside StudMate DPS escrow before live video tour.',
    severity: 'High',
    status: 'open',
    createdAgo: '2 hours ago',
  },
  {
    id: 'dsp-2',
    referenceCode: 'DSP-899',
    listingTitle: 'Evening Warehouse Helper Shift',
    reportedBy: 'Ananya Verma',
    againstProvider: 'QuickShift Staffing',
    reason: 'Listing advertised 20 hrs/wk but recruiter requested 28 hrs/wk during term time.',
    severity: 'Medium',
    status: 'investigating',
    createdAgo: 'Yesterday',
  },
  {
    id: 'dsp-3',
    referenceCode: 'DSP-882',
    listingTitle: 'Airport Transfer — Terminal 3',
    reportedBy: 'Siddharth Rao',
    againstProvider: 'Arrivals Desk Transfers',
    reason: 'Driver arrived 25 minutes after flight delay update; resolved with partial fare credit.',
    severity: 'Low',
    status: 'resolved',
    createdAgo: '4 days ago',
  },
];

export const INITIAL_MESSAGES: MockMessageThread[] = [
  {
    id: 'msg-1',
    providerName: 'Oakfield Student Lets',
    categoryLabel: 'PG & Housing',
    listingCode: 'SM-MAN-402',
    verified: true,
    unread: true,
    messages: [
      {
        id: 'm1',
        sender: 'me',
        text: 'Hi! Arriving in Manchester on Jan 12 — is a live video tour available this Friday?',
        time: '10:14 AM',
      },
      {
        id: 'm2',
        sender: 'them',
        text: 'Hello! Yes, Friday at 2:00 PM GMT works well. We can also share the DPS deposit certificate during the call.',
        time: '10:38 AM',
      },
    ],
  },
  {
    id: 'msg-2',
    providerName: 'Annapurna Home Kitchen',
    categoryLabel: 'Food & Tiffin',
    listingCode: 'SM-LDN-219',
    verified: true,
    unread: false,
    messages: [
      {
        id: 'm3',
        sender: 'me',
        text: 'Do you offer a Jain no-onion/no-garlic menu for weekdays?',
        time: 'Yesterday',
      },
      {
        id: 'm4',
        sender: 'them',
        text: 'Yes! Separate Jain vessels are used every Monday–Saturday. Trial tiffin starts at £8.50.',
        time: 'Yesterday',
      },
    ],
  },
];


