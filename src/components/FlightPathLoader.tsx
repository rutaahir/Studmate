import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send } from 'lucide-react';
import { FLIGHT_STATUS_MESSAGES } from '../data/mockData';

interface FlightPathLoaderProps {
  fromCode: string;
  toCode: string;
  fromCity?: string;
  toCity?: string;
  destinationKey?: string;
  compact?: boolean;
  theme?: 'light' | 'dark';
  customMessages?: string[];
  className?: string;
}

function sampleQuadratic(
  t: number,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number
) {
  const inv = 1 - t;
  const x = inv * inv * x0 + 2 * inv * t * cx + t * t * x1;
  const y = inv * inv * y0 + 2 * inv * t * cy + t * t * y1;
  const dx = 2 * inv * (cx - x0) + 2 * t * (x1 - cx);
  const dy = 2 * inv * (cy - y0) + 2 * t * (y1 - cy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x, y, angle };
}

export function FlightPathLoader({
  fromCode,
  toCode,
  fromCity,
  toCity,
  destinationKey = 'default',
  compact = false,
  theme = 'light',
  customMessages,
  className = '',
}: FlightPathLoaderProps) {
  const isDark = theme === 'dark';
  const messages =
    customMessages && customMessages.length > 0
      ? customMessages
      : FLIGHT_STATUS_MESSAGES[destinationKey] ?? FLIGHT_STATUS_MESSAGES.default;
  const [msgIndex, setMsgIndex] = useState(0);
  const [progress, setProgress] = useState(0.18);

  useEffect(() => {
    setMsgIndex(0);
    const interval = window.setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % messages.length);
    }, 2800);
    return () => window.clearInterval(interval);
  }, [destinationKey, messages.length]);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const duration = 3800;

    const tick = (now: number) => {
      const elapsed = (now - start) % duration;
      const raw = elapsed / duration;
      const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      setProgress(0.06 + eased * 0.88);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [fromCode, toCode]);

  const x0 = 26;
  const y0 = compact ? 52 : 68;
  // Slightly vary arc height by destination code so changing corridor visibly redraws the curve
  const arcLift =
    destinationKey === 'CA' ? 2 : destinationKey === 'AU' ? 14 : destinationKey === 'DE' ? 20 : 6;
  const cx = 160;
  const cy = compact ? 10 : arcLift;
  const x1 = 294;
  const y1 = compact ? 52 : 68;
  const plane = sampleQuadratic(progress, x0, y0, cx, cy, x1, y1);
  const routeKey = `${fromCode}-${toCode}`;

  const gradId = `flight-glow-${routeKey}`;
  const filterId = `arc-blur-${routeKey}`;

  return (
    <div className={`w-full select-none ${className}`}>
      <div className="flex items-end justify-between gap-4">
        <div className="text-left min-w-[60px]">
          <motion.div
            key={`from-${fromCode}`}
            initial={{ opacity: 0.2, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className={`font-mono text-lg sm:text-2xl font-semibold tracking-tight tabular-nums ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            {fromCode}
          </motion.div>
          {fromCity && !compact && (
            <div
              className={`text-xs truncate max-w-[110px] ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {fromCity}
            </div>
          )}
        </div>

        <div className="relative flex-1 min-w-[120px]">
          <svg
            viewBox={`0 0 320 ${compact ? 64 : 84}`}
            className="w-full h-auto overflow-visible"
            role="img"
            aria-label={`Animated flight route from ${fromCode} to ${toCode}`}
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={isDark ? '#60A5FA' : '#1E3A8A'} />
                <stop offset="55%" stopColor={isDark ? '#818CF8' : '#2563EB'} />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
              <filter id={filterId} x="-20%" y="-40%" width="140%" height="180%">
                <feGaussianBlur stdDeviation={isDark ? '3.5' : '1.5'} result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Subtle curved latitude guides for radar depth on dark surfaces */}
            {isDark && !compact && (
              <g stroke="rgba(148,163,184,0.14)" strokeWidth="1" fill="none">
                <path d="M 8 54 Q 160 80 312 54" />
                <path d="M 18 32 Q 160 56 302 32" />
                <line x1="160" y1="6" x2="160" y2="78" strokeDasharray="2 5" />
              </g>
            )}

            {/* Subtle base arc */}
            <path
              d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`}
              fill="none"
              stroke={isDark ? 'rgba(148,163,184,0.2)' : '#E2E8F0'}
              strokeWidth="1.5"
            />

            {/* Redrawing glowing flight corridor */}
            <motion.path
              key={routeKey}
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth={isDark ? '2.4' : '1.85'}
              strokeLinecap="round"
              filter={isDark ? `url(#${filterId})` : undefined}
              opacity={isDark ? '0.92' : '0.85'}
            />

            {/* Animated dashed pulse trail */}
            <path
              d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`}
              fill="none"
              stroke={isDark ? 'rgba(255,255,255,0.55)' : '#2563EB'}
              strokeWidth="1.4"
              strokeDasharray="4 7"
              strokeLinecap="round"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="22"
                to="0"
                dur="1.35s"
                repeatCount="indefinite"
              />
            </path>

            {/* Departure pin */}
            <circle cx={x0} cy={y0} r="4.5" fill={isDark ? '#60A5FA' : '#1E3A8A'} />
            <circle
              cx={x0}
              cy={y0}
              r="9"
              fill={isDark ? '#60A5FA' : '#1E3A8A'}
              fillOpacity={isDark ? '0.22' : '0.12'}
            />

            {/* Arrival pin with subtle expanding radar ring */}
            <circle cx={x1} cy={y1} r="4.5" fill="#10B981" />
            <circle cx={x1} cy={y1} r="8" fill="none" stroke="#10B981" strokeWidth="1.5" opacity="0.6">
              <animate attributeName="r" from="5" to="17" dur="2.1s" repeatCount="indefinite" />
              <animate attributeName="opacity" from="0.7" to="0" dur="2.1s" repeatCount="indefinite" />
            </circle>

            {/* Gliding paper plane */}
            <g transform={`translate(${plane.x}, ${plane.y}) rotate(${plane.angle})`}>
              <circle
                r="13.5"
                fill={isDark ? '#0F1A36' : '#FFFFFF'}
                stroke={isDark ? 'rgba(129,140,248,0.85)' : '#DBEAFE'}
                strokeWidth="1.5"
              />
              <g transform="translate(-7.5, -7.5) rotate(45 7.5 7.5)">
                <Send
                  className={isDark ? 'text-sky-300' : 'text-blue-700'}
                  width={14}
                  height={14}
                  strokeWidth={2}
                />
              </g>
            </g>
          </svg>
        </div>

        <div className="text-right min-w-[60px]">
          <motion.div
            key={`to-${toCode}`}
            initial={{ opacity: 0.2, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className={`font-mono text-lg sm:text-2xl font-semibold tracking-tight tabular-nums ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            {toCode}
          </motion.div>
          {toCity && !compact && (
            <div
              className={`text-xs truncate max-w-[110px] ${
                isDark ? 'text-emerald-300/90' : 'text-slate-500'
              }`}
            >
              {toCity}
            </div>
          )}
        </div>
      </div>

      <div className="mt-2.5 min-h-[20px] flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={`${destinationKey}-${msgIndex}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className={`text-xs font-medium text-center ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {messages[msgIndex]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
