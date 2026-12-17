const MOUTHS: Record<number, string> = {
  1: "M8.6 16.6c1.9-1.9 4.9-1.9 6.8 0",
  2: "M8.9 16.4c1.8-.9 4.4-.9 6.2 0",
  3: "M9 15.9h6",
  4: "M8.8 14.9c1.9 1.8 4.5 1.8 6.4 0",
  5: "M8.2 14.4c2.3 2.6 5.3 2.6 7.6 0",
};

export function MoodFace({
  value,
  size = 40,
  color = "#9a3d61",
  soft = "#f6e2e1",
  className,
}: {
  value: number;
  size?: number;
  color?: string;
  soft?: string;
  className?: string;
}) {
  const mouth = MOUTHS[value] ?? MOUTHS[3];
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <circle cx="12" cy="12" r="10.4" fill={soft} />
      <circle cx="12" cy="12" r="10.4" stroke={color} strokeOpacity="0.22" strokeWidth="0.9" />
      {value === 5 ? (
        <g stroke={color} strokeWidth="1.5" strokeLinecap="round">
          <path d="M7.7 10.5c.6-.8 1.6-.8 2.2 0" />
          <path d="M14.1 10.5c.6-.8 1.6-.8 2.2 0" />
        </g>
      ) : value === 1 ? (
        <g stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.9">
          <path d="M7.8 10.2l2.1.4" />
          <path d="M16.2 10.2l-2.1.4" />
        </g>
      ) : (
        <g fill={color}>
          <circle cx="8.9" cy="10.1" r="1.05" />
          <circle cx="15.1" cy="10.1" r="1.05" />
        </g>
      )}
      <path d={mouth} stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      {value === 5 && (
        <g stroke={color} strokeWidth="0.9" strokeLinecap="round" opacity="0.5">
          <path d="M12 1.9v1.1" />
          <path d="M4.6 4.1l.8.8" />
          <path d="M19.4 4.1l-.8.8" />
        </g>
      )}
    </svg>
  );
}
