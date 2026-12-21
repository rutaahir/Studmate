import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, CheckCircle2, ArrowRight, Radio } from 'lucide-react';
import { PassportStampBadge } from './PassportStampBadge';

interface MatchThinkingModalProps {
  open: boolean;
  fromCode: string;
  toCode: string;
  toCity: string;
  totalMatches: number;
  earlyAccessCount: number;
  onClose: () => void;
  onApplyMatches: () => void;
}

const MATCH_STEPS = [
  'Verifying university proximity…',
  'Filtering visa-compliant jobs…',
  'Checking 24h early-access queue…',
];

export function MatchThinkingModal({
  open,
  fromCode,
  toCode,
  toCity,
  totalMatches,
  earlyAccessCount,
  onClose,
  onApplyMatches,
}: MatchThinkingModalProps) {
  const [stage, setStage] = useState(0); // 0, 1, 2 = thinking steps; 3 = MATCHES READY

  useEffect(() => {
    if (!open) {
      setStage(0);
      return;
    }
    setStage(0);
    const t1 = window.setTimeout(() => setStage(1), 1050);
    const t2 = window.setTimeout(() => setStage(2), 2150);
    const t3 = window.setTimeout(() => setStage(3), 3250);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [open, fromCode, toCode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const isDone = stage === 3;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#040812]/78 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#111c38]/95 to-[#0b1120]/98 p-7 sm:p-8 text-white shadow-[0_32px_90px_-12px_rgba(37,99,235,0.45)] backdrop-blur-xl"
          >
            {/* Subtle ambient indigo/emerald radial glow */}
            <div
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-56 rounded-full blur-3xl transition-colors duration-700"
              style={{
                background: isDone
                  ? 'rgba(16, 185, 129, 0.28)'
                  : 'rgba(59, 130, 246, 0.28)',
              }}
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close matcher"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-slate-300 hover:bg-white/16 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10 text-center">
              <p className="inline-flex items-center gap-1.5 text-xs font-mono font-medium tracking-wide text-sky-300">
                <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {fromCode} → {toCode} · {toCity}
                </span>
              </p>

              <h2
                id="match-modal-title"
                className="mt-2 text-2xl font-bold tracking-tight text-white"
              >
                {isDone ? 'Your corridor matches are ready' : 'Finding your best corridor matches'}
              </h2>

              {/* Concentric Radar Pulse + Flight Arc / Orbiting Shimmer OR Final Stamp */}
              <div className="relative mx-auto mt-6 flex h-44 w-full max-w-[320px] items-center justify-center">
                {!isDone ? (
                  <>
                    {/* Concentric expanding radar rings */}
                    {[0, 1, 2].map((ring) => (
                      <motion.span
                        key={ring}
                        initial={{ scale: 0.35, opacity: 0.65 }}
                        animate={{ scale: 1.95, opacity: 0 }}
                        transition={{
                          duration: 2.2,
                          repeat: Infinity,
                          delay: ring * 0.72,
                          ease: 'easeOut',
                        }}
                        className="absolute h-24 w-24 rounded-full border border-emerald-400/50"
                        aria-hidden="true"
                      />
                    ))}

                    {/* Orbiting mini boarding-pass shimmer cards */}
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 6.5, repeat: Infinity, ease: 'linear' }}
                      className="absolute h-36 w-36"
                      aria-hidden="true"
                    >
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 h-6 w-11 rounded border border-sky-300/50 bg-sky-400/15 backdrop-blur-sm shadow-[0_0_16px_rgba(56,189,248,0.35)]" />
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 h-6 w-11 rounded border border-amber-300/50 bg-amber-400/15 backdrop-blur-sm shadow-[0_0_16px_rgba(245,158,11,0.35)]" />
                    </motion.div>

                    {/* Inner glowing SVG flight arc */}
                    <div className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-white/20 bg-[#0d1730]/90 shadow-[0_0_40px_rgba(37,99,235,0.4)]">
                      <svg viewBox="0 0 64 36" className="w-12 h-7 mb-1 overflow-visible">
                        <motion.path
                          d="M 6 28 Q 32 2 58 28"
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{
                            duration: 1.25,
                            repeat: Infinity,
                            repeatType: 'loop',
                            ease: 'easeInOut',
                          }}
                        />
                        <circle cx="6" cy="28" r="3" fill="#60A5FA" />
                        <circle cx="58" cy="28" r="3" fill="#10B981" />
                      </svg>
                      <div className="flex items-center gap-1 font-mono text-[11px] font-semibold text-white">
                        <Send className="h-3 w-3 text-sky-300" aria-hidden="true" />
                        <span>{toCode}</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <motion.div
                    initial={{ scale: 0.75, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col items-center gap-3"
                  >
                    <div className="scale-[1.35] py-3">
                      <PassportStampBadge
                        verified
                        label="READY"
                        sublabel="MATCHES"
                        size="md"
                        interactive
                      />
                    </div>
                    <p className="mt-2 text-sm text-slate-300">
                      <strong className="font-mono text-white tabular-nums">{totalMatches}</strong>{' '}
                      verified listings matched ·{' '}
                      <strong className="font-mono text-amber-300 tabular-nums">
                        {earlyAccessCount}
                      </strong>{' '}
                      in 24h Early Access
                    </p>
                  </motion.div>
                )}
              </div>

              {/* Rotating / Checklist Steps */}
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left space-y-2.5">
                {MATCH_STEPS.map((label, idx) => {
                  const completed = stage > idx;
                  const current = stage === idx;
                  return (
                    <div
                      key={label}
                      className={`flex items-center justify-between gap-3 text-xs sm:text-[13px] transition-colors ${
                        completed
                          ? 'text-emerald-300'
                          : current
                          ? 'text-white font-semibold'
                          : 'text-slate-500'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {completed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                        ) : current ? (
                          <span className="h-3.5 w-3.5 rounded-full border-2 border-sky-400 border-t-transparent animate-spin shrink-0" />
                        ) : (
                          <span className="h-3.5 w-3.5 rounded-full border border-slate-600 shrink-0" />
                        )}
                        <span>{label}</span>
                      </div>
                      <span className="font-mono text-[11px] tabular-nums">
                        {completed ? 'Done' : current ? 'Scanning' : 'Queued'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Action CTA */}
              <div className="mt-6 flex items-center justify-center">
                {isDone ? (
                  <motion.button
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    type="button"
                    onClick={onApplyMatches}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 shadow-[0_0_28px_rgba(16,185,129,0.4)] transition-all cursor-pointer"
                  >
                    <span>Show Matched Listings</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </motion.button>
                ) : (
                  <p className="text-xs text-slate-400">
                    Analyzing corridor availability…
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
