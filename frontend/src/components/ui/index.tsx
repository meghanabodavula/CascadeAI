import { cn } from "@/lib/utils";
import type { CascadeNodeState, InterventionPriority } from "@/types";

// ==============================================================
// UI Primitives — Sora Font & Vision Pro Pill Buttons (32px Card Radius)
// Colors: Blue (primary action), Red (danger), Orange (warning), Green (safe)
// ==============================================================

// ---------------------------------------------------------------
// Badge
// ---------------------------------------------------------------

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "state" | "priority" | "domain" | "outline";
  state?: CascadeNodeState;
  priority?: InterventionPriority;
  className?: string;
}

const STATE_STYLES: Record<CascadeNodeState, string> = {
  normal:   "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 backdrop-blur-[24px]",
  stressed: "bg-amber-500/15 text-amber-400 border border-amber-500/30 backdrop-blur-[24px]",
  critical: "bg-orange-500/15 text-orange-400 border border-orange-500/30 backdrop-blur-[24px]",
  failed:   "bg-red-500/15 text-red-400 border border-red-500/30 backdrop-blur-[24px]",
};

const PRIORITY_STYLES: Record<InterventionPriority, string> = {
  critical: "bg-red-500/15 text-red-400 border border-red-500/30 backdrop-blur-[24px]",
  high:     "bg-orange-500/15 text-orange-400 border border-orange-500/30 backdrop-blur-[24px]",
  medium:   "bg-amber-500/15 text-amber-400 border border-amber-500/30 backdrop-blur-[24px]",
  low:      "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 backdrop-blur-[24px]",
};

export function Badge({ children, variant = "default", state, priority, className }: BadgeProps) {
  const base = "inline-flex items-center px-3.5 py-1 rounded-full text-xs font-bold font-sans tracking-wide";

  let variantClass = "bg-gray-900/60 text-slate-300 border border-white/[0.08] backdrop-blur-[24px]";
  if (variant === "state" && state)     variantClass = STATE_STYLES[state];
  if (variant === "priority" && priority) variantClass = PRIORITY_STYLES[priority];
  if (variant === "domain")  variantClass = "bg-sky-500/15 text-sky-400 border border-sky-400/30 backdrop-blur-[24px]";
  if (variant === "outline") variantClass = "bg-transparent text-slate-300 border border-white/20";

  return <span className={cn(base, variantClass, className)}>{children}</span>;
}

// ---------------------------------------------------------------
// Button — Rounded Pill Buttons (Pills + Gradient + Glow on Hover)
// ---------------------------------------------------------------

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  children: React.ReactNode;
}

const BUTTON_VARIANTS = {
  primary:   "bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-extrabold shadow-[0_0_25px_rgba(56,189,248,0.3)] hover:shadow-[0_0_35px_rgba(56,189,248,0.5)] hover:scale-[1.02] active:scale-[0.98]",
  secondary: "bg-white/10 hover:bg-white/20 text-white border border-white/15 backdrop-blur-md rounded-full font-bold hover:scale-[1.02] active:scale-[0.98]",
  ghost:     "bg-transparent text-slate-300 hover:text-white hover:bg-white/10 font-bold hover:scale-[1.02] active:scale-[0.98]",
  danger:    "bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-extrabold shadow-[0_0_25px_rgba(239,68,68,0.3)] hover:scale-[1.02] active:scale-[0.98]",
};

const BUTTON_SIZES = {
  sm: "px-4 py-2 text-xs gap-1.5 rounded-full",
  md: "px-5 py-2.5 text-sm gap-2 rounded-full",
  lg: "px-7 py-3.5 text-base gap-2.5 rounded-full",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sky-400/50 disabled:opacity-50 disabled:cursor-not-allowed",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
      )}
      {children}
    </button>
  );
}

// ---------------------------------------------------------------
// Card (32px Radius + 24px Glass Blur)
// ---------------------------------------------------------------

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className, hover = false, ...props }: CardProps) {
  return (
    <div className={cn(hover ? "card-hover" : "card", "p-8", className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mb-4", className)}>{children}</div>;
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h3 className={cn("text-base font-extrabold text-white tracking-tight font-sans", className)}>{children}</h3>;
}

export function CardContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("space-y-4", className)}>{children}</div>;
}

// ---------------------------------------------------------------
// Progress & Separator
// ---------------------------------------------------------------

export function Progress({ value = 0, className }: { value: number; className?: string }) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={cn("h-2.5 w-full rounded-full bg-slate-900/80 overflow-hidden border border-white/10", className)}>
      <div
        className="h-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all duration-500 rounded-full shadow-[0_0_15px_rgba(56,189,248,0.5)]"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Separator({ className }: { className?: string }) {
  return <hr className={cn("border-white/[0.08] my-6", className)} />;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton h-4 w-full", className)} />;
}
