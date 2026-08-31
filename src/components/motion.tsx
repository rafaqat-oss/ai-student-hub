/* ============================================================
   AI Student Hub — shared motion system
   Centralized timing tokens + reusable animation components.
   GPU-friendly (transform/opacity only). Reduced-motion is
   honored globally via MotionConfig in App.tsx.
   ============================================================ */

import { motion, useInView, type Variants } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cx } from "../lib/utils";

/* ---------------- tokens ---------------- */

export const T = {
  fast: 0.18,
  normal: 0.28,
  slow: 0.5,
  reveal: 0.6,
  easeOut: [0.21, 0.65, 0.3, 1] as [number, number, number, number],
  easeInOut: [0.45, 0.05, 0.25, 1] as [number, number, number, number],
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: T.slow, ease: T.easeOut } },
};

export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: T.normal + 0.12, ease: T.easeOut } },
};

/* ---------------- scroll reveal ---------------- */

export function FadeIn({ children, delay = 0, className, y = 22 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: T.reveal - 0.1, delay, ease: T.easeOut }}>
      {children}
    </motion.div>
  );
}

export function Stagger({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} variants={staggerParent} initial="hidden" whileInView="show"
      viewport={{ once: true, margin: "-60px" }} transition={{ delay }}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={staggerChild}>
      {children}
    </motion.div>
  );
}

/* ---------------- page transition ---------------- */

export function PageFade({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }} transition={{ duration: T.normal, ease: T.easeOut }}>
      {children}
    </motion.div>
  );
}

/* ---------------- animated counter ---------------- */

export function Counter({ value, decimals = 0, suffix = "", prefix = "", className, duration = 0.9 }: {
  value: number; decimals?: number; suffix?: string; prefix?: string; className?: string; duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);
  return (
    <span ref={ref} className={className}>
      {prefix}{display.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}
    </span>
  );
}

/* ---------------- animated progress bar ---------------- */

export function ProgressBar({ pct, className, barClassName, delay = 0 }: { pct: number; className?: string; barClassName?: string; delay?: number }) {
  return (
    <div className={cx("h-2 overflow-hidden rounded-full bg-linesoft", className)}>
      <motion.div initial={{ width: 0 }} whileInView={{ width: `${Math.min(100, Math.max(0, pct))}%` }} viewport={{ once: true }}
        transition={{ duration: 0.8, delay, ease: T.easeInOut }}
        className={cx("h-full rounded-full grad-primary", barClassName)} />
    </div>
  );
}

/* ---------------- AI typing indicator ---------------- */

export function TypingDots({ className }: { className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1", className)} aria-label="AI is thinking">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
          transition={{ repeat: Infinity, duration: 1.05, delay: i * 0.16, ease: "easeInOut" }}
          className="h-1.5 w-1.5 rounded-full bg-current" />
      ))}
    </span>
  );
}

/* ---------------- animated checkmark ---------------- */

export function AnimatedCheck({ className, size = 18 }: { className?: string; size?: number }) {
  return (
    <motion.span initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", damping: 12, stiffness: 260 }} className={cx("inline-flex", className)}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
        <motion.path d="M4.5 12.5l5 5 10-11" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }} />
      </svg>
    </motion.span>
  );
}

/* ---------------- subtle error shake ---------------- */

export function Shake({ children, trigger, className }: { children: ReactNode; trigger: number; className?: string }) {
  return (
    <motion.div key={trigger} className={className}
      animate={trigger > 0 ? { x: [0, -6, 5, -3, 2, 0] } : undefined}
      transition={{ duration: 0.32, ease: "easeInOut" }}>
      {children}
    </motion.div>
  );
}

/* ---------------- pulsing flame (streak) ---------------- */

export function PulseFlame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.span className={cx("inline-flex", className)} animate={{ scale: [1, 1.12, 1] }}
      transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}>
      {children}
    </motion.span>
  );
}

/* ---------------- skeleton ---------------- */

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("skeleton bg-linesoft", className)} />;
}

/* ---------------- gentle float (decorative) ---------------- */

export function Float({ children, className, amp = 8, dur = 6, delay = 0 }: { children: ReactNode; className?: string; amp?: number; dur?: number; delay?: number }) {
  return (
    <motion.div className={className} animate={{ y: [0, -amp, 0] }}
      transition={{ repeat: Infinity, duration: dur, delay, ease: "easeInOut" }}>
      {children}
    </motion.div>
  );
}

/* ---------------- XP float-up ---------------- */

export function XpFloat({ show, amount = 10 }: { show: boolean; amount?: number }) {
  if (!show) return null;
  return (
    <motion.span initial={{ opacity: 0, y: 6, scale: 0.8 }} animate={{ opacity: [0, 1, 1, 0], y: [6, -10, -26, -44], scale: 1 }}
      transition={{ duration: 1.5, times: [0, 0.15, 0.6, 1], ease: "easeOut" }}
      className="pointer-events-none absolute left-1/2 top-1/3 z-30 -translate-x-1/2 rounded-full grad-gold px-3 py-1 font-display text-[13px] font-bold text-white shadow-lg">
      +{amount} XP
    </motion.span>
  );
}

export { motion, Check };
