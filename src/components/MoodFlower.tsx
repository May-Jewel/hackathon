import { useId } from "react";

/**
 * A little botanical reading of today's mood check-in.
 *
 *  1 Low      — wilted, hanging head, fallen petals, dull sage leaves
 *  2 Tender   — drooping, half-open bud
 *  3 Okay     — upright, gently opening
 *  4 Good     — fresh and blooming
 *  5 Radiant  — full bloom with sparkles
 *  null       — a closed bud waiting for today's check-in
 *
 * Shown on the right side of the page header line (opposite the greeting/title)
 * on every app page. The SVG itself is decorative (aria-hidden); the link that
 * wraps it carries an accessible name describing the current state.
 */

interface Palette {
  petal: string;
  petalLight: string;
  center: string;
  centerLight: string;
  leaf: string;
  leafDark: string;
  stem: string;
  halo: string;
  shadow: string;
}

interface LeafSpec {
  x: number;
  y: number;
  angle: number;
  scale: number;
  left?: boolean;
}

interface FallenPetal {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  light?: boolean;
}

interface Sparkle {
  x: number;
  y: number;
  scale: number;
}

interface FlowerSpec {
  stem: string;
  headX: number;
  headY: number;
  tilt: number;
  /** Degrees of each petal, measured clockwise from "up". Omit for an even radial ring. */
  angles?: number[];
  petals: number;
  petalLength: number;
  petalWidth: number;
  innerPetals?: number;
  innerLength?: number;
  innerWidth?: number;
  /** Draw the centre behind the petals (for half-open buds). */
  centreBehind?: boolean;
  centerRadius: number;
  sepals?: boolean;
  /** Render a closed teardrop bud instead of petals. */
  bud?: boolean;
  leaves: LeafSpec[];
  fallen?: FallenPetal[];
  sparkles?: Sparkle[];
  palette: Palette;
}

const LEAF_PATH = "M0 0 C 10 -13, 28 -15, 38 -2 C 27 8, 10 8, 0 0 Z";
const LEAF_RIB = "M4 -0.5 C 13 -2.5, 24 -3.5, 33 -2.2";
const BUD_PATH = "M0 23 C -15 13, -13 -10, 0 -23 C 13 -10, 15 13, 0 23 Z";

function petalPath(length: number, width: number): string {
  return `M0 0 C ${-width} ${-length * 0.3}, ${-width * 0.92} ${-length * 0.78}, 0 ${-length} C ${width * 0.92} ${-length * 0.78}, ${width} ${-length * 0.3}, 0 0 Z`;
}

const FRESH = {
  leaf: "#4f8161",
  leafDark: "#3a674b",
  stem: "#4f8161",
};

