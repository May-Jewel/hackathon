import type { Lang } from "../context/LanguageContext";

const MY_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];

const MY_MONTHS = [
  "ဇန်နဝါရီ",
  "ဖေဖော်ဝါရီ",
  "မတ်",
  "ဧပြီ",
  "မေ",
  "ဇွန်",
  "ဇူလိုင်",
  "ဩဂုတ်",
  "စက်တင်ဘာ",
  "အောက်တိုဘာ",
  "နိုဝင်ဘာ",
  "ဒီဇင်ဘာ",
];

const MY_WEEKDAYS = [
  "တနင်္ဂနွေ",
  "တနင်္လာ",
  "အင်္ဂါ",
  "ဗုဒ္ဓဟူး",
  "ကြာသပတေး",
  "သောကြာ",
  "စနေ",
];

export function toMyanmarDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => MY_DIGITS[Number(digit)] ?? digit);
}

export function formatNum(value: number | string, lang: Lang = "en"): string {
  return lang === "my" ? toMyanmarDigits(value) : String(value);
}

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function formatDate(
  iso: string,
  lang: Lang = "en",
  opts: Intl.DateTimeFormatOptions = {},
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  if (lang === "my") {
    const day = toMyanmarDigits(date.getDate());
    const month = MY_MONTHS[date.getMonth()];
    const year = toMyanmarDigits(date.getFullYear());
    return `${year} ${month} ${day}`;
  }
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  });
}

export function formatShortDate(iso: string, lang: Lang = "en"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  if (lang === "my") {
    return `${MY_MONTHS[date.getMonth()]} ${toMyanmarDigits(date.getDate())}`;
  }
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function formatDayMonth(
  iso: string,
  lang: Lang = "en",
): { day: string; month: string; weekday: string } {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: "—", month: "", weekday: "" };
  if (lang === "my") {
    return {
      day: toMyanmarDigits(String(date.getDate()).padStart(2, "0")),
      month: MY_MONTHS[date.getMonth()],
      weekday: MY_WEEKDAYS[date.getDay()],
    };
  }
  return {
    day: date.toLocaleDateString("en-GB", { day: "2-digit" }),
    month: date.toLocaleDateString("en-GB", { month: "short" }).toUpperCase(),
    weekday: date.toLocaleDateString("en-GB", { weekday: "short" }),
  };
}

export function formatEventDate(iso: string, lang: Lang = "en"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  if (lang === "my") {
    const weekday = MY_WEEKDAYS[date.getDay()];
    const month = MY_MONTHS[date.getMonth()];
    const day = toMyanmarDigits(date.getDate());
    const hours24 = date.getHours();
    const period = hours24 < 12 ? "နံနက်" : hours24 < 17 ? "နေ့လယ်" : "ညနေ";
    const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    const mins = String(date.getMinutes()).padStart(2, "0");
    return `${weekday}၊ ${month} ${day} · ${period} ${toMyanmarDigits(hours12)}:${toMyanmarDigits(mins)}`;
  }
  return date.toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function relativeDays(iso: string, lang: Lang = "en"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const startA = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startB = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diff = Math.round((startA - startB) / 86400000);
  if (lang === "my") {
    if (diff <= 0) return "ယနေ့";
    if (diff === 1) return "မနေ့က";
    if (diff < 7) return `လွန်ခဲ့သော ${toMyanmarDigits(diff)} ရက်က`;
    return formatDate(iso, lang);
  }
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return `${diff} days ago`;
  return formatDate(iso, lang);
}

export function countdown(iso: string, lang: Lang = "en"): string {
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) return "";
  const diff = target - Date.now();
  if (lang === "my") {
    if (diff <= 0) return "ပြီးဆုံးသွားပြီ";
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    if (days >= 1) return `နောက် ${toMyanmarDigits(days)} ရက်အကြာ`;
    if (hours >= 1) return `နောက် ${toMyanmarDigits(hours)} နာရီအကြာ`;
    return "မကြာမီ";
  }
  if (diff <= 0) return "Happened";
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  if (days >= 1) return `in ${days} day${days === 1 ? "" : "s"}`;
  if (hours >= 1) return `in ${hours} hr${hours === 1 ? "" : "s"}`;
  return "soon";
}

export function greeting(lang: Lang = "en", date = new Date()): string {
  const hour = date.getHours();
  if (lang === "my") {
    if (hour < 12) return "မင်္ဂလာနံနက်ခင်းပါ";
    if (hour < 17) return "မင်္ဂလာနေ့လယ်ခင်းပါ";
    return "မင်္ဂလာညနေခင်းပါ";
  }
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function todayLabel(lang: Lang = "en", date = new Date()): string {
  if (lang === "my") {
    const weekday = MY_WEEKDAYS[date.getDay()];
    const month = MY_MONTHS[date.getMonth()];
    const day = toMyanmarDigits(date.getDate());
    return `${weekday}နေ့၊ ${month} ${day}`;
  }
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function sameLocalDay(iso: string, reference = new Date()): boolean {
  const date = new Date(iso);
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate()
  );
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
