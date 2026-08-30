/* ============================================================
   AI Student Hub — brand emblems
   CertSeal: official circular certificate emblem
   (open book + graduation cap + neural pattern, gold/blue)
   ============================================================ */

export function CertSeal({ size = 120, id = "seal", className }: { size?: number; id?: string; className?: string }) {
  const g = `${id}-gold`;
  const top = `${id}-arc-top`;
  const bot = `${id}-arc-bot`;
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" className={className} role="img" aria-label="AI Student Hub — Certified Learner seal">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F7D479" />
          <stop offset="0.5" stopColor="#D9A72E" />
          <stop offset="1" stopColor="#8A6A1B" />
        </linearGradient>
        <path id={top} d="M 22 70 A 48 48 0 0 1 118 70" fill="none" />
        <path id={bot} d="M 27 70 A 43 43 0 0 0 113 70" fill="none" />
      </defs>
      <circle cx="70" cy="70" r="67" fill={`url(#${g})`} />
      <circle cx="70" cy="70" r="62" fill="#101A3E" />
      <circle cx="70" cy="70" r="55" fill="none" stroke="#D9A72E" strokeWidth="1" strokeDasharray="2.5 3" opacity="0.8" />
      <text fontSize="11.5" fontWeight="700" fill="#F2CE6B" letterSpacing="3">
        <textPath href={`#${top}`} startOffset="50%" textAnchor="middle">AI STUDENT HUB</textPath>
      </text>
      <text fontSize="8.6" fontWeight="700" fill="#9DB4E8" letterSpacing="2.2">
        <textPath href={`#${bot}`} startOffset="50%" textAnchor="middle">CERTIFIED LEARNER</textPath>
      </text>
      {/* open book */}
      <path d="M41 84c9.5-4.6 19.5-4.6 29 0 9.5-4.6 19.5-4.6 29 0v13.5c-9.5-4.6-19.5-4.6-29 0-9.5-4.6-19.5-4.6-29 0z" fill="#FFFFFF" opacity="0.96" />
      <path d="M70 84v13.5" stroke="#101A3E" strokeWidth="1.6" />
      {/* graduation cap */}
      <path d="M70 42 45 53.5 70 65l25-11.5z" fill="#F2CE6B" />
      <path d="M57 61.5v7.2c0 4 5.8 7 13 7s13-3 13-7v-7.2L70 67z" fill="#F2CE6B" opacity="0.75" />
      <path d="M93 56v10" stroke="#F2CE6B" strokeWidth="2" strokeLinecap="round" />
      <circle cx="93" cy="68.5" r="2.4" fill="#F2CE6B" />
      {/* neural nodes */}
      <g stroke="#4FD1E8" strokeWidth="1.3" opacity="0.95">
        <path d="M40 50 47 43M40 50l-1 9M47 43l9-2" fill="none" strokeLinecap="round" />
      </g>
      <circle cx="40" cy="50" r="2.6" fill="#4FD1E8" />
      <circle cx="47" cy="43" r="2" fill="#4FD1E8" />
      <circle cx="39" cy="59" r="1.7" fill="#4FD1E8" />
      <circle cx="56" cy="41" r="1.7" fill="#4FD1E8" />
      {/* side stars */}
      <path d="M33 73l1.2 2.6 2.6 1.2-2.6 1.2L33 80.6l-1.2-2.6-2.6-1.2 2.6-1.2z" fill="#F2CE6B" />
      <path d="M107 73l1.2 2.6 2.6 1.2-2.6 1.2-1.2 2.6-1.2-2.6-2.6-1.2 2.6-1.2z" fill="#F2CE6B" />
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
