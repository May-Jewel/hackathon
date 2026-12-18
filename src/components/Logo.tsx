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
  compact = false,
  className,
}: {
  tone?: "light" | "dark";
  compact?: boolean;
  className?: string;
}) {
  return (
    <img
      src="/test.png"
      alt="Halcyon"
      className={cn(
        "block h-16 max-w-full object-contain",
        compact && "h-12",
        className,
      )}
    />
  );
}
