import type { Lang } from "../context/LanguageContext";

export interface Option {
  key: string;
  label: string;
  labelMy: string;
  description: string;
  descriptionMy: string;
}

export interface SelectOption {
  value: string;
  label: string;
  labelMy: string;
}

export const INTEREST_OPTIONS: Option[] = [
  {
    key: "technology",
    label: "Technology",
    labelMy: "နည်းပညာ",
    description: "Software, data and digital tools",
    descriptionMy: "ဆော့ဖ်ဝဲ၊ ဒေတာနှင့် ဒစ်ဂျစ်တယ်ကိရိယာများ",
  },
  {
    key: "health",
    label: "Health & care",
    labelMy: "ကျန်းမာရေးနှင့် စောင့်ရှောက်မှု",
    description: "Health information and caring roles",
    descriptionMy: "ကျန်းမာရေးအချက်အလက်နှင့် ပြုစုစောင့်ရှောက်မှု အခန်းကဏ္ဍများ",
  },
  {
    key: "education",
    label: "Education",
    labelMy: "ပညာရေး",
    description: "Teaching, learning and mentoring",
    descriptionMy: "သင်ကြားခြင်း၊ သင်ယူခြင်းနှင့် လမ်းညွှန်ပေးခြင်း",
  },
  {
    key: "creative",
    label: "Creative & media",
    labelMy: "ဖန်တီးမှုနှင့် မီဒီယာ",
    description: "Design, writing and content",
    descriptionMy: "ဒီဇိုင်း၊ စာရေးသားခြင်းနှင့် အကြောင်းအရာဖန်တီးမှု",
  },
  {
    key: "business",
    label: "Business & finance",
    labelMy: "စီးပွားရေးနှင့် ဘဏ္ဍာရေး",
    description: "Money, markets and organising",
    descriptionMy: "ငွေကြေး၊ ဈေးကွက်နှင့် စီမံခန့်ခွဲမှု",
  },
  {
    key: "social-impact",
    label: "Social impact",
    labelMy: "လူမှုအကျိုးပြုလုပ်ငန်း",
    description: "Community, NGOs and advocacy",
    descriptionMy: "ရပ်ရွာလုပ်ငန်း၊ NGO များနှင့် အရေးဆိုပံ့ပိုးမှု",
  },
  {
    key: "engineering",
    label: "Engineering & trades",
    labelMy: "အင်ဂျင်နီယာနှင့် လက်မှုပညာ",
    description: "Building, fixing and making",
    descriptionMy: "တည်ဆောက်ခြင်း၊ ပြုပြင်ခြင်းနှင့် ဖန်တီးထုတ်လုပ်ခြင်း",
  },
  {
    key: "hospitality",
    label: "Hospitality & service",
    labelMy: "ဧည့်ဝတ်ပြုခြင်းနှင့် ဝန်ဆောင်မှု",
    description: "Food, travel and customer care",
    descriptionMy: "အစားအသောက်၊ ခရီးသွားနှင့် ဖောက်သည်ဝန်ဆောင်မှု",
  },
];

export const SKILL_OPTIONS: Option[] = [
  {
    key: "communication",
    label: "Communication",
    labelMy: "ဆက်သွယ်ပြောဆိုနိုင်စွမ်း",
    description: "Explaining clearly and listening",
    descriptionMy: "ရှင်းလင်းစွာ ရှင်းပြခြင်းနှင့် နားထောင်ပေးခြင်း",
  },
  {
    key: "problem-solving",
    label: "Problem solving",
    labelMy: "ပြဿနာဖြေရှင်းနိုင်စွမ်း",
    description: "Finding a way through",
    descriptionMy: "အခက်အခဲများကြားမှ နည်းလမ်းရှာဖွေနိုင်ခြင်း",
  },
  {
    key: "organisation",
    label: "Organising",
    labelMy: "စီမံခန့်ခွဲ စုစည်းနိုင်စွမ်း",
    description: "Planning, sorting and following through",
    descriptionMy: "အစီအစဉ်ဆွဲခြင်း၊ စီစဉ်ခြင်းနှင့် ပြီးစီးအောင် ဆောင်ရွက်ခြင်း",
  },
  {
    key: "leadership",
    label: "Leadership",
    labelMy: "ဦးဆောင်နိုင်စွမ်း",
    description: "Bringing people along",
    descriptionMy: "လူများကို အတူတကွ ဦးဆောင်ခေါ်ယူနိုင်ခြင်း",
  },
  {
    key: "caregiving",
    label: "Caregiving",
    labelMy: "ပြုစုစောင့်ရှောက်ခြင်း",
    description: "Caring for children, elders or patients",
    descriptionMy: "ကလေးများ၊ သက်ကြီးရွယ်အိုများ သို့မဟုတ် လူနာများကို ပြုစုစောင့်ရှောက်ခြင်း",
  },
  {
    key: "design",
    label: "Design",
    labelMy: "ဒီဇိုင်းဖန်တီးမှု",
    description: "Making things clear and beautiful",
    descriptionMy: "အရာဝတ္ထုများကို ရှင်းလင်းလှပအောင် ဖန်တီးခြင်း",
  },
  {
    key: "data",
    label: "Working with data",
    labelMy: "ဒေတာနှင့် လုပ်ဆောင်ခြင်း",
    description: "Numbers, patterns and spreadsheets",
    descriptionMy: "ကိန်းဂဏန်းများ၊ ပုံစံများနှင့် ဇယားတွက်ချက်မှုများ",
  },
  {
    key: "teaching",
    label: "Teaching",
    labelMy: "သင်ကြားပေးနိုင်စွမ်း",
    description: "Helping others understand",
    descriptionMy: "အခြားသူများ နားလည်သဘောပေါက်အောင် ကူညီပေးခြင်း",
  },
  {
    key: "sales",
    label: "Persuading & selling",
    labelMy: "စည်းရုံးရောင်းချနိုင်စွမ်း",
    description: "Sharing ideas and reaching people",
    descriptionMy: "စိတ်ကူးများကို မျှဝေခြင်းနှင့် လူများထံ ရောက်ရှိအောင် လုပ်ဆောင်ခြင်း",
  },
  {
    key: "languages",
    label: "Languages",
    labelMy: "ဘာသာစကားများ",
    description: "Speaking, translating and bridging",
    descriptionMy: "ပြောဆိုခြင်း၊ ဘာသာပြန်ခြင်းနှင့် ချိတ်ဆက်ပေးခြင်း",
  },
];

