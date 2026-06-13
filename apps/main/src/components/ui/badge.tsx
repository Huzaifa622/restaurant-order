import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "accent" | "ok" | "warn" | "danger";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

const variantClass: Record<BadgeVariant, string> = {
  default: "bg-[var(--bg-2)] text-[var(--fg-2)] border-[var(--hairline)]",
  accent: "bg-[var(--accent-soft)] text-[var(--accent)] border-transparent",
  ok: "bg-[oklch(0.55_0.10_150_/_0.12)] text-[var(--ok)] border-transparent",
  warn: "bg-[oklch(0.70_0.13_75_/_0.15)] text-[oklch(0.45_0.13_75)] border-transparent",
  danger: "bg-[oklch(0.55_0.18_25_/_0.12)] text-[var(--danger)] border-transparent",
};

export function Badge({ variant = "default", dot, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-[9px] py-1 rounded-full text-[11px] font-medium tracking-[0.02em] border",
        variantClass[variant],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className="w-1.5 h-1.5 rounded-full bg-current"
          aria-hidden
        />
      )}
      {children}
    </span>
  );
}
