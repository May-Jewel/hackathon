import type { ReactNode } from "react";
import { cn } from "../lib/format";
import { TodayMoodFlower } from "./TodayMoodFlower";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 animate-fade-up sm:mb-8">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
          <h1 className="font-display text-[34px] leading-[1.02] tracking-[-0.015em] text-ink sm:text-[44px]">
            {title}
          </h1>
        </div>
        <TodayMoodFlower />
      </div>
      {(subtitle || actions) && (
        <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          {subtitle ? (
            <p className="max-w-2xl text-[13px] leading-relaxed text-ink-soft sm:text-[14px]">
              {subtitle}
            </p>
          ) : (
            <span />
          )}
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-end justify-between gap-4", className)}>
      <div>
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h2 className="font-display text-[23px] leading-tight text-ink sm:text-[26px]">{title}</h2>
        {description && <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Tag({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "berry" | "sage" | "gold" | "plum" | "outline";
  className?: string;
}) {
  const tones = {
    neutral: "bg-ink/[0.05] text-ink-soft",
    berry: "bg-blush text-berry-dark",
    sage: "bg-sage-soft text-sage",
    gold: "bg-gold-soft text-[#8a6a2f]",
    plum: "bg-plum/10 text-plum",
    outline: "border border-ink/15 text-ink-soft",
  };
  return <span className={cn("chip", tones[tone], className)}>{children}</span>;
}

export function IconButton({
  label,
  onClick,
  children,
  className,
  active = false,
}: {
  label: string;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full border transition",
        active
          ? "border-berry/30 bg-blush text-berry-dark"
          : "border-ink/10 bg-paper/70 text-ink-soft hover:border-ink/20 hover:text-ink",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-cream/40 px-6 py-10 text-center">
      <div className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-blush/70 text-berry">
        {icon}
      </div>
      <p className="font-display text-lg text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-[12px] leading-relaxed text-ink-soft">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function FieldLabel({
  children,
  hint,
  htmlFor,
}: {
  children: ReactNode;
  hint?: string;
  htmlFor?: string;
}) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="text-[12px] font-semibold text-ink">
        {children}
      </label>
      {hint && <span className="text-[10.5px] text-ink-soft">{hint}</span>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-ink/[0.06]", className)} />;
}