export const WORK_TYPE_OPTIONS: Option[] = [
  {
    key: "onsite",
    label: "On-site",
    labelMy: "ရုံးတက်",
    description: "A workplace to go to",
    descriptionMy: "လုပ်ငန်းခွင်သို့ ကိုယ်တိုင်သွားရောက် လုပ်ကိုင်ခြင်း",
  },
  {
    key: "hybrid",
    label: "Hybrid",
    labelMy: "ပေါင်းစပ်",
    description: "A mix of home and workplace",
    descriptionMy: "အိမ်မှလုပ်ကိုင်ခြင်းနှင့် ရုံးတက်ခြင်း ပေါင်းစပ်ပုံစံ",
  },
  {
    key: "remote",
    label: "Remote",
    labelMy: "အဝေးမှ",
    description: "Working from anywhere",
    descriptionMy: "မည်သည့်နေရာမှမဆို လုပ်ကိုင်နိုင်ခြင်း",
  },
  {
    key: "flexible",
    label: "Flexible hours",
    labelMy: "အချိန်ညှိနှိုင်းနိုင်သော",
    description: "Own business or flexible schedule",
    descriptionMy: "ကိုယ်ပိုင်လုပ်ငန်း သို့မဟုတ် အချိန်ဇယား ညှိနှိုင်းနိုင်သော အလုပ်",
  },
];

export const EDUCATION_OPTIONS: SelectOption[] = [
  { value: "Some secondary school", label: "Some secondary school", labelMy: "အထက်တန်းပညာ တစ်စိတ်တစ်ပိုင်း" },
  { value: "Completed secondary school", label: "Completed secondary school", labelMy: "အထက်တန်းပညာ ပြီးမြောက်" },
  { value: "Vocational or technical training", label: "Vocational or technical training", labelMy: "အသက်မွေးဝမ်းကျောင်း သို့မဟုတ် နည်းပညာသင်တန်း" },
  { value: "Some university / college", label: "Some university / college", labelMy: "တက္ကသိုလ် / ကောလိပ် တစ်စိတ်တစ်ပိုင်း" },
  { value: "Bachelor's degree", label: "Bachelor's degree", labelMy: "ဘွဲ့ဒီဂရီ" },
  { value: "Postgraduate degree", label: "Postgraduate degree", labelMy: "ဘွဲ့လွန်ဒီဂရီ" },
  { value: "Prefer not to say", label: "Prefer not to say", labelMy: "မဖော်ပြလိုပါ" },
];

export const BREAK_REASONS: SelectOption[] = [
  { value: "Caregiving or family responsibilities", label: "Caregiving or family responsibilities", labelMy: "မိသားစုပြုစုစောင့်ရှောက်မှု သို့မဟုတ် မိသားစုတာဝန်များ" },
  { value: "Pregnancy or raising children", label: "Pregnancy or raising children", labelMy: "ကိုယ်ဝန်ဆောင်ခြင်း သို့မဟုတ် ကလေးပြုစုပျိုးထောင်ခြင်း" },
  { value: "Health or wellbeing", label: "Health or wellbeing", labelMy: "ကျန်းမာရေး သို့မဟုတ် စိတ်ပိုင်းဆိုင်ရာ ကျန်းမာပျော်ရွှင်မှု" },
  { value: "Study or learning", label: "Study or learning", labelMy: "ပညာသင်ကြားခြင်း သို့မဟုတ် လေ့လာသင်ယူခြင်း" },
  { value: "Looking for a new direction", label: "Looking for a new direction", labelMy: "လမ်းကြောင်းအသစ် ရှာဖွေနေခြင်း" },
  { value: "Other", label: "Other", labelMy: "အခြား" },
];

export function labelFor(options: Option[], key: string, lang: Lang = "en"): string {
  const found = options.find((o) => o.key === key);
  if (!found) return key;
  return lang === "my" ? found.labelMy : found.label;
}

export function descFor(options: Option[], key: string, lang: Lang = "en"): string {
  const found = options.find((o) => o.key === key);
  if (!found) return "";
  return lang === "my" ? found.descriptionMy : found.description;
}
