export interface Membership {
  plan: string;
  status: string;
  started_at: string;
  expires_at: string | null;
}

export interface User {
  id: number;
  display_name: string;
  email: string;
  preferred_language: string;
  plan: string;
  plan_status: string;
  created_at: string;
  membership: Membership | null;
}

export interface NewsItem {
  id: number;
  title: string;
  summary: string;
  publisher: string;
  source_url: string;
  published_at: string;
  category: string;
  featured: number;
  image_url?: string | null;
}

export interface HealthArticle {
  id: number;
  title: string;
  summary: string;
  content: string[];
  category: string;
  source_url: string;
  reviewer: string;
  last_reviewed_at: string;
  read_minutes: number;
}

export interface HealthCheckin {
  id: number;
  sleep: number;
  energy: number;
  stress: number;
  cycle: number;
  support: number;
  score: number;
  created_at: string;
  band?: string;
  suggestions?: string[];
}

export interface JournalEntry {
  id: number;
  title: string;
  content: string;
  mood: string | null;
  created_at: string;
  updated_at: string;
}

export interface MoodCheckin {
  id: number;
  mood_value: number;
  optional_note: string | null;
  created_at: string;
}

export interface CommunityEvent {
  id: number;
  title: string;
  description: string;
  event_type: string;
  event_date: string;
  location_or_online_link: string;
  registration_status: string;
  registered: boolean;
}

export interface CareerProfile {
  education: string;
  previous_experience: string;
  skills: string[];
  career_interests: string[];
  preferred_work_type: string;
  career_break: boolean;
  break_reason: string | null;
  updated_at: string;
}

export interface CareerResource {
  title: string;
  url: string;
}

export interface CareerMatch {
  key: string;
  title: string;
  tagline: string;
  fit: number;
  why: string;
  skills: string[];
  growth: string;
  resources: CareerResource[];
  note: string | null;
  work_types: string[];
}

export interface RoadmapPhase {
  phase: string;
  title: string;
  timeframe: string;
  description: string;
  tasks: string[];
}

export interface SkillGap {
  skill: string;
  why: string;
  resource: CareerResource;
}

export interface CareerPrimary {
  key: string;
  title: string;
  tagline: string;
  growth: string;
  resources: CareerResource[];
  note: string | null;
}

export interface CareerResult {
  matches: CareerMatch[];
  roadmap: RoadmapPhase[];
  gaps: SkillGap[];
  note: string;
  primary: CareerPrimary;
}

export interface CareerSuggestion {
  title: string;
  detail: string;
}

export interface CareerSuggestionsResponse {
  suggestions: CareerSuggestion[];
  source: "ai" | "local";
}

export interface CareerResponse {
  profile: CareerProfile | null;
  result: CareerResult | null;
}