const FLOWERS: Record<number, FlowerSpec> = {
  5: {
    stem: "M110 162 C 102 134, 104 100, 111 64",
    headX: 111,
    headY: 60,
    tilt: 0,
    petals: 10,
    petalLength: 46,
    petalWidth: 15.5,
    innerPetals: 10,
    innerLength: 29,
    innerWidth: 10,
    centerRadius: 10.5,
    leaves: [
      { x: 107, y: 131, angle: 24, scale: 1.0, left: true },
      { x: 110, y: 116, angle: -26, scale: 0.86 },
    ],
    sparkles: [
      { x: 54, y: 54, scale: 1.1 },
      { x: 170, y: 38, scale: 0.9 },
      { x: 180, y: 88, scale: 0.65 },
    ],
    palette: {
      petal: "#c56b97",
      petalLight: "#f9d7e5",
      center: "#edb84f",
      centerLight: "#fbdf9c",
      ...FRESH,
      halo: "#f6dfe8",
      shadow: "#ecdfe6",
    },
  },
  4: {
    stem: "M110 162 C 102 136, 104 104, 110 74",
    headX: 110,
    headY: 70,
    tilt: -4,
    petals: 8,
    petalLength: 42,
    petalWidth: 15.5,
    innerPetals: 8,
    innerLength: 25,
    innerWidth: 9.5,
    centerRadius: 10.5,
    leaves: [
      { x: 107, y: 132, angle: 22, scale: 0.95, left: true },
      { x: 109, y: 117, angle: -21, scale: 0.8 },
    ],
    sparkles: [{ x: 172, y: 48, scale: 0.8 }],
    palette: {
      petal: "#6f9f82",
      petalLight: "#d3e9d8",
      center: "#edb84f",
      centerLight: "#fbdf9c",
      leaf: "#4f8161",
      leafDark: "#3a674b",
      stem: "#4f8161",
      halo: "#e3efe7",
      shadow: "#e2e9e2",
    },
  },
  3: {
    stem: "M110 162 C 102 138, 104 112, 110 90",
    headX: 110,
    headY: 86,
    tilt: 4,
    petals: 6,
    petalLength: 35,
    petalWidth: 15,
    centerRadius: 11,
    leaves: [
      { x: 107, y: 132, angle: 13, scale: 0.9, left: true },
      { x: 109, y: 119, angle: -9, scale: 0.76 },
    ],
    palette: {
      petal: "#d2a35d",
      petalLight: "#f9e8c8",
      center: "#b47c2c",
      centerLight: "#e9c782",
      leaf: "#5c8f6d",
      leafDark: "#456f53",
      stem: "#5c8f6d",
      halo: "#f7ecd9",
      shadow: "#efe5d8",
    },
  },
  2: {
    stem: "M110 162 C 102 140, 105 112, 122 94",
    headX: 123,
    headY: 92,
    tilt: 26,
    angles: [-30, 0, 30],
    petals: 3,
    petalLength: 34,
    petalWidth: 17,
    centreBehind: true,
    centerRadius: 9,
    sepals: true,
    leaves: [
      { x: 108, y: 134, angle: -12, scale: 0.86, left: true },
      { x: 109, y: 121, angle: 14, scale: 0.72 },
    ],
    palette: {
      petal: "#c98393",
      petalLight: "#f4d8dd",
      center: "#dfb163",
      centerLight: "#f2d69c",
      leaf: "#7fa084",
      leafDark: "#64856a",
      stem: "#7fa084",
      halo: "#f6e2e4",
      shadow: "#efe0e2",
    },
  },
  1: {
    stem: "M110 162 C 102 138, 102 108, 126 106 C 131 106, 134 109, 136 113",
    headX: 136,
    headY: 114,
    tilt: 112,
    angles: [-34, 0, 34],
    petals: 3,
    petalLength: 31,
    petalWidth: 12,
    centreBehind: true,
    centerRadius: 8,
    sepals: true,
    leaves: [
      { x: 108, y: 135, angle: -32, scale: 0.84, left: true },
      { x: 109, y: 122, angle: 34, scale: 0.7 },
    ],
    fallen: [
      { x: 82, y: 166, rotate: -78, scale: 0.56, light: true },
      { x: 150, y: 170, rotate: 84, scale: 0.48 },
    ],
    palette: {
      petal: "#9d90aa",
      petalLight: "#dcd5e3",
      center: "#a99bb3",
      centerLight: "#c9bfd0",
      leaf: "#9aa591",
      leafDark: "#7c8774",
      stem: "#9aa591",
      halo: "#ebe5ef",
      shadow: "#e8e3e8",
    },
  },
};

/** No check-in yet today: a quiet closed bud, waiting. */
const SPROUT: FlowerSpec = {
  stem: "M110 162 C 106 148, 105 134, 110 122",
  headX: 110,
  headY: 105,
  tilt: -5,
  petals: 0,
  petalLength: 23,
  petalWidth: 14,
  bud: true,
  centerRadius: 0,
  sepals: true,
  leaves: [
    { x: 107, y: 140, angle: 18, scale: 0.8, left: true },
    { x: 109, y: 132, angle: -16, scale: 0.68 },
  ],
  palette: {
    petal: "#a9c2a9",
    petalLight: "#e4efe2",
    center: "#c3a56c",
    centerLight: "#e8d6ac",
    leaf: "#5c8f6d",
    leafDark: "#456f53",
    stem: "#5c8f6d",
    halo: "#e8f0e6",
    shadow: "#e6eae3",
  },
};

