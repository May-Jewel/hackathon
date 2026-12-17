import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileCheck2,
  HeartPulse,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { CoverArt } from "../components/CoverArt";
import { Modal } from "../components/Modal";
import { ScoreRing } from "../components/ScoreRing";
import { PageHeader, SectionHeading, Tag } from "../components/ui";
import { useLang } from "../context/LanguageContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { cn, formatDate, relativeDays } from "../lib/format";
import type { HealthArticle, HealthCheckin } from "../types";

type QuestionKey = "sleep" | "energy" | "stress" | "cycle" | "support";
type Answers = Record<QuestionKey, number | null>;
type DecoratedCheckin = HealthCheckin & { band: string; suggestions: string[] };

interface Question {
  key: QuestionKey;
  area: string;
  text: string;
  low: string;
  high: string;
  color: string;
  note?: string;
}

const QUESTIONS: Question[] = [
  {
    key: "sleep",
    area: "Rest",
    text: "How rested have you been this week?",
    low: "Not at all",
    high: "Very rested",
    color: "#45654f",
  },
  {
    key: "energy",
    area: "Energy",
    text: "How much energy do you usually have through the day?",
    low: "Running on empty",
    high: "Plenty",
    color: "#8a6526",
  },
  {
    key: "stress",
    area: "Stress",
    text: "How heavy has stress felt lately?",
    low: "Very light",
    high: "Very heavy",
    color: "#9a3d61",
    note: "Higher means heavier here.",
  },
  {
    key: "cycle",
    area: "Cycle",
    text: "How manageable has your cycle felt?",
    low: "Very hard",
    high: "Very manageable",
    color: "#7d6a86",
    note: "If this does not apply, neutral (3) is okay.",
  },
  {
    key: "support",
    area: "Support",
    text: "How supported do you feel right now?",
    low: "Very alone",
    high: "Very supported",
    color: "#3e6f78",
  },
];

function bandFor(score: number): string {
  if (score >= 85) return "Well supported";
  if (score >= 65) return "Steady";
  if (score >= 40) return "Finding balance";
  return "Running low";
}

function suggestionsFor(record: HealthCheckin): string[] {
  const items: string[] = [];
  if (record.sleep <= 2) items.push("Protect one small window for rest tonight — even 20 quiet minutes counts.");
  if (record.energy <= 2) items.push("Ask for one practical lift this week, and let something be good enough.");
  if (record.stress >= 4) items.push("Try a two-minute breathing pause before your next task. Name what is within your control.");
  if (record.cycle <= 2) items.push("Note how your cycle is affecting you. Persistent pain or very heavy bleeding is worth checking with a health professional.");
  if (record.support <= 2) items.push("Reach out to one person you trust. You do not have to carry everything alone.");
  if (items.length === 0) items.push("Keep doing what is working. A short check-in like this helps you notice changes early.");
  items.push("This is a self-reflection tool, not a medical assessment or diagnosis.");
  return items;
}

function decorate(record: HealthCheckin): DecoratedCheckin {
  return { ...record, band: bandFor(record.score), suggestions: suggestionsFor(record) };
}

function scoreColor(score: number): string {
  if (score >= 65) return "#45654f";
  if (score >= 40) return "#8a6526";
  return "#9a3d61";
}

