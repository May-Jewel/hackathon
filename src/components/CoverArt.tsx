import { useState } from "react";
import {
  BriefcaseBusiness,
  Globe2,
  GraduationCap,
  HeartPulse,
  Scale,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useLang } from "../context/LanguageContext";
import { cn } from "../lib/format";

interface Palette {
  from: string;
  to: string;
  accent: string;
  icon: LucideIcon;
  word: string;
  wordMy: string;
}

const PALETTES: Record<string, Palette> = {
  Rights: { from: "#3b1b31", to: "#8c3a5c", accent: "#e7a9ba", icon: Scale, word: "Rights", wordMy: "အခွင့်အရေး" },
  Careers: { from: "#5c3026", to: "#b06a4b", accent: "#f3c9a9", icon: BriefcaseBusiness, word: "Careers", wordMy: "အလုပ်အကိုင်" },
  Education: { from: "#2d4438", to: "#5e7f69", accent: "#d9e8cd", icon: GraduationCap, word: "Learning", wordMy: "သင်ယူမှု" },
  Health: { from: "#6f3348", to: "#cf819a", accent: "#ffe0e6", icon: HeartPulse, word: "Health", wordMy: "ကျန်းမာရေး" },
  "Menstrual health": { from: "#6f3348", to: "#cf819a", accent: "#ffe0e6", icon: HeartPulse, word: "Health", wordMy: "ကျန်းမာရေး" },
  "ရာသီစက်ဝန်း ကျန်းမာရေး": { from: "#6f3348", to: "#cf819a", accent: "#ffe0e6", icon: HeartPulse, word: "Health", wordMy: "ကျန်းမာရေး" },
  "Mental wellbeing": { from: "#3f3a5e", to: "#8c7bb0", accent: "#e8e1f5", icon: HeartPulse, word: "Wellbeing", wordMy: "စိတ်ကျန်းမာရေး" },
  "စိတ်ပိုင်းဆိုင်ရာ ကျန်းမာရေး": { from: "#3f3a5e", to: "#8c7bb0", accent: "#e8e1f5", icon: HeartPulse, word: "Wellbeing", wordMy: "စိတ်ကျန်းမာရေး" },
  Nutrition: { from: "#4b5030", to: "#8a9455", accent: "#eef0cb", icon: HeartPulse, word: "Nutrition", wordMy: "အာဟာရ" },
  "အာဟာရ": { from: "#4b5030", to: "#8a9455", accent: "#eef0cb", icon: HeartPulse, word: "Nutrition", wordMy: "အာဟာရ" },
  "Pregnancy & postpartum": { from: "#7a3d46", to: "#d38b8c", accent: "#ffe4dd", icon: HeartPulse, word: "Care", wordMy: "စောင့်ရှောက်မှု" },
  "ကိုယ်ဝန်ဆောင်နှင့် မီးဖွားပြီးစောင့်ရှောက်မှု": { from: "#7a3d46", to: "#d38b8c", accent: "#ffe4dd", icon: HeartPulse, word: "Care", wordMy: "စောင့်ရှောက်မှု" },
  "Preventive care": { from: "#2f4b4e", to: "#6c9696", accent: "#d7eeeb", icon: HeartPulse, word: "Prevention", wordMy: "ကြိုတင်ကာကွယ်မှု" },
  "ကြိုတင်ကာကွယ် စောင့်ရှောက်မှု": { from: "#2f4b4e", to: "#6c9696", accent: "#d7eeeb", icon: HeartPulse, word: "Prevention", wordMy: "ကြိုတင်ကာကွယ်မှု" },
  Community: { from: "#2f4a46", to: "#5f8a80", accent: "#d8ece4", icon: Users, word: "Together", wordMy: "အတူတကွ" },
  Global: { from: "#2f2a4c", to: "#6b5c98", accent: "#e3dcf7", icon: Globe2, word: "World", wordMy: "ကမ္ဘာ" },
};

const FALLBACK: Palette = {
  from: "#3b1b31",
  to: "#8c3a5c",
  accent: "#e7a9ba",
  icon: Globe2,
  word: "Dashboard",
  wordMy: "ပင်မစာမျက်နှာ",
};

export function CoverArt({
  category,
  className,
  compact = false,
  src,
  alt = "",
}: {
  category: string;
  className?: string;
  compact?: boolean;
  /**
   * Optional cover image URL. When present, the image fills the container
   * (object-cover, centered). When absent — or if it fails to load — the
   * decorative gradient artwork is rendered instead.
   */
  src?: string | null;
  alt?: string;
}) {
  const { lang } = useLang();
  const [imageFailed, setImageFailed] = useState(false);
  const palette = PALETTES[category] ?? FALLBACK;
  const Icon = palette.icon;
  const watermark = lang === "my" ? palette.wordMy : palette.word;
  const showImage = Boolean(src) && !imageFailed;
  return (
    <div
      className={cn("relative isolate overflow-hidden", className)}
      style={
        showImage
          ? { backgroundColor: palette.from }
          : { backgroundImage: `linear-gradient(145deg, ${palette.from} 0%, ${palette.to} 100%)` }
      }
      aria-hidden={showImage ? undefined : "true"}
    >
      {showImage ? (
        <img
          src={src as string}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : (
        <>
          <div
            className="absolute -left-16 -top-20 h-56 w-56 rounded-full opacity-35 blur-2xl"
            style={{ background: palette.accent }}
          />
          <div className="absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
          <svg
            viewBox="0 0 300 200"
            className="absolute inset-0 h-full w-full text-white opacity-[0.22]"
            fill="none"
            stroke="currentColor"
            preserveAspectRatio="xMidYMid slice"
          >
            <circle cx="238" cy="38" r="58" strokeWidth="0.7" />
            <circle cx="238" cy="38" r="88" strokeWidth="0.5" />
            <circle cx="238" cy="38" r="118" strokeWidth="0.35" />
            <path d="M-10 172C58 122 118 196 202 132S306 66 330 92" strokeWidth="0.8" />
          </svg>
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "16px 16px",
            }}
          />
          <Icon
            className={cn(
              "absolute text-white/15",
              compact ? "-bottom-4 -right-2 h-24 w-24" : "-bottom-8 -right-4 h-44 w-44",
            )}
            strokeWidth={0.75}
          />
          <span
            className={cn(
              "absolute font-display italic leading-none text-white/15",
              compact ? "bottom-2 left-3 text-2xl" : "bottom-4 left-5 text-5xl",
            )}
          >
            {watermark}
          </span>
          <span
            className={cn(
              "absolute text-[8px] font-semibold uppercase tracking-[0.32em] text-white/55",
              compact ? "left-3 top-2.5" : "left-5 top-4",
            )}
          >
            Halcyon
          </span>
        </>
      )}
    </div>
  );
}
