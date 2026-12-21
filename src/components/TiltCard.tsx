import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  baseRotateX?: number;
  baseRotateY?: number;
  baseRotateZ?: number;
  liftY?: number;
}

export function TiltCard({
  children,
  className = '',
  maxTilt = 6,
  baseRotateX = 0,
  baseRotateY = 0,
  baseRotateZ = 0,
  liftY = -4,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(
    smoothY,
    [0, 1],
    [baseRotateX + maxTilt, baseRotateX - maxTilt]
  );
  const rotateY = useTransform(
    smoothX,
    [0, 1],
    [baseRotateY - maxTilt, baseRotateY + maxTilt]
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div ref={ref} className="perspective-1200">
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileHover={{ y: liftY }}
        style={{
          rotateX,
          rotateY,
          rotateZ: baseRotateZ,
          transformStyle: 'preserve-3d',
        }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}
