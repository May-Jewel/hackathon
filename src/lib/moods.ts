export interface MoodOption {
  value: number;
  key: string;
  label: string;
  hint: string;
  color: string;
  soft: string;
  /** Deeper shade of the same hue for small text on the soft background (AA contrast). */
  deep: string;
}

export const MOODS: MoodOption[] = [
  { value: 1, key: "low", label: "Low", hint: "Running on empty", color: "#7d6a86", soft: "#ebe5ef", deep: "#5f4d69" },
  { value: 2, key: "tender", label: "Tender", hint: "Raw, and that's okay", color: "#b56c7c", soft: "#f6e2e4", deep: "#8f3f52" },
  { value: 3, key: "okay", label: "Okay", hint: "Getting through", color: "#b98a4e", soft: "#f7ecd9", deep: "#77571f" },
  { value: 4, key: "good", label: "Good", hint: "Mostly steady", color: "#5e8a70", soft: "#e3efe7", deep: "#3a6350" },
  { value: 5, key: "radiant", label: "Radiant", hint: "Bright and hopeful", color: "#a3547b", soft: "#f6dfe8", deep: "#8a3d63" },
];

export const MOOD_UPDATED_EVENT = "her:mood-updated";

export function moodByValue(value: number): MoodOption {
  return MOODS.find((m) => m.value === value) ?? MOODS[2];
}

export function moodByKey(key: string | null | undefined): MoodOption | undefined {
  if (!key) return undefined;
  return MOODS.find((m) => m.key === key);
}

export const JOURNAL_MOODS = ["calm", "hopeful", "tender", "proud", "tired", "restless"];

export const JOURNAL_PROMPTS = [
  "What am I carrying today that I could put down, even for an hour?",
  "What would I say to a friend feeling the way I feel right now?",
  "One small thing that went right today was…",
  "What do I need more of this week — and what is one way to ask for it?",
  "If my younger self could see me now, what would she be proud of?",
];

export const AI_SUGGESTIONS = [
  "I feel overwhelmed today.",
  "I'm tired of holding everything together.",
  "I had a small win and I want to share it.",
  "I'm nervous about a change at work.",
];
