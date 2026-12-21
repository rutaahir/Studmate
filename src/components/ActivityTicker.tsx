import { ShieldCheck, UtensilsCrossed, Zap, PlaneLanding, Home, Briefcase } from 'lucide-react';

const TICKER_ITEMS = [
  {
    icon: ShieldCheck,
    tone: 'text-emerald-400',
    text: 'Verified PG just unlocked in Manchester (Fallowfield)',
  },
  {
    icon: UtensilsCrossed,
    tone: 'text-amber-300',
    text: 'Gujarati & Jain Tiffin kitchen approved in Wembley (FSA 5/5)',
  },
  {
    icon: Zap,
    tone: 'text-amber-400',
    text: '3 Student Pro members viewing Part-Time Barista shift',
  },
  {
    icon: PlaneLanding,
    tone: 'text-sky-300',
    text: '4 fixed-fare Heathrow & Manchester pickups booked today',
  },
  {
    icon: Home,
    tone: 'text-emerald-400',
    text: 'DPS deposit check completed for Oakfield Student Lets',
  },
  {
    icon: Briefcase,
    tone: 'text-blue-300',
    text: 'PSW-eligible Graduate Analyst role queued for final stamp',
  },
];

export function ActivityTicker() {
  const repeated = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div
      className="marquee-wrapper relative overflow-hidden bg-[#080d1a] border-b border-white/10 py-3 select-none"
      aria-label="Recent corridor activity"
    >
      {/* Edge fade masks */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-28 bg-gradient-to-r from-[#080d1a] to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-28 bg-gradient-to-l from-[#080d1a] to-transparent"
        aria-hidden="true"
      />

      <div className="animate-marquee items-center gap-8">
        {repeated.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={`${item.text}-${idx}`}
              className="flex items-center gap-2.5 text-xs font-medium text-slate-300 whitespace-nowrap shrink-0"
            >
              <Icon className={`h-3.5 w-3.5 shrink-0 ${item.tone}`} aria-hidden="true" />
              <span>{item.text}</span>
              <span className="ml-5 text-slate-600" aria-hidden="true">
                •
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
