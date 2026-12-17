import type { ReactNode } from "react";
import { useLang } from "../context/LanguageContext";
import { cn, formatNum } from "../lib/format";

export function ScoreRing({
  value,
  size = 132,
  stroke = 9,
  color = "#9a3d61",
  track = "rgba(38,22,31,0.08)",
  label,
  caption,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  label?: ReactNode;
  caption?: string;
}) {
  const { lang } = useLang();
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display text-[30px] leading-none text-ink">
            {label ?? (
              <>
                {formatNum(Math.round(clamped), lang)}
                <span className="ml-0.5 text-sm text-ink-soft">%</span>
              </>
            )}
          </div>
          {caption && <div className="mt-1 text-[10px] uppercase tracking-[0.16em] text-ink-soft">{caption}</div>}
        </div>
      </div>
    </div>
  );
}

export function ProgressBar({
  value,
  color = "#9a3d61",
  className,
  height = 6,
  label,
}: {
  value: number;
  color?: string;
  className?: string;
  height?: number;
  label?: string;
}) {
  const { t } = useLang();
  return (
    <div
      className={cn("w-full overflow-hidden rounded-full bg-ink/[0.07]", className)}
      style={{ height }}
      role="progressbar"
      aria-label={label ?? t("career.res.progress")}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${Math.max(0, Math.min(100, value))}%`, backgroundColor: color }}
      />
    </div>
  );
}
