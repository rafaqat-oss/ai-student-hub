import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Inbox, Loader2, SearchX, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from "react";
import { cx, initials } from "../lib/utils";

/* ---------------- Button ---------------- */

type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "outline" | "violet";
type BtnSize = "sm" | "md" | "lg" | "icon";

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className,
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: BtnSize; loading?: boolean }) {
  const base = "inline-flex items-center justify-center gap-2 font-semibold rounded-[10px] transition-all duration-150 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap";
  const sizes: Record<BtnSize, string> = {
    sm: "h-8 px-3 text-[13px]",
    md: "h-10 px-4 text-sm",
    lg: "h-12 px-6 text-[15px]",
    icon: "h-9 w-9",
  };
  const variants: Record<BtnVariant, string> = {
    primary: "grad-primary text-white shadow-md shadow-indigo-950/20 hover:brightness-110",
    violet: "bg-vio text-white shadow-md shadow-violet-950/20 hover:brightness-110",
    secondary: "bg-royalsoft text-royal hover:brightness-95 dark:hover:brightness-110",
    outline: "border border-line bg-surface text-ink hover:bg-raised",
    ghost: "text-ink2 hover:bg-linesoft hover:text-ink",
    danger: "bg-rose-600 text-white hover:bg-rose-700 shadow-md shadow-rose-900/20",
  };
  return (
    <button className={cx(base, sizes[size], variants[variant], className)} disabled={disabled || loading} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

/* ---------------- Form controls ---------------- */

export function Field({ label, error, hint, children }: { label: string; error?: string | null; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-left">
      <span className="mb-1.5 block text-[13px] font-semibold text-ink2">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-ink3">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-rose-600 dark:text-rose-400">{error}</span>}
    </label>
  );
}

const controlCls =
  "w-full rounded-[10px] border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-ink3 transition-colors focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20";

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx(controlCls, "h-10", className)} {...rest} />;
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cx(controlCls, "min-h-[96px] py-2.5 leading-relaxed", className)} {...rest} />;
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cx(controlCls, "h-10 appearance-none bg-no-repeat pr-8", className)}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238b90b0' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")", backgroundPosition: "right 10px center" }}
      {...rest}>
      {children}
    </select>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx("relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200", checked ? "grad-primary" : "bg-ink3/30")}>
      <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200", checked ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded-md border border-line bg-raised px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink2">{children}</kbd>;
}

/* ---------------- Badge ---------------- */

const tones = {
  royal: "bg-royalsoft text-royal",
  violet: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  green: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  amber: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  red: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  sky: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  gray: "bg-linesoft text-ink2",
} as const;

export function Badge({ tone = "gray", className, children }: { tone?: keyof typeof tones; className?: string; children: ReactNode }) {
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold", tones[tone], className)}>{children}</span>;
}

export function priorityTone(p: string): keyof typeof tones {
  return p === "urgent" ? "red" : p === "high" ? "amber" : p === "medium" ? "sky" : "gray";
}
export function statusTone(s: string): keyof typeof tones {
  return s === "completed" ? "green" : s === "inprogress" ? "amber" : "gray";
}

