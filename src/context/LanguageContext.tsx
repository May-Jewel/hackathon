import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Lang = "en" | "my";

const DICTIONARY = {
  en: {
    "nav.space": "Your space",
    "nav.dashboard": "Her world",
    "nav.emotions": "Her space",
    "nav.career": "Her career",
    "nav.health": "Her health",
    "nav.community": "Her community",
    "nav.short.world": "World",
    "nav.short.space": "Space",
    "nav.short.career": "Career",
    "nav.short.health": "Health",
    "nav.short.community": "Community",
    "nav.signout": "Sign out",
    "nav.membership": "Membership",
    "greeting.morning": "Good morning",
    "greeting.afternoon": "Good afternoon",
    "greeting.evening": "Good evening",
    "common.today": "Today",
    "common.viewAll": "View all",
    "common.readMore": "Read more",
    "common.language": "Language",
    "page.dashboard.title": "Her world",
    "page.dashboard.subtitle": "News, opportunities and small reminders that you are not alone.",
    "page.emotions.title": "Her space",
    "page.emotions.subtitle": "A private place to feel, reflect and put things down.",
    "page.career.title": "Her career",
    "page.career.subtitle": "Your experience still counts. Build a path that fits your life.",
    "page.health.title": "Her health",
    "page.health.subtitle": "Clear, reviewed education for informed choices — never a diagnosis.",
    "page.community.title": "Her community",
    "page.community.subtitle": "Learn, contribute and grow alongside other women.",
  },
  my: {
    "nav.space": "သင့်နေရာ",
    "nav.dashboard": "သူမ၏ ကမ္ဘာ",
    "nav.emotions": "သူမ၏ နေရာ",
    "nav.career": "သူမ၏ အလုပ်အကိုင်",
    "nav.health": "သူမ၏ ကျန်းမာရေး",
    "nav.community": "သူမ၏ အသိုင်းအဝိုင်း",
    "nav.short.world": "ကမ္ဘာ",
    "nav.short.space": "နေရာ",
    "nav.short.career": "အလုပ်",
    "nav.short.health": "ကျန်းမာရေး",
    "nav.short.community": "အသိုင်းအဝိုင်း",
    "nav.signout": "ထွက်ရန်",
    "nav.membership": "အသင်းဝင်မှု",
    "greeting.morning": "မင်္ဂလာနံနက်ခင်း",
    "greeting.afternoon": "မင်္ဂလာနေ့လယ်ခင်း",
    "greeting.evening": "မင်္ဂလာညနေခင်း",
    "common.today": "ယနေ့",
    "common.viewAll": "အားလုံးကြည့်ရန်",
    "common.readMore": "ဆက်ဖတ်ရန်",
    "common.language": "ဘာသာစကား",
    "page.dashboard.title": "သူမ၏ ကမ္ဘာ",
    "page.dashboard.subtitle": "သတင်း၊ အခွင့်အလမ်းများနှင့် သင်တစ်ဦးတည်းမဟုတ်ကြောင်း သတိပေးချက်များ။",
    "page.emotions.title": "သူမ၏ နေရာ",
    "page.emotions.subtitle": "ခံစားရာများကို ရေးမှတ်ရန် ကိုယ်ပိုင်နေရာတစ်ခု။",
    "page.career.title": "သူမ၏ အလုပ်အကိုင်",
    "page.career.subtitle": "သင့်အတွေ့အကြုံက အရေးပါဆဲပါ။ သင့်ဘဝနှင့် ကိုက်ညီသော လမ်းကြောင်းကို တည်ဆောက်ပါ။",
    "page.health.title": "သူမ၏ ကျန်းမာရေး",
    "page.health.subtitle": "သိရှိပြီး စစ်ဆေးထားသော ပညာပေးအချက်အလက်များ — ရောဂါရှာဖွေမှု မဟုတ်ပါ။",
    "page.community.title": "သူမ၏ အသိုင်းအဝိုင်း",
    "page.community.subtitle": "အခြားအမျိုးသမီးများနှင့်အတူ သင်ယူပါ၊ ပါဝင်ပါ၊ ကြီးထွားပါ။",
  },
} as const;

type Key = keyof (typeof DICTIONARY)["en"];

interface LanguageValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: Key) => string;
}

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem("her_lang");
      return saved === "my" ? "my" : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("her_lang", next);
    } catch {
      /* ignore */
    }
  }, []);

  const t = useCallback((key: Key) => DICTIONARY[lang][key] ?? DICTIONARY.en[key], [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>
  );
}

export function useLang(): LanguageValue {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLang must be used inside LanguageProvider");
  return value;
}
