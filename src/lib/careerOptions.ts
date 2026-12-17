export interface Option {
  key: string;
  label: string;
  description: string;
}

export const INTEREST_OPTIONS: Option[] = [
  { key: "technology", label: "Technology", description: "Software, data and digital tools" },
  { key: "health", label: "Health & care", description: "Health information and caring roles" },
  { key: "education", label: "Education", description: "Teaching, learning and mentoring" },
  { key: "creative", label: "Creative & media", description: "Design, writing and content" },
  { key: "business", label: "Business & finance", description: "Money, markets and organising" },
  { key: "social-impact", label: "Social impact", description: "Community, NGOs and advocacy" },
  { key: "engineering", label: "Engineering & trades", description: "Building, fixing and making" },
  { key: "hospitality", label: "Hospitality & service", description: "Food, travel and customer care" },
];

export const SKILL_OPTIONS: Option[] = [
  { key: "communication", label: "Communication", description: "Explaining clearly and listening" },
  { key: "problem-solving", label: "Problem solving", description: "Finding a way through" },
  { key: "organisation", label: "Organising", description: "Planning, sorting and following through" },
  { key: "leadership", label: "Leadership", description: "Bringing people along" },
  { key: "caregiving", label: "Caregiving", description: "Caring for children, elders or patients" },
  { key: "design", label: "Design", description: "Making things clear and beautiful" },
  { key: "data", label: "Working with data", description: "Numbers, patterns and spreadsheets" },
  { key: "teaching", label: "Teaching", description: "Helping others understand" },
  { key: "sales", label: "Persuading & selling", description: "Sharing ideas and reaching people" },
  { key: "languages", label: "Languages", description: "Speaking, translating and bridging" },
];

export const WORK_TYPE_OPTIONS: Option[] = [
  { key: "onsite", label: "On-site", description: "A workplace to go to" },
  { key: "hybrid", label: "Hybrid", description: "A mix of home and workplace" },
  { key: "remote", label: "Remote", description: "Working from anywhere" },
  { key: "flexible", label: "Flexible hours", description: "Own business or flexible schedule" },
];

export const EDUCATION_OPTIONS = [
  "Some secondary school",
  "Completed secondary school",
  "Vocational or technical training",
  "Some university / college",
  "Bachelor's degree",
  "Postgraduate degree",
  "Prefer not to say",
];

export const BREAK_REASONS = [
  "Caregiving or family responsibilities",
  "Pregnancy or raising children",
  "Health or wellbeing",
  "Study or learning",
  "Looking for a new direction",
  "Other",
];

export function labelFor(options: Option[], key: string): string {
  return options.find((o) => o.key === key)?.label ?? key;
}
