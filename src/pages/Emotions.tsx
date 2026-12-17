import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Flower2,
  HeartHandshake,
  Info,
  Lock,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wind,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MoodFace } from "../components/MoodFace";
import { Modal } from "../components/Modal";
import { EmptyState, PageHeader, Tag } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { cn, relativeDays } from "../lib/format";
import {
  AI_SUGGESTIONS,
  JOURNAL_MOODS,
  JOURNAL_PROMPTS,
  MOOD_UPDATED_EVENT,
  MOODS,
  moodByKey,
  moodByValue,
} from "../lib/moods";
import type { JournalEntry, MoodCheckin } from "../types";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
  crisis?: boolean;
}

const OPENING_MESSAGE: ChatMessage = {
  id: 1,
  role: "assistant",
  text: "Hello. I'm HER, a supportive companion — not a therapist, doctor or crisis service. This conversation stays in this session and is not saved. There is no right way to use this space. How are you arriving today?",
};

export default function Emotions() {
  const { user } = useAuth();
  const { t } = useLang();
  const { toast } = useToast();

  const [moods, setMoods] = useState<MoodCheckin[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [moodNote, setMoodNote] = useState("");
  const [savingMood, setSavingMood] = useState(false);
  const [moodSaved, setMoodSaved] = useState(false);

  const [range, setRange] = useState<7 | 14 | 30>(14);
  const [showAllEntries, setShowAllEntries] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState<JournalEntry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [moodData, journalData] = await Promise.all([
        api<MoodCheckin[]>("/moods?limit=120"),
        api<JournalEntry[]>("/journal"),
      ]);
      setMoods(moodData);
      setJournal(journalData);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not open your space.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const todayMood = moods.find((mood) => new Date(mood.created_at).toDateString() === new Date().toDateString());

  const saveMood = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedMood) {
      toast("Choose the face that feels closest first.", "info");
      return;
    }
    setSavingMood(true);
    try {
      const created = await api<MoodCheckin>("/moods", {
        method: "POST",
        body: { mood_value: selectedMood, optional_note: moodNote.trim() || null },
      });
      setMoods((current) => [created, ...current]);
      window.dispatchEvent(new CustomEvent(MOOD_UPDATED_EVENT, { detail: created }));
      setMoodSaved(true);
      setMoodNote("");
      setSelectedMood(null);
      toast("Check-in saved. Thank you for being honest with yourself.");
      window.setTimeout(() => setMoodSaved(false), 4000);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not save your check-in.", "error");
    } finally {
      setSavingMood(false);
    }
  };

  const addEntry = (entry: JournalEntry) => {
    setJournal((current) => [entry, ...current]);
    setShowAllEntries(false);
  };

  const removeEntry = async () => {
    if (!entryToDelete) return;
    setDeleting(true);
    try {
      await api(`/journal/${entryToDelete.id}`, { method: "DELETE" });
      setJournal((current) => current.filter((item) => item.id !== entryToDelete.id));
      toast("Entry deleted. It's gone from your space.");
      setEntryToDelete(null);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not delete the entry.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="HER SPACE"
        title={
          <>
            Her space, <em className="font-light italic text-berry">always private.</em>
          </>
        }
        subtitle={t("page.emotions.subtitle")}
        actions={
          <span className="flex items-center gap-2 rounded-full border border-sage/20 bg-sage-soft/70 px-3.5 py-2 text-[11px] font-semibold text-sage">
            <Lock size={13} /> Only you can see this
          </span>
        }
      />

      {/* Mood check-in */}
      <section className="card relative mb-6 overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-blush/70 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-44 w-44 rounded-full bg-sage-soft/60 blur-3xl" />
        <div className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <p className="eyebrow">Daily check-in</p>
              {todayMood && (
                <Tag tone="sage">
                  <Check size={11} /> Checked in today
                </Tag>
              )}
            </div>
            <h2 className="mt-2 font-display text-[26px] leading-tight text-ink sm:text-[30px]">
              How are you arriving today?
            </h2>
            <p className="mt-1.5 max-w-md text-[12.5px] leading-relaxed text-ink-soft">
              No performance needed. Pick what is closest — there is no wrong answer, and you can
              check in again later.
            </p>

            <div className="mt-5 grid grid-cols-5 gap-1.5 sm:gap-2">
              {MOODS.map((mood) => {
                const active = selectedMood === mood.value;
                return (
                  <button
                    key={mood.value}
                    type="button"
                    onClick={() => setSelectedMood(mood.value)}
                    aria-pressed={active}
                    className={cn(
                      "group flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-2.5 transition-all duration-200 sm:py-3",
                      active
                        ? "border-transparent shadow-soft"
                        : "border-transparent hover:border-ink/[0.06] hover:bg-white/60",
                    )}
                    style={active ? { backgroundColor: mood.soft } : undefined}
                  >
                    <span
                      className={cn(
                        "transition-transform duration-200",
                        active ? "scale-110" : "group-hover:-translate-y-0.5 group-hover:scale-105",
                      )}
                    >
                      <MoodFace value={mood.value} size={44} color={mood.color} soft={mood.soft} />
                    </span>
                    <span
                      className={cn(
                        "text-[10.5px] font-semibold sm:text-[11.5px]",
                        active ? "text-ink" : "text-ink-soft",
                      )}
                    >
                      {mood.label}
                    </span>
                    <span className="hidden text-[9px] leading-tight text-ink-soft/60 sm:block">
                      {mood.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={saveMood} className="rounded-2xl border border-ink/[0.06] bg-cream/50 p-4">
            <label htmlFor="mood-note" className="text-[11.5px] font-semibold text-ink">
              Anything you want to add?
              <span className="ml-1.5 font-normal text-ink-soft">Optional</span>
            </label>
            <textarea
              id="mood-note"
              value={moodNote}
              onChange={(event) => setMoodNote(event.target.value)}
              rows={3}
              maxLength={500}
              placeholder="A word, a reason, or nothing at all…"
              className="input mt-2 resize-none text-[12.5px]"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="flex items-center gap-1.5 text-[10px] text-ink-soft/75">
                <Lock size={10} /> Private to your account
              </p>
              <button type="submit" disabled={savingMood} className="btn btn-primary btn-sm">
                {savingMood ? (
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : moodSaved ? (
                  <>
                    <Check size={13} /> Saved
                  </>
                ) : (
                  "Save check-in"
                )}
              </button>
            </div>
            {todayMood && (
              <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-paper/80 px-3 py-2">
                <MoodFace
                  value={todayMood.mood_value}
                  size={26}
                  color={moodByValue(todayMood.mood_value).color}
                  soft={moodByValue(todayMood.mood_value).soft}
                />
                <p className="text-[10.5px] leading-relaxed text-ink-soft">
                  Earlier today:{" "}
                  <span className="font-semibold text-ink">
                    {moodByValue(todayMood.mood_value).label.toLowerCase()}
                  </span>
                  {todayMood.optional_note ? ` — “${todayMood.optional_note}”` : "."}
                </p>
              </div>
            )}
          </form>
        </div>
      </section>

      {loadError ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
          <p className="font-display text-xl">We couldn't open your space.</p>
          <p className="max-w-sm text-[12.5px] text-ink-soft">{loadError}</p>
          <button onClick={() => void load()} className="btn btn-primary btn-sm mt-1">
            <RefreshCw size={13} /> Try again
          </button>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-6">
            <MoodJourney
              moods={moods}
              range={range}
              setRange={setRange}
              loading={loading}
            />
            <JournalSection
              entries={journal}
              loading={loading}
              showAll={showAllEntries}
              onToggleShowAll={() => setShowAllEntries((value) => !value)}
              onAdded={addEntry}
              onDelete={setEntryToDelete}
            />
          </div>

          <aside className="space-y-4 xl:self-start">
            <Companion userName={user?.display_name.split(" ")[0] ?? "friend"} />
            <SupportCard />
          </aside>
        </div>
      )}

      <Modal
        open={Boolean(entryToDelete)}
        onClose={() => setEntryToDelete(null)}
        title="Let this entry go?"
        subtitle="Deleting is permanent. Your other entries are not affected."
        footer={
          <div className="flex justify-end gap-2">
            <button onClick={() => setEntryToDelete(null)} className="btn btn-ghost btn-sm">
              Keep it
            </button>
            <button onClick={removeEntry} disabled={deleting} className="btn btn-primary btn-sm">
              {deleting ? "Deleting…" : "Delete entry"}
            </button>
          </div>
        }
      >
        <p className="text-[13px] leading-relaxed text-ink-soft">
          <span className="font-semibold text-ink">{entryToDelete?.title}</span>
          <br />
          This reflection will be removed from your private journal.
        </p>
      </Modal>
    </>
  );
}

/* ------------------------------------------------------------------ */

function buildSeries(moods: MoodCheckin[], days: number) {
  const now = new Date();
  const series = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = new Date(now);
    day.setDate(now.getDate() - offset);
    const key = day.toDateString();
    const dayMoods = moods.filter((mood) => new Date(mood.created_at).toDateString() === key);
    const average = dayMoods.length
      ? dayMoods.reduce((sum, mood) => sum + mood.mood_value, 0) / dayMoods.length
      : null;
    series.push({
      label: day.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      full: day.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }),
      value: average === null ? null : Math.round(average * 10) / 10,
    });
  }
  return series;
}

function MoodJourney({
  moods,
  range,
  setRange,
  loading,
}: {
  moods: MoodCheckin[];
  range: 7 | 30 | 14;
  setRange: (value: 7 | 30 | 14) => void;
  loading: boolean;
}) {
  const days = range;
  const series = useMemo(() => buildSeries(moods, days), [moods, days]);
  const windowMoods = useMemo(() => {
    const cutoff = Date.now() - days * 86400000;
    return moods.filter((mood) => new Date(mood.created_at).getTime() >= cutoff);
  }, [moods, days]);

  const average = windowMoods.length
    ? windowMoods.reduce((sum, mood) => sum + mood.mood_value, 0) / windowMoods.length
    : 0;

  const streak = useMemo(() => {
    const daysWith = new Set(moods.map((mood) => new Date(mood.created_at).toDateString()));
    let count = 0;
    const cursor = new Date();
    if (!daysWith.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);
    while (daysWith.has(cursor.toDateString())) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }, [moods]);

  const insight = useMemo(() => {
    if (moods.length < 3) {
      return "A few more check-ins will help gentle patterns appear. There is no target to reach.";
    }
    const recentCut = Date.now() - 7 * 86400000;
    const previousCut = Date.now() - 14 * 86400000;
    const recent = moods.filter((mood) => new Date(mood.created_at).getTime() >= recentCut);
    const previous = moods.filter((mood) => {
      const time = new Date(mood.created_at).getTime();
      return time >= previousCut && time < recentCut;
    });
    if (!recent.length || !previous.length) {
      return "Your mood is being noticed, one day at a time. Keep checking in without judging the number.";
    }
    const recentAvg = recent.reduce((sum, mood) => sum + mood.mood_value, 0) / recent.length;
    const previousAvg = previous.reduce((sum, mood) => sum + mood.mood_value, 0) / previous.length;
    if (recentAvg - previousAvg >= 0.4) return "Your mood has been a little steadier this week. Notice what is helping.";
    if (previousAvg - recentAvg >= 0.4) return "This week has felt heavier than the last. That is information, not a failure — be gentle with yourself.";
    return "Your mood has been fairly steady. Small shifts are normal, and worth noticing without judgement.";
  }, [moods]);

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-2 sm:p-6 sm:pb-2">
        <div>
          <p className="eyebrow">Mood journey</p>
          <h2 className="mt-1.5 font-display text-[23px] leading-tight text-ink">Your mood, gently tracked</h2>
          <p className="mt-1 text-[12px] text-ink-soft">No streaks to chase. Just a record of how you have been.</p>
        </div>
        <div className="flex rounded-full border border-ink/[0.08] bg-cream/60 p-0.5">
          {([
            { value: 7, label: "7 days" },
            { value: 14, label: "14 days" },
            { value: 30, label: "30 days" },
          ] as const).map((option) => (
            <button
              key={option.value}
              onClick={() => setRange(option.value)}
              className={cn(
                "rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition",
                range === option.value ? "bg-paper text-ink shadow-sm" : "text-ink-soft hover:text-ink",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 px-5 pt-3 sm:px-6">
        <div className="rounded-xl bg-cream/60 px-3 py-2.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-ink-soft/70">Average</p>
          <div className="mt-1 flex items-center gap-1.5">
            {average > 0 ? (
              <>
                <MoodFace
                  value={Math.round(average)}
                  size={20}
                  color={moodByValue(Math.round(average)).color}
                  soft={moodByValue(Math.round(average)).soft}
                />
                <span className="text-[12px] font-semibold text-ink">
                  {moodByValue(Math.round(average)).label}
                </span>
              </>
            ) : (
              <span className="text-[12px] text-ink-soft">—</span>
            )}
          </div>
        </div>
        <div className="rounded-xl bg-cream/60 px-3 py-2.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-ink-soft/70">Check-ins</p>
          <p className="mt-1 text-[15px] font-display text-ink">{windowMoods.length}</p>
        </div>
        <div className="rounded-xl bg-cream/60 px-3 py-2.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-ink-soft/70">Current streak</p>
          <p className="mt-1 text-[15px] font-display text-ink">
            {streak} <span className="text-[10px] font-sans text-ink-soft">day{streak === 1 ? "" : "s"}</span>
          </p>
        </div>
      </div>

      <div className="h-[210px] px-1 pt-4 sm:px-2">
        {loading ? (
          <div className="mx-5 h-[180px] animate-pulse rounded-xl bg-ink/[0.04]" />
        ) : windowMoods.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 px-6 text-center">
            <Wind size={20} className="text-ink-soft/40" />
            <p className="text-[12px] text-ink-soft">Your first check-in will start this gentle picture.</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="moodFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#9a3d61" stopOpacity={0.24} />
                  <stop offset="100%" stopColor="#9a3d61" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="rgba(38,22,31,0.07)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 9.5, fill: "#8a7582" }}
                axisLine={false}
                tickLine={false}
                minTickGap={26}
                dy={6}
              />
              <YAxis
                domain={[1, 5]}
                ticks={[1, 3, 5]}
                tickFormatter={(value: number) => (value === 1 ? "Low" : value === 3 ? "Okay" : "Bright")}
                tick={{ fontSize: 9, fill: "#8a7582" }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip
                cursor={{ stroke: "rgba(154,61,97,0.25)", strokeWidth: 1 }}
                contentStyle={{
                  borderRadius: 14,
                  border: "1px solid rgba(38,22,31,0.08)",
                  boxShadow: "0 12px 30px -12px rgba(38,22,31,0.25)",
                  fontSize: 11,
                  padding: "8px 12px",
                }}
                labelStyle={{ color: "#26161f", fontWeight: 600, marginBottom: 2 }}
                formatter={(value) => {
                  const numeric = Number(value);
                  return [moodByValue(Math.round(numeric)).label, "Mood"];
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#9a3d61"
                strokeWidth={2}
                fill="url(#moodFill)"
                connectNulls
                dot={{ r: 3, fill: "#fffdfb", stroke: "#9a3d61", strokeWidth: 2 }}
                activeDot={{ r: 5, fill: "#9a3d61", stroke: "#fffdfb", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mx-5 mb-5 mt-2 flex items-start gap-2.5 rounded-xl bg-sage-soft/50 px-3.5 py-2.5 sm:mx-6 sm:mb-6">
        <Sparkles size={13} className="mt-0.5 shrink-0 text-sage" />
        <p className="text-[11px] leading-relaxed text-ink-soft">{insight}</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function JournalSection({
  entries,
  loading,
  showAll,
  onToggleShowAll,
  onAdded,
  onDelete,
}: {
  entries: JournalEntry[];
  loading: boolean;
  showAll: boolean;
  onToggleShowAll: () => void;
  onAdded: (entry: JournalEntry) => void;
  onDelete: (entry: JournalEntry) => void;
}) {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!content.trim()) {
      toast("Write a few words first — even one sentence is enough.", "info");
      return;
    }
    const words = content.trim().split(/\s+/);
    const derivedTitle =
      title.trim() ||
      words.slice(0, 7).join(" ") + (words.length > 7 ? "…" : "");
    setSaving(true);
    try {
      const created = await api<JournalEntry>("/journal", {
        method: "POST",
        body: {
          title: derivedTitle,
          content: content.trim(),
          mood,
        },
      });
      onAdded(created);
      setTitle("");
      setContent("");
      setMood(null);
      setPrompt(null);
      toast("Kept safely in your private journal.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not save your entry.", "error");
    } finally {
      setSaving(false);
    }
  };

  const visible = showAll ? entries : entries.slice(0, 4);

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/[0.06] p-5 sm:p-6">
        <div>
          <p className="eyebrow">Private journal</p>
          <h2 className="mt-1.5 font-display text-[23px] leading-tight text-ink">Write it out</h2>
          <p className="mt-1 text-[12px] text-ink-soft">
            No audience. No editing for anyone else. Just you.
          </p>
        </div>
        <Tag tone="sage">
          <Lock size={11} /> Encrypted at rest in production
        </Tag>
      </div>

      <form onSubmit={submit} className="p-5 sm:p-6">
        <div className="flex items-start gap-2">
          <BookOpen size={14} className="mt-1 shrink-0 text-berry" />
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
              Need a starting point?
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {JOURNAL_PROMPTS.slice(0, 3).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPrompt(prompt === item ? null : item)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-left text-[10.5px] leading-snug transition",
                    prompt === item
                      ? "border-berry/30 bg-blush text-berry-dark"
                      : "border-ink/10 text-ink-soft hover:border-berry/25 hover:text-ink",
                  )}
                >
                  {item.length > 52 ? `${item.slice(0, 52)}…` : item}
                </button>
              ))}
            </div>
          </div>
        </div>

        {prompt && (
          <div className="mt-3 rounded-xl border-l-2 border-rose bg-blush/30 px-3.5 py-2.5">
            <p className="font-display text-[13.5px] italic leading-relaxed text-ink/85">{prompt}</p>
          </div>
        )}

        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={120}
          placeholder="Give this moment a name (optional)"
          aria-label="Journal entry title"
          className="mt-4 w-full border-0 bg-transparent px-0 font-display text-[22px] text-ink placeholder:text-ink-soft/40 focus:outline-none focus:ring-0"
        />
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={5}
          maxLength={8000}
          placeholder="Start anywhere. Nobody is marking this…"
          aria-label="Journal entry"
          className="mt-2 w-full resize-y rounded-2xl border border-ink/[0.07] bg-cream/40 px-4 py-3 text-[13px] leading-[1.8] text-ink placeholder:text-ink-soft/50 focus:border-berry/40 focus:bg-paper focus:outline-none focus:ring-4 focus:ring-berry/10"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-0.5 text-[10px] font-semibold text-ink-soft/70">Today felt</span>
            {JOURNAL_MOODS.map((item) => {
              const option = moodByKey(item);
              const active = mood === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setMood(active ? null : item)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize transition",
                    active
                      ? "border-transparent bg-plum text-cream"
                      : "border-ink/10 text-ink-soft hover:border-ink/20 hover:text-ink",
                  )}
                >
                  {option?.label ?? item}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-ink-soft/60">{content.length}/8000</span>
            <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
              {saving ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <>
                  <Lock size={12} /> Keep this privately
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <div className="border-t border-ink/[0.06] bg-cream/30 px-5 py-4 sm:px-6">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft/70">
            Your entries · {entries.length}
          </p>
          {entries.length > 4 && (
            <button
              onClick={onToggleShowAll}
              className="flex items-center gap-1 text-[10.5px] font-semibold text-berry transition hover:text-berry-dark"
            >
              {showAll ? "Show fewer" : `Show all ${entries.length}`}
              <ChevronDown size={12} className={cn("transition", showAll && "rotate-180")} />
            </button>
          )}
        </div>

        <div className="mt-3 space-y-2.5">
          {loading ? (
            [0, 1, 2].map((item) => (
              <div key={item} className="h-[86px] animate-pulse rounded-2xl bg-ink/[0.04]" />
            ))
          ) : entries.length === 0 ? (
            <EmptyState
              icon={<BookOpen size={18} />}
              title="Your journal is waiting"
              description="A sentence is enough. This space is yours, and it will keep what you leave here."
            />
          ) : (
            visible.map((entry) => {
              const entryMood = moodByKey(entry.mood);
              const isOpen = expanded === entry.id;
              return (
                <article
                  key={entry.id}
                  className="group rounded-2xl border border-ink/[0.06] bg-paper/80 px-4 py-3.5 transition hover:border-ink/[0.12]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-[16px] leading-snug text-ink">{entry.title}</h3>
                        {entryMood && (
                          <span
                            className="chip capitalize"
                            style={{ backgroundColor: entryMood.soft, color: entryMood.deep }}
                          >
                            {entryMood.label}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[10px] text-ink-soft/70">{relativeDays(entry.created_at)}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        onClick={() => setExpanded(isOpen ? null : entry.id)}
                        aria-label={isOpen ? "Collapse entry" : "Expand entry"}
                        className="rounded-full p-1.5 text-ink-soft/50 transition hover:bg-ink/5 hover:text-ink"
                      >
                        <ChevronDown size={14} className={cn("transition", isOpen && "rotate-180")} />
                      </button>
                      <button
                        onClick={() => onDelete(entry)}
                        aria-label={`Delete ${entry.title}`}
                        className="rounded-full p-1.5 text-ink-soft/40 opacity-0 transition hover:bg-blush hover:text-berry group-hover:opacity-100 focus:opacity-100"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <p
                    className={cn(
                      "mt-2 whitespace-pre-wrap text-[12px] leading-[1.75] text-ink-soft",
                      !isOpen && "line-clamp-2",
                    )}
                  >
                    {entry.content}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function Companion({ userName }: { userName: string }) {
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([OPENING_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const counter = useRef(2);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, sending]);

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || sending) return;
    const userMessage: ChatMessage = { id: counter.current++, role: "user", text };
    const history = [...messages, userMessage]
      .slice(-8)
      .map((message) => ({ role: message.role, content: message.text }));
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setSending(true);
    try {
      const data = await api<{ reply: string; crisis: boolean }>("/ai/chat", {
        method: "POST",
        body: { message: text, history },
      });
      setMessages((current) => [
        ...current,
        { id: counter.current++, role: "assistant", text: data.reply, crisis: data.crisis },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: counter.current++,
          role: "assistant",
          text: "I couldn't respond just now. Your words are still here, and you can try again in a moment.",
        },
      ]);
      toast(error instanceof Error ? error.message : "The companion is unavailable.", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="card flex flex-col overflow-hidden">
      <div className="border-b border-ink/[0.06] p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="relative grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-rose via-berry to-plum text-cream">
              <Flower2 size={18} />
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-sage ring-2 ring-paper" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="font-display text-[19px] leading-none text-ink">HER companion</h2>
                <span className="chip bg-plum/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-plum">
                  AI
                </span>
              </div>
              <p className="mt-1 text-[10.5px] text-ink-soft">Optional · here to help you reflect</p>
            </div>
          </div>
          <button
            onClick={() => {
              setMessages([OPENING_MESSAGE]);
              toast("Conversation cleared. Nothing was saved.", "info");
            }}
            title="Clear conversation"
            aria-label="Clear conversation"
            className="rounded-full p-1.5 text-ink-soft/50 transition hover:bg-ink/5 hover:text-ink"
          >
            <RefreshCw size={13} />
          </button>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-xl bg-gold-soft/50 px-3 py-2.5">
          <Info size={12} className="mt-0.5 shrink-0 text-[#8a6a2f]" />
          <p className="text-[10px] leading-relaxed text-[#6e5730]">
            I am not a therapist, doctor or crisis service. This conversation isn't saved. You can
            use every other part of HER without me.
          </p>
        </div>
      </div>

      <div ref={scrollRef} className="max-h-[330px] min-h-[220px] space-y-3 overflow-y-auto bg-cream/30 px-4 py-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
          >
            <div
              className={cn(
                "max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[11.5px] leading-[1.7]",
                message.role === "user"
                  ? "rounded-br-md bg-plum text-cream/95"
                  : message.crisis
                    ? "rounded-bl-md border border-berry/25 bg-blush/70 text-berry-dark"
                    : "rounded-bl-md border border-ink/[0.06] bg-paper text-ink/90",
              )}
            >
              {message.text}
              {message.crisis && (
                <a
                  href="https://www.befrienders.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-bold text-berry underline underline-offset-2"
                >
                  Find a local support centre <ArrowRight size={10} />
                </a>
              )}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-ink/[0.06] bg-paper px-3.5 py-3">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-berry/40"
                  style={{ animationDelay: `${dot * 120}ms` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-1.5 border-t border-ink/[0.05] bg-cream/30 px-4 pt-3">
          {AI_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => void send(suggestion)}
              className="rounded-full border border-ink/10 bg-paper/80 px-2.5 py-1 text-[10px] text-ink-soft transition hover:border-berry/25 hover:text-berry"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
        className="flex items-center gap-2 border-t border-ink/[0.06] p-3"
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={`Tell me how you're feeling, ${userName}…`}
          aria-label="Message HER companion"
          maxLength={2000}
          className="input h-10 rounded-full py-0 text-[12px]"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          aria-label="Send message"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-berry text-white transition hover:bg-berry-dark disabled:opacity-40"
        >
          <Send size={15} />
        </button>
      </form>
      <p className="flex items-center gap-1.5 px-4 pb-3 text-[9px] text-ink-soft/60">
        <ShieldCheck size={10} /> If you are in immediate danger, contact local emergency services.
      </p>
    </section>
  );
}

function SupportCard() {
  return (
    <section className="relative overflow-hidden rounded-[24px] bg-plum p-5 text-cream shadow-soft">
      <div className="pointer-events-none absolute -bottom-14 -right-10 h-40 w-40 rounded-full bg-berry/35 blur-2xl" />
      <div className="relative">
        <div className="flex items-center gap-2 text-rose/80">
          <HeartHandshake size={15} />
          <p className="text-[9px] font-bold uppercase tracking-[0.2em]">You're not alone</p>
        </div>
        <h2 className="mt-2.5 font-display text-[21px] leading-tight text-cream">
          If today feels too heavy
        </h2>
        <p className="mt-2 text-[11px] leading-relaxed text-cream/55">
          HER is a companion, not a crisis service. Reaching for real human support is a strong
          thing to do.
        </p>
        <div className="mt-4 space-y-2.5 text-[11px] text-cream/70">
          <p className="flex items-start gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose" />
            Tell someone you trust that today is hard.
          </p>
          <p className="flex items-start gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose" />
            If you are in immediate danger, contact local emergency services or go to the nearest hospital.
          </p>
          <p className="flex items-start gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose" />
            A doctor or mental health professional can help you make sense of what you're feeling.
          </p>
        </div>
        <a
          href="https://www.befrienders.org"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-cream/95 px-3.5 py-2 text-[10.5px] font-bold text-plum transition hover:bg-white"
        >
          Find a support centre <ArrowRight size={11} />
        </a>
        <p className="mt-3 text-[9px] leading-relaxed text-cream/30">
          Befrienders Worldwide is an external directory. HER does not operate a crisis line.
        </p>
      </div>
    </section>
  );
}