export default function Health() {
  const { t } = useLang();
  const { toast } = useToast();

  const [articles, setArticles] = useState<HealthArticle[]>([]);
  const [articlesLoading, setArticlesLoading] = useState(true);
  const [articlesError, setArticlesError] = useState<string | null>(null);
  const [category, setCategory] = useState("All");
  const [reading, setReading] = useState<HealthArticle | null>(null);

  const [answers, setAnswers] = useState<Answers>({
    sleep: null,
    energy: null,
    stress: null,
    cycle: null,
    support: null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [snapshot, setSnapshot] = useState<DecoratedCheckin | null>(null);
  const [history, setHistory] = useState<DecoratedCheckin[]>([]);

  const loadArticles = () => {
    setArticlesLoading(true);
    setArticlesError(null);
    api<HealthArticle[]>("/health/articles")
      .then(setArticles)
      .catch((error: Error) => setArticlesError(error.message))
      .finally(() => setArticlesLoading(false));
  };

  useEffect(() => {
    loadArticles();
    api<HealthCheckin[]>("/health/checkins")
      .then((records) => {
        const decorated = records.map(decorate);
        setHistory(decorated);
        setSnapshot((current) => current ?? decorated[0] ?? null);
      })
      .catch(() => undefined);
  }, []);

  const answeredCount = QUESTIONS.filter((question) => answers[question.key] !== null).length;
  const allAnswered = answeredCount === QUESTIONS.length;

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(articles.map((article) => article.category)))],
    [articles],
  );

  const filteredArticles = useMemo(
    () => articles.filter((article) => category === "All" || article.category === category),
    [articles, category],
  );

  const submitCheckin = async () => {
    if (!allAnswered) {
      toast("Answer all five to see your snapshot — there are no wrong answers.", "info");
      return;
    }
    setSubmitting(true);
    try {
      const created = await api<DecoratedCheckin>("/health/checkins", {
        method: "POST",
        body: {
          sleep: answers.sleep,
          energy: answers.energy,
          stress: answers.stress,
          cycle: answers.cycle,
          support: answers.support,
        },
      });
      setSnapshot(created);
      setHistory((current) => [created, ...current]);
      setAnswers({ sleep: null, energy: null, stress: null, cycle: null, support: null });
      toast("Check-in saved. Take what is useful and leave the rest.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not save your check-in.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="HER HEALTH"
        title={
          <>
            Her health, <em className="font-light italic text-berry">clearly explained.</em>
          </>
        }
        subtitle={t("page.health.subtitle")}
        actions={
          <span className="flex items-center gap-2 rounded-full border border-gold/25 bg-gold-soft/60 px-3.5 py-2 text-[11px] font-semibold text-[#77571f]">
            <ShieldCheck size={13} /> Education, not diagnosis
          </span>
        }
      />

      {/* Wellness check-in */}
      <section className="card relative mb-6 animate-fade-up overflow-hidden">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-sage-soft/70 blur-3xl" />
        <div className="relative grid lg:grid-cols-[minmax(0,1fr)_336px]">
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Wellness check-in</p>
                <h2 className="mt-1.5 font-display text-[26px] leading-tight text-ink sm:text-[30px]">
                  A two-minute check on how you are
                </h2>
                <p className="mt-1.5 max-w-lg text-[12.5px] leading-relaxed text-ink-soft">
                  Not a medical test. Just five honest answers to help you notice your own rhythm
                  — and what might need a little care.
                </p>
              </div>
              <span className="chip bg-cream text-ink-soft">
                {answeredCount} of {QUESTIONS.length} answered
              </span>
            </div>

            <div className="mt-5 divide-y divide-ink/[0.06]">
              {QUESTIONS.map((question) => {
                const value = answers[question.key];
                return (
                  <div key={question.key} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <p className="text-[12.5px] font-semibold text-ink">
                        <span
                          className="mr-2 text-[9.5px] font-bold uppercase tracking-[0.14em]"
                          style={{ color: question.color }}
                        >
                          {question.area}
                        </span>
                        {question.text}
                      </p>
                      {question.note && (
                        <span className="text-[9.5px] text-ink-soft/65">{question.note}</span>
                      )}
                    </div>
                    <div className="mt-2.5 flex items-center gap-3">
                      <span className="hidden w-[92px] shrink-0 text-right text-[9.5px] leading-tight text-ink-soft/70 sm:block">
                        {question.low}
                      </span>
                      <div
                        className="flex flex-1 items-center gap-1.5"
                        role="group"
                        aria-label={question.text}
                      >
                        {[1, 2, 3, 4, 5].map((number) => {
                          const selected = value === number;
                          return (
                            <button
                              key={number}
                              type="button"
                              onClick={() =>
                                setAnswers((current) => ({ ...current, [question.key]: number }))
                              }
                              aria-pressed={selected}
                              aria-label={`${number} out of 5 — ${number <= 2 ? question.low : number >= 4 ? question.high : "somewhere in between"}`}
                              className={cn(
                                "grid h-8 flex-1 place-items-center rounded-full border text-[11px] font-bold transition-all duration-200",
                                selected
                                  ? "scale-[1.04] border-transparent text-white shadow-soft"
                                  : "border-ink/[0.09] bg-paper/70 text-ink-soft/70 hover:border-ink/25 hover:text-ink",
                              )}
                              style={selected ? { backgroundColor: question.color } : undefined}
                            >
                              {number}
                            </button>
                          );
                        })}
                      </div>
                      <span className="hidden w-[92px] shrink-0 text-[9.5px] leading-tight text-ink-soft/70 sm:block">
                        {question.high}
                      </span>
                    </div>
                    <div className="mt-1.5 flex justify-between text-[9px] text-ink-soft/55 sm:hidden">
                      <span>{question.low}</span>
                      <span>{question.high}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={submitCheckin}
                disabled={submitting || !allAnswered}
                className="btn btn-primary btn-md"
              >
                {submitting ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <>
                    <Sparkles size={14} /> See my snapshot
                  </>
                )}
              </button>
              <p className="text-[10px] leading-relaxed text-ink-soft/70">
                {allAnswered
                  ? "Your answers are kept only for your own check-in history."
                  : "Answer all five to see your gentle snapshot."}
              </p>
            </div>
          </div>

          {/* Snapshot */}
          <div className="relative border-t border-ink/[0.06] bg-gradient-to-b from-cream/70 to-blush/30 p-5 text-center sm:p-7 lg:border-l lg:border-t-0">
            {snapshot ? (
              <div className="animate-fade-in">
                <p className="eyebrow">Your snapshot</p>
                <div className="mt-3 flex justify-center">
                  <ScoreRing
                    value={snapshot.score}
                    size={138}
                    stroke={9}
                    color={scoreColor(snapshot.score)}
                    caption={snapshot.band}
                  />
                </div>
                <p className="mt-2.5 text-[10px] text-ink-soft/70">
                  Latest check-in · {relativeDays(snapshot.created_at)}
                </p>
                <ul className="mt-4 space-y-2 text-left">
                  {snapshot.suggestions.slice(0, 4).map((suggestion, index) => (
                    <li key={suggestion} className="flex items-start gap-2">
                      {index === snapshot.suggestions.slice(0, 4).length - 1 && suggestion.startsWith("This is") ? (
                        <ShieldCheck size={12} className="mt-0.5 shrink-0 text-sage" />
                      ) : (
                        <CheckCircle2 size={12} className="mt-0.5 shrink-0 text-berry/70" />
                      )}
                      <span
                        className={cn(
                          "text-[10.5px] leading-relaxed",
                          suggestion.startsWith("This is") ? "text-ink-soft/70" : "text-ink-soft",
                        )}
                      >
                        {suggestion}
                      </span>
                    </li>
                  ))}
                </ul>
                {history.length > 1 && (
                  <div className="mt-4 border-t border-ink/[0.07] pt-3">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-ink-soft/60">
                      Earlier check-ins
                    </p>
                    <div className="mt-2 space-y-1.5">
                      {history.slice(1, 4).map((record) => (
                        <div
                          key={record.id}
                          className="flex items-center justify-between rounded-lg bg-paper/60 px-2.5 py-1.5 text-[10px]"
                        >
                          <span className="text-ink-soft">{formatDate(record.created_at)}</span>
                          <span className="font-semibold" style={{ color: scoreColor(record.score) }}>
                            {record.score} · {record.band}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center py-6">
                <div className="relative grid h-28 w-28 place-items-center rounded-full border border-dashed border-ink/15 bg-paper/50">
                  <HeartPulse size={30} strokeWidth={1.2} className="text-ink-soft/35" />
                  <span className="absolute -right-1 -top-1 grid h-7 w-7 place-items-center rounded-full bg-sage-soft text-sage">
                    <Sparkles size={13} />
                  </span>
                </div>
                <p className="mt-4 font-display text-[19px] leading-tight text-ink">
                  Your reflection will appear here.
                </p>
                <p className="mt-1.5 max-w-[230px] text-[11px] leading-relaxed text-ink-soft">
                  Five quick answers, a gentle snapshot, and one or two small things that might
                  help this week.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="mb-8 grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: FileCheck2,
            title: "Reviewed & dated",
            text: "Every article names its reviewer and last review date before you read it.",
          },
          {
            icon: Stethoscope,
            title: "Education, not diagnosis",
            text: "We explain common topics clearly. We never diagnose, prescribe or replace your clinician.",
          },
          {
            icon: CalendarCheck,
            title: "Your body, your choice",
            text: "Ask a qualified professional about your own situation. You deserve to be taken seriously.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="card-flat flex items-start gap-3 p-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage-soft text-sage">
                <Icon size={16} strokeWidth={1.7} />
              </span>
              <div>
                <p className="text-[12px] font-semibold text-ink">{item.title}</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-soft">{item.text}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Health library */}
      <section>
        <SectionHeading
          eyebrow="Her health library"
          title="Reviewed reads, in plain language"
          description="Choose a topic. Each piece tells you who reviewed it, when, and where the source material comes from."
          action={
            <div className="no-scrollbar hidden max-w-full gap-1.5 overflow-x-auto md:flex">
              {categories.map((item) => (
                <button
                  key={item}
                  onClick={() => setCategory(item)}
                  aria-pressed={category === item}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-[10.5px] font-semibold transition",
                    category === item
                      ? "border-sage bg-sage text-white"
                      : "border-ink/10 bg-paper/70 text-ink-soft hover:border-ink/25 hover:text-ink",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          }
        />

        <div className="no-scrollbar -mx-1 mt-4 flex gap-1.5 overflow-x-auto px-1 pb-1 md:hidden">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-[10.5px] font-semibold transition",
                category === item
                  ? "border-sage bg-sage text-white"
                  : "border-ink/10 bg-paper/70 text-ink-soft",
              )}
            >
              {item}
            </button>
          ))}
        </div>

        {articlesError ? (
          <div className="card mt-5 flex flex-col items-center gap-3 px-6 py-12 text-center">
            <p className="font-display text-xl">The health library couldn't load.</p>
            <p className="max-w-sm text-[12.5px] text-ink-soft">{articlesError}</p>
            <button onClick={loadArticles} className="btn btn-primary btn-sm mt-1">
              <RefreshCw size={13} /> Try again
            </button>
          </div>
        ) : articlesLoading ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="card h-[330px] animate-pulse bg-paper/50" />
            ))}
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredArticles.map((article, index) => (
              <article
                key={article.id}
                className="card group flex animate-fade-up flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
                style={{ animationDelay: `${index * 55}ms` }}
              >
                <button
                  type="button"
                  onClick={() => setReading(article)}
                  className="block w-full text-left"
                >
                  <CoverArt category={article.category} className="h-[128px] w-full" compact />
                  <span className="sr-only">Read {article.title}</span>
                </button>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Tag tone="sage">{article.category}</Tag>
                    <span className="flex items-center gap-1 text-[10px] text-ink-soft/70">
                      <Clock3 size={11} /> {article.read_minutes} min read
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-[20px] leading-[1.2] text-ink transition-colors group-hover:text-sage">
                    {article.title}
                  </h3>
                  <p className="mt-2.5 line-clamp-3 text-[12px] leading-[1.7] text-ink-soft">
                    {article.summary}
                  </p>
                  <div className="mt-auto pt-4">
                    <div className="flex items-center gap-1.5 border-t border-ink/[0.06] pt-3 text-[10px] text-ink-soft/75">
                      <ShieldCheck size={11} className="shrink-0 text-sage" />
                      <span className="truncate">Reviewed {formatDate(article.last_reviewed_at)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReading(article)}
                      className="btn btn-soft btn-sm mt-3 w-full"
                    >
                      <BookOpen size={13} /> Read article
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <p className="mt-4 flex items-start gap-2 rounded-2xl border border-dashed border-ink/[0.12] px-4 py-3 text-[10.5px] leading-relaxed text-ink-soft/85">
          <ShieldCheck size={13} className="mt-0.5 shrink-0 text-sage" />
          Prototype notice: these articles are educational samples awaiting qualified clinical
          review before launch. They are not medical advice. For personal concerns, speak with a
          qualified health professional.
        </p>
      </section>

      {/* Reader modal */}
      <Modal
        open={Boolean(reading)}
        onClose={() => setReading(null)}
        title={reading?.title ?? ""}
        subtitle={reading ? `${reading.category} · ${reading.read_minutes} min read` : undefined}
      >
        {reading && (
          <article>
            <CoverArt category={reading.category} className="mb-5 h-32 w-full rounded-2xl" compact />
            <p className="font-display text-[19px] italic leading-relaxed text-ink/80">
              {reading.summary}
            </p>

            <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-sage-soft/60 px-4 py-3">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-sage" />
              <p className="text-[11px] leading-relaxed text-ink-soft">
                <span className="font-semibold text-ink">Educational information only.</span> This
                article does not diagnose or treat any condition and does not replace advice from
                a qualified health professional who knows your situation.
              </p>
            </div>

            <div className="prose-her mt-5">
              {reading.content.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-6 grid gap-2 rounded-2xl border border-ink/[0.07] bg-cream/50 p-4 text-[11px] sm:grid-cols-2">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-ink-soft/60">
                  Reviewer
                </p>
                <p className="mt-1 font-semibold text-ink">{reading.reviewer}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-ink-soft/60">
                  Last reviewed
                </p>
                <p className="mt-1 font-semibold text-ink">{formatDate(reading.last_reviewed_at)}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <a
                href={reading.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-sm"
              >
                <ExternalLink size={13} /> View source material <ArrowUpRight size={13} />
              </a>
              <button onClick={() => setReading(null)} className="btn btn-primary btn-sm">
                Close article
              </button>
            </div>
          </article>
        )}
      </Modal>
    </>
  );
}
