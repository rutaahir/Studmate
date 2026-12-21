import { motion } from 'framer-motion';
import { Lock, ArrowUpRight } from 'lucide-react';
import { formatCountdown } from '../data/mockData';

interface EarlyAccessLockProps {
  remainingSeconds: number;
  onUpgradeClick?: () => void;
  compact?: boolean;
  variant?: 'light' | 'dark';
}

export function EarlyAccessLock({
  remainingSeconds,
  onUpgradeClick,
  compact = false,
  variant = 'light',
}: EarlyAccessLockProps) {
  const isDark = variant === 'dark';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className={`absolute inset-0 z-10 flex flex-col justify-center rounded-b-xl backdrop-blur-[8px] border-t ${
        isDark
          ? 'bg-[#0b1120]/78 border-amber-400/35'
          : 'bg-white/76 border-amber-300/75'
      } ${compact ? 'px-4 py-3' : 'px-5 py-4'}`}
      style={{
        boxShadow: isDark
          ? 'inset 0 0 36px rgba(245, 158, 11, 0.16)'
          : 'inset 0 0 28px rgba(245, 158, 11, 0.15)',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div
            className={`flex items-center gap-1.5 text-xs font-semibold ${
              isDark ? 'text-amber-300' : 'text-amber-800'
            }`}
          >
            <Lock
              className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}
              aria-hidden="true"
            />
            <span className="whitespace-nowrap">24h Early Access</span>
          </div>
          <p
            className={`mt-1 font-mono text-xs sm:text-[13px] font-medium tabular-nums whitespace-nowrap ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Unlocks in {formatCountdown(remainingSeconds)}
          </p>
        </div>

        {onUpgradeClick && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUpgradeClick();
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.32)] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <span>Unlock Now</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </motion.div>
  );
}
