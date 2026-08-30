/* ============================================================
   AI Student Hub — brand emblems
   CertSeal: official circular certificate emblem built on the
   new "A" mark (A + open book + neural nodes + gold spark)
   ============================================================ */

export function CertSeal({ size = 120, id = "seal", className }: { size?: number; id?: string; className?: string }) {
  const ring = `${id}-ring`;
  const top = `${id}-arc-top`;
  const bot = `${id}-arc-bot`;
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" className={className} role="img" aria-label="AI Student Hub — Certified Learner seal">
      <defs>
        <linearGradient id={ring} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FCD34D" />
          <stop offset="0.5" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#B45309" />
        </linearGradient>
        <path id={top} d="M 22 70 A 48 48 0 0 1 118 70" fill="none" />
        <path id={bot} d="M 27 70 A 43 43 0 0 0 113 70" fill="none" />
      </defs>
      {/* gold ring + deep-navy field */}
      <circle cx="70" cy="70" r="67" fill={`url(#${ring})`} />
      <circle cx="70" cy="70" r="61.5" fill="#101736" />
      <circle cx="70" cy="70" r="55" fill="none" stroke="#F59E0B" strokeWidth="1" strokeDasharray="2.5 3.2" opacity="0.85" />
      {/* arc text */}
      <text fontSize="11.5" fontWeight="700" fill="#FBBF24" letterSpacing="3">
        <textPath href={`#${top}`} startOffset="50%" textAnchor="middle">AI STUDENT HUB</textPath>
      </text>
      <text fontSize="8.4" fontWeight="700" fill="#A5B4FC" letterSpacing="2.4">
        <textPath href={`#${bot}`} startOffset="50%" textAnchor="middle">CERTIFIED LEARNER</textPath>
      </text>
      {/* the A mark */}
      <path d="M70 34 55.5 74" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
      <path d="M70 34l14.5 40" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.92" />
      <path d="M61 63.5c3-1.8 6-1.8 9 0 3-1.8 6-1.8 9 0v6c-3-1.8-6-1.8-9 0-3-1.8-6-1.8-9 0z" fill="#FFFFFF" opacity="0.5" />
      {/* neural nodes */}
      <circle cx="65" cy="47.5" r="2" fill="#22D3EE" />
      <circle cx="61" cy="57.5" r="1.5" fill="#22D3EE" />
      <circle cx="68.5" cy="39" r="1.4" fill="#22D3EE" />
      <path d="M68.5 39 65 47.5l-4 10" stroke="#22D3EE" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" fill="none" />
      {/* gold spark */}
      <path d="M84 38l1 2.3 2.3 1-2.3 1-1 2.3-1-2.3-2.3-1 2.3-1z" fill="#FBBF24" />
      {/* flanking stars */}
      <path d="M33 75l1.2 2.6 2.6 1.2-2.6 1.2L33 82.6l-1.2-2.6-2.6-1.2 2.6-1.2z" fill="#FBBF24" />
      <path d="M107 75l1.2 2.6 2.6 1.2-2.6 1.2-1.2 2.6-1.2-2.6-2.6-1.2 2.6-1.2z" fill="#FBBF24" />
    </svg>
  );
}

/* Small 4-point spark used across the brand */
export function Spark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor" />
    </svg>
  );
}