function Leaf({ leaf, fill, rib }: { leaf: LeafSpec; fill: string; rib: string }) {
  const { x, y, angle, scale, left } = leaf;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${left ? -scale : scale} ${scale})`}>
      <path d={LEAF_PATH} fill={fill} />
      <path d={LEAF_RIB} stroke={rib} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.8" />
    </g>
  );
}

export function MoodFlower({
  value,
  className,
}: {
  /** Today's mood (1–5), or null when there has been no check-in today. */
  value: number | null;
  className?: string;
}) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const spec =
    value == null ? SPROUT : (FLOWERS[Math.round(value)] ?? FLOWERS[3]);
  const p = spec.palette;
  const petals = spec.angles ?? Array.from({ length: spec.petals }, (_, i) => (i * 360) / spec.petals);
  const queryInner = spec.innerPetals ?? 0;
  const innerPetals =
    queryInner > 0
      ? Array.from(
          { length: queryInner },
          (_, i) => ((i + 0.5) * 360) / queryInner,
        )
      : [];

  const centre = spec.centerRadius > 0 && (
    <g>
      <circle r={spec.centerRadius} fill={p.center} />
      <circle
        cx={-spec.centerRadius * 0.26}
        cy={-spec.centerRadius * 0.3}
        r={spec.centerRadius * 0.42}
        fill={p.centerLight}
        opacity="0.85"
      />
    </g>
  );

  return (
    <svg
      viewBox="44 8 144 170"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <radialGradient
          id={`${uid}-halo`}
          gradientUnits="userSpaceOnUse"
          cx={spec.headX}
          cy={spec.headY}
          r="80"
        >
          <stop offset="0%" stopColor={p.halo} stopOpacity="0.95" />
          <stop offset="62%" stopColor={p.halo} stopOpacity="0.5" />
          <stop offset="100%" stopColor={p.halo} stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id={`${uid}-petal`}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          r={spec.petalLength}
        >
          <stop offset="0%" stopColor={p.petalLight} />
          <stop offset="55%" stopColor={p.petalLight} />
          <stop offset="100%" stopColor={p.petal} />
        </radialGradient>
        <radialGradient
          id={`${uid}-bud`}
          gradientUnits="userSpaceOnUse"
          cx="-5"
          cy="-8"
          r="34"
        >
          <stop offset="0%" stopColor={p.petalLight} />
          <stop offset="70%" stopColor={p.petal} />
        </radialGradient>
      </defs>

      {/* Soft halo + ground shadow */}
      <circle cx={spec.headX} cy={spec.headY} r="80" fill={`url(#${uid}-halo)`} />
      <ellipse cx="112" cy="164" rx="60" ry="7" fill={p.shadow} opacity="0.6" />

      {/* Fallen petals stay on the ground */}
      {spec.fallen?.map((petal, index) => (
        <g
          key={index}
          transform={`translate(${petal.x} ${petal.y}) rotate(${petal.rotate}) scale(${petal.scale})`}
          opacity="0.9"
        >
          <path
            d={petalPath(spec.petalLength, spec.petalWidth)}
            fill={petal.light ? p.petalLight : p.petal}
            stroke={p.petal}
            strokeWidth="1.2"
            strokeOpacity="0.5"
          />
        </g>
      ))}

      <g className="flower-sway">
        {/* Stem */}
        <path
          d={spec.stem}
          stroke={p.stem}
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* Leaves */}
        {spec.leaves.map((leaf, index) => (
          <Leaf key={index} leaf={leaf} fill={p.leaf} rib={p.leafDark} />
        ))}

        {/* Head */}
        <g transform={`translate(${spec.headX} ${spec.headY}) rotate(${spec.tilt})`}>
          {spec.sepals && (
            <>
              <path d={LEAF_PATH} transform="rotate(-58) scale(0.62)" fill={p.leaf} />
              <path d={LEAF_PATH} transform="rotate(58) scale(-0.62 0.62)" fill={p.leafDark} />
            </>
          )}

          {spec.bud ? (
            <>
              <path d={BUD_PATH} fill={`url(#${uid}-bud)`} stroke={p.leafDark} strokeOpacity="0.18" strokeWidth="1" />
              <path
                d="M0 18 C -6 9, -6 -3, -2 -13"
                stroke="#ffffff"
                strokeOpacity="0.4"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              {spec.centreBehind && centre}

              {petals.map((angle, index) => (
                <path
                  key={`outer-${index}`}
                  d={petalPath(spec.petalLength, spec.petalWidth)}
                  transform={`rotate(${angle})`}
                  fill={`url(#${uid}-petal)`}
                  stroke={p.petal}
                  strokeOpacity="0.4"
                  strokeWidth="1.2"
                />
              ))}

              {innerPetals.map((angle, index) => (
                <path
                  key={`inner-${index}`}
                  d={petalPath(spec.innerLength ?? 24, spec.innerWidth ?? 9)}
                  transform={`rotate(${angle})`}
                  fill={p.petalLight}
                  stroke={p.petal}
                  strokeOpacity="0.22"
                  strokeWidth="0.8"
                />
              ))}

              {!spec.centreBehind && centre}
            </>
          )}
        </g>
      </g>

      {/* Sparkles for the brightest days */}
      {spec.sparkles?.map((sparkle, index) => (
        <path
          key={index}
          d="M0 -4.2 C 0.6 -1.2, 1.4 -0.5, 4.4 0 C 1.4 0.5, 0.6 1.2, 0 4.2 C -0.6 1.2, -1.4 0.5, -4.4 0 C -1.4 -0.5, -0.6 -1.2, 0 -4.2 Z"
          transform={`translate(${sparkle.x} ${sparkle.y}) scale(${sparkle.scale})`}
          fill="#d9a441"
          opacity="0.9"
        />
      ))}
    </svg>
  );
}
