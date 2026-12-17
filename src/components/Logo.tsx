import { useLang } from "../context/LanguageContext";
import { cn } from "../lib/format";

export function FlowerMark({
  className,
  strokeWidth = 1.4,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <path
            key={angle}
            d="M20 20C20 14.5 22.8 10.5 20 6.2C17.2 10.5 20 14.5 20 20Z"
            transform={`rotate(${angle} 20 20)`}
          />
        ))}
      </g>
      <circle cx="20" cy="20" r="2.1" fill="currentColor" />
    </svg>
  );
}

export function Logo({
  tone = "light",
  compact = false,
  className,
}: {
  tone?: "light" | "dark";
  compact?: boolean;
  className?: string;
}) {
  const { lang, t } = useLang();
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span
        className={cn(
          "relative grid h-11 w-11 shrink-0 place-items-center rounded-full",
          tone === "light"
            ? "bg-gradient-to-br from-rose via-berry to-plum text-cream shadow-berry"
            : "bg-white/10 text-blush ring-1 ring-white/20",
        )}
      >
        <FlowerMark className="h-7 w-7" />
      </span>
      {!compact && (
        <div className="leading-none">
          <div
            className={cn(
              "font-display text-[26px] tracking-[0.16em]",
              tone === "light" ? "text-ink" : "text-cream",
            )}
          >
            HER
          </div>
          <div
            className={cn(
              "mt-1.5 text-[9px]",
              lang === "en" && "uppercase tracking-[0.24em]",
              tone === "light" ? "text-ink-soft" : "text-cream/45",
            )}
          >
            {t("app.tagline")}
          </div>
        </div>
      )}
    </div>
  );
}