/* ---------------- Modal ---------------- */

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] flex items-end justify-center bg-[#0a0d1e]/55 p-0 backdrop-blur-[3px] sm:items-center sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={title}
            className={cx("card max-h-[92vh] w-full overflow-hidden rounded-t-2xl sm:rounded-2xl", wide ? "sm:max-w-2xl" : "sm:max-w-md")}
            initial={{ opacity: 0, y: 28, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 380 }}>
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <h2 className="font-display text-[15px] font-semibold text-ink">{title}</h2>
              <button onClick={onClose} aria-label="Close dialog" className="rounded-lg p-1.5 text-ink3 transition-colors hover:bg-linesoft hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[calc(92vh-54px)] overflow-y-auto p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmModal({ open, onClose, onConfirm, title, body, confirmLabel = "Delete" }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; body: string; confirmLabel?: string }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-rose-100 p-2.5 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm leading-relaxed text-ink2">{body}</p>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button variant="danger" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

/* ---------------- States ---------------- */

export function EmptyState({ icon, title, body, action }: { icon?: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
      <div className="mb-1 rounded-2xl bg-royalsoft p-3.5 text-royal">{icon ?? <Inbox className="h-6 w-6" />}</div>
      <h3 className="font-display text-[15px] font-semibold text-ink">{title}</h3>
      <p className="max-w-sm text-sm leading-relaxed text-ink3">{body}</p>
      {action && <div className="mt-3">{action}</div>}
    </motion.div>
  );
}

export function ErrorState({ title = "Something went wrong", body = "We couldn't load this data. Please try again — nothing was lost.", onRetry }: { title?: string; body?: string; onRetry?: () => void }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
      <div className="mb-1 rounded-2xl bg-rose-100 p-3.5 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
        <SearchX className="h-6 w-6" />
      </div>
      <h3 className="font-display text-[15px] font-semibold text-ink">{title}</h3>
      <p className="max-w-sm text-sm leading-relaxed text-ink3">{body}</p>
      {onRetry && <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("skeleton", className)} />;
}

export function SkeletonCard() {
  return (
    <div className="card space-y-3 p-5">
      <Skeleton className="h-4 w-2/5" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-4/5" />
    </div>
  );
}

/* ---------------- Progress ---------------- */

export function ProgressBar({ value, tone = "royal", className }: { value: number; tone?: "royal" | "green" | "amber" | "red" | "violet"; className?: string }) {
  const color = { royal: "grad-primary", green: "bg-emerald-500", amber: "bg-amber-500", red: "bg-rose-500", violet: "bg-vio" }[tone];
  return (
    <div className={cx("h-2 w-full overflow-hidden rounded-full bg-linesoft", className)} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <motion.div className={cx("h-full rounded-full", color)} initial={{ width: 0 }} animate={{ width: `${Math.min(100, Math.max(0, value))}%` }} transition={{ duration: 0.6, ease: "easeOut" }} />
    </div>
  );
}

export function Ring({ value, size = 76, stroke = 8, label }: { value: number; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-linesoft" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round" stroke="url(#ringGrad)"
          initial={{ strokeDasharray: c, strokeDashoffset: c }} animate={{ strokeDashoffset: c - (c * Math.min(100, value)) / 100 }} transition={{ duration: 0.9, ease: "easeOut" }} />
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4338CA" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-[15px] font-bold leading-none text-ink">{Math.round(value)}%</div>
        {label && <div className="mt-0.5 text-[10px] font-medium text-ink3">{label}</div>}
      </div>
    </div>
  );
}

/* ---------------- Avatar ---------------- */

export function Avatar({ name, color, src, size = 36 }: { name: string; color: string; src?: string | null; size?: number }) {
  if (src) return <img src={src} alt={name} width={size} height={size} className="rounded-full object-cover" style={{ width: size, height: size }} />;
  return (
    <div className="flex items-center justify-center rounded-full font-display font-bold text-white" style={{ width: size, height: size, background: color, fontSize: size * 0.36 }} aria-hidden>
      {initials(name || "?")}
    </div>
  );
}

/* ---------------- Tabs / segmented ---------------- */

export function Segmented<T extends string>({ options, value, onChange, className }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={cx("inline-flex items-center gap-1 rounded-xl border border-line bg-raised p-1", className)} role="tablist">
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          className={cx("relative rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors", value === o.value ? "text-white" : "text-ink2 hover:text-ink")}>
          {value === o.value && <motion.span layoutId="seg-pill" className="grad-primary absolute inset-0 rounded-lg" transition={{ type: "spring", damping: 30, stiffness: 400 }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------------- Logo ---------------- */

export function Logo({ size = 34, withText = true, light = false }: { size?: number; withText?: boolean; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
        <defs>
          <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4F46E5" />
            <stop offset="1" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="15" fill="url(#logoGrad)" />
        {/* abstract A — strokes */}
        <path d="M32 13 16.5 50" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" />
        <path d="M32 13l15.5 37" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" opacity="0.92" />
        {/* open-book crossbar */}
        <path d="M22.5 39.5c3.2-1.9 6.4-1.9 9.5 0 3.1-1.9 6.3-1.9 9.5 0v6.4c-3.2-1.9-6.4-1.9-9.5 0-3.1-1.9-6.3-1.9-9.5 0z" fill="#fff" opacity="0.55" />
        {/* neural nodes on left stroke */}
        <circle cx="26.6" cy="25.8" r="2.1" fill="#22D3EE" />
        <circle cx="22.3" cy="35.5" r="1.5" fill="#22D3EE" />
        <circle cx="30.4" cy="17.6" r="1.4" fill="#22D3EE" />
        <path d="M30.4 17.6 26.6 25.8l-4.3 9.7" stroke="#22D3EE" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" fill="none" />
        {/* gold achievement spark */}
        <path d="M46.5 15.5l1.1 2.5 2.5 1.1-2.5 1.1-1.1 2.5-1.1-2.5-2.5-1.1 2.5-1.1z" fill="#FBBF24" />
      </svg>
      {withText && (
        <span className={cx("font-display font-bold uppercase", light ? "text-white" : "text-ink")} style={{ fontSize: size * 0.38, letterSpacing: "0.045em" }}>
          AI Student <span className="text-royal">Hub</span>
        </span>
      )}
    </span>
  );
}

/* ---------------- Misc ---------------- */

export function PageHead({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[26px]">{title}</h1>
        {sub && <p className="mt-1 text-sm text-ink3">{sub}</p>}
      </div>
      {right && <div className="flex items-center gap-2">{right}</div>}
    </div>
  );
}

export function useDebounced<T>(value: T, ms = 250): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
