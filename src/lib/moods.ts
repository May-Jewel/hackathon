import type { Lang } from "../context/LanguageContext";

export interface MoodOption {
  value: number;
  key: string;
  label: string;
  labelMy: string;
  hint: string;
  hintMy: string;
  color: string;
  soft: string;
  /** Deeper shade of the same hue for small text on the soft background (AA contrast). */
  deep: string;
}

export const MOODS: MoodOption[] = [
  {
    value: 1,
    key: "low",
    label: "Low",
    labelMy: "နိမ့်ကျသည်",
    hint: "Running on empty",
    hintMy: "စွမ်းအင်ကုန်နေသည်",
    color: "#7d6a86",
    soft: "#ebe5ef",
    deep: "#5f4d69",
  },
  {
    value: 2,
    key: "tender",
    label: "Tender",
    labelMy: "နူးညံ့သည်",
    hint: "Raw, and that's okay",
    hintMy: "ကြမ်းတမ်းနေပေမယ့် အဆင်ပြေပါတယ်",
    color: "#b56c7c",
    soft: "#f6e2e4",
    deep: "#8f3f52",
  },
  {
    value: 3,
    key: "okay",
    label: "Okay",
    labelMy: "အဆင်ပြေပါတယ်",
    hint: "Getting through",
    hintMy: "ဖြတ်သန်းနေရသည်",
    color: "#b98a4e",
    soft: "#f7ecd9",
    deep: "#77571f",
  },
  {
    value: 4,
    key: "good",
    label: "Good",
    labelMy: "ကောင်းပါတယ်",
    hint: "Mostly steady",
    hintMy: "အများအားဖြင့် တည်ငြိမ်သည်",
    color: "#5e8a70",
    soft: "#e3efe7",
    deep: "#3a6350",
  },
  {
    value: 5,
    key: "radiant",
    label: "Radiant",
    labelMy: "တောက်ပသည်",
    hint: "Bright and hopeful",
    hintMy: "လှပပြီး မျှော်လင့်ချက်ရှိသည်",
    color: "#a3547b",
    soft: "#f6dfe8",
    deep: "#8a3d63",
  },
];

export const MOOD_UPDATED_EVENT = "her:mood-updated";

export function moodByValue(value: number): MoodOption {
  return MOODS.find((m) => m.value === value) ?? MOODS[2];
}

export function moodByKey(key: string | null | undefined): MoodOption | undefined {
  if (!key) return undefined;
  return MOODS.find((m) => m.key === key);
}

export function moodLabel(mood: MoodOption, lang: Lang): string {
  return lang === "my" ? mood.labelMy : mood.label;
}

export function moodHint(mood: MoodOption, lang: Lang): string {
  return lang === "my" ? mood.hintMy : mood.hint;
}

export const JOURNAL_MOODS = ["calm", "hopeful", "tender", "proud", "tired", "restless"] as const;

const JOURNAL_MOOD_MY: Record<string, { label: string; soft: string; deep: string }> = {
  calm: { label: "တည်ငြိမ်သည်", soft: "#e3efe7", deep: "#3a6350" },
  hopeful: { label: "မျှော်လင့်သည်", soft: "#f7ecd9", deep: "#77571f" },
  tender: { label: "နူးညံ့သည်", soft: "#f6e2e4", deep: "#8f3f52" },
  proud: { label: "ဂုဏ်ယူသည်", soft: "#f6dfe8", deep: "#8a3d63" },
  tired: { label: "မောပန်းသည်", soft: "#ebe5ef", deep: "#5f4d69" },
  restless: { label: "မငြိမ်သက်သည်", soft: "#f2e7de", deep: "#7b5239" },
};

const JOURNAL_MOOD_EN: Record<string, { label: string; soft: string; deep: string }> = {
  calm: { label: "Calm", soft: "#e3efe7", deep: "#3a6350" },
  hopeful: { label: "Hopeful", soft: "#f7ecd9", deep: "#77571f" },
  tender: { label: "Tender", soft: "#f6e2e4", deep: "#8f3f52" },
  proud: { label: "Proud", soft: "#f6dfe8", deep: "#8a3d63" },
  tired: { label: "Tired", soft: "#ebe5ef", deep: "#5f4d69" },
  restless: { label: "Restless", soft: "#f2e7de", deep: "#7b5239" },
};

export function journalMoodInfo(
  key: string | null | undefined,
  lang: Lang,
): { label: string; soft: string; deep: string } | undefined {
  if (!key) return undefined;
  return lang === "my" ? JOURNAL_MOOD_MY[key] : JOURNAL_MOOD_EN[key];
}

export const JOURNAL_PROMPTS = [
  "What is one thing you needed today, even if you didn't get it?",
  "What felt heavy today, and what felt even a little bit light?",
  "If your feelings had a voice right now, what would they say?",
  "What is one small thing you did for yourself recently?",
  "What would you tell a close friend who felt the way you do?",
  "What is something you want to let go of, even just a little?",
];

export const JOURNAL_PROMPTS_MY = [
  "ဒီနေ့ သင်လိုအပ်ခဲ့ပေမယ့် မရခဲ့တဲ့ အရာတစ်ခုက ဘာလဲ။",
  "ဒီနေ့ ဘာက ပိုလေးလံခဲ့သလဲ၊ ဘာက နည်းနည်းပေါ့ပါးခဲ့သလဲ။",
  "အခု သင့်ခံစားချက်တွေမှာ အသံရှိရင် သူတို့ဘာပြောမလဲ။",
  "မကြာသေးမီက သင့်ကိုယ်သင်အတွက် လုပ်ပေးခဲ့တဲ့ သေးငယ်တဲ့အရာတစ်ခုက ဘာလဲ။",
  "သင်လိုပဲ ခံစားနေတဲ့ ရင်းနှီးသူတစ်ယောက်ကို ဘာပြောပေးချင်လဲ။",
  "နည်းနည်းလေးပဲဖြစ်ဖြစ် လွှတ်ချချင်တဲ့ အရာတစ်ခုက ဘာလဲ။",
];

export const AI_SUGGESTIONS = [
  { icon: "breath", text: "Take 5 slow breaths - in for 4, out for 6." },
  { icon: "write", text: "Write one honest sentence about how you feel." },
  { icon: "rest", text: "Let yourself rest without earning it first." },
  { icon: "kind", text: "Speak to yourself the way you would to a friend." },
];

export const AI_SUGGESTIONS_MY = [
  { icon: "breath", text: "ဖြည်းဖြည်းချင်း အသက်ရှူ ၅ ခေါက် ရှူပါ — ၄ ခေါက် ရှူ၊ ၆ ခေါက် ထုတ်ပါ။" },
  { icon: "write", text: "သင့်ခံစားချက်အကြောင်း ရိုးသားတဲ့ စာကြောင်းတစ်ကြောင်း ရေးပါ။" },
  { icon: "rest", text: "ရယူစရာမလိုဘဲ ကျွန်မကိုယ်တိုင် အနားယူခွင့်ပေးပါ။" },
  { icon: "kind", text: "မိတ်ဆွေတစ်ယောက်ကို ပြောသလို ကျွန်မကိုယ်တိုင်ကို ပြောပါ။" },
];

export function journalPrompt(lang: Lang, index: number): string {
  const list = lang === "my" ? JOURNAL_PROMPTS_MY : JOURNAL_PROMPTS;
  return list[index % list.length];
}
