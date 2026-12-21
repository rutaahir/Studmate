import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ShieldCheck, Zap, PlaneLanding } from 'lucide-react';
import { TIMELINE_STEPS } from '../data/mockData';

const STEP_ICONS = [ShieldCheck, Zap, PlaneLanding];

export function RouteTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 78%', 'end 65%'],
  });
  const smoothScale = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <div ref={containerRef} className="relative">
      {/* Static dotted track */}
      <div
        className="absolute left-[23px] sm:left-[27px] top-6 bottom-6 border-l-2 border-dotted border-slate-300"
        aria-hidden="true"
      />
      {/* Scroll-linked animated progress line */}
      <motion.div
        style={{ scaleY: smoothScale, transformOrigin: 'top' }}
        className="absolute left-[23px] sm:left-[27px] top-6 bottom-6 w-[2px] bg-gradient-to-b from-blue-900 via-blue-600 to-emerald-500"
        aria-hidden="true"
      />

      <ol className="space-y-10 sm:space-y-12">
        {TIMELINE_STEPS.map((step, idx) => {
          const Icon = STEP_ICONS[idx] ?? ShieldCheck;
          return (
            <motion.li
              key={step.stepNumber}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="relative pl-16 sm:pl-20"
            >
              {/* Waypoint marker */}
              <div className="absolute left-0 top-0.5 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-white border border-slate-200 shadow-sm">
                <Icon
                  className={`h-5 w-5 sm:h-6 sm:w-6 ${
                    idx === 2 ? 'text-emerald-600' : idx === 1 ? 'text-amber-500' : 'text-blue-900'
                  }`}
                  aria-hidden="true"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-6 border-b border-slate-200/80 last:border-b-0">
                <div className="max-w-xl">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-blue-900 tabular-nums">
                      {step.stepNumber}.
                    </span>
                    <span className="font-medium text-slate-600">{step.code}</span>
                  </div>
                  <h3 className="mt-1 text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[15px] font-medium text-slate-700">{step.subtitle}</p>
                  <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-slate-600">
                    {step.description}
                  </p>
                </div>

                <div className="sm:text-right sm:max-w-[220px] shrink-0 pt-2 sm:pt-0">
                  <p className="text-xs font-medium text-emerald-700">{step.protectionDetail}</p>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
