import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ShieldCheck } from 'lucide-react';

interface PassportStampBadgeProps {
  verified: boolean;
  label?: string;
  sublabel?: string;
  size?: 'sm' | 'md';
  interactive?: boolean;
  onVerify?: () => void;
}

export function PassportStampBadge({
  verified,
  label = 'VERIFIED',
  sublabel = 'STUDMATE',
  size = 'md',
  interactive = false,
  onVerify,
}: PassportStampBadgeProps) {
  const [replayKey, setReplayKey] = useState(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!verified && onVerify) {
      onVerify();
      setReplayKey((k) => k + 1);
      return;
    }
    if (interactive) {
      setReplayKey((k) => k + 1);
    }
  };

  if (!verified) {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-500 hover:text-emerald-700 hover:bg-emerald-50/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{onVerify ? 'Stamp Verified' : 'Pending Check'}</span>
      </button>
    );
  }

  const dim = size === 'sm' ? 'w-14 h-14' : 'w-[72px] h-[72px]';
  const textSize = size === 'sm' ? 'text-[8px]' : 'text-[9px]';
  const mainTextSize = size === 'sm' ? 'text-[9px]' : 'text-[10px]';

  return (
    <motion.button
      key={replayKey}
      type="button"
      onClick={handleClick}
      aria-label={`${label} by ${sublabel}. ${interactive ? 'Click to replay verification stamp.' : ''}`}
      initial={{ scale: 2.1, rotate: -28, opacity: 0 }}
      animate={{ scale: 1, rotate: -10, opacity: 1 }}
      whileHover={interactive ? { scale: 1.07, rotate: -6 } : undefined}
      whileTap={interactive ? { scale: 0.94 } : undefined}
      transition={{
        type: 'spring',
        stiffness: 380,
        damping: 18,
        mass: 0.8,
      }}
      className={`${dim} relative rounded-full border-2 border-emerald-600 text-emerald-700 bg-emerald-50/85 flex flex-col items-center justify-center shrink-0 select-none ${
        interactive ? 'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600' : 'cursor-default'
      }`}
      style={{
        boxShadow: 'inset 0 0 0 2px rgba(16, 185, 129, 0.25)',
      }}
    >
      <span className={`${textSize} font-mono font-semibold tracking-[0.14em] leading-none text-emerald-700`}>
        {sublabel}
      </span>
      <span className="my-0.5 flex items-center justify-center w-4 h-4 rounded-full bg-emerald-600 text-white">
        <Check className="w-2.5 h-2.5" strokeWidth={3} aria-hidden="true" />
      </span>
      <span className={`${mainTextSize} font-mono font-semibold tracking-[0.12em] leading-none text-emerald-800`}>
        {label}
      </span>
    </motion.button>
  );
}
