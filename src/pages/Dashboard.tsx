import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { CoverArt } from "../components/CoverArt";
import { PageHeader, Tag } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { api } from "../lib/api";
import { cn, formatDate, formatNum, greeting, hostname, todayLabel } from "../lib/format";
import type { NewsItem } from "../types";

type SectionDef = {
  key: string;
  title: string;
  description: string;
  matches: string[];
};

const SECTIONS: SectionDef[] = [
  {
    key: "rights",
    title: "Women's Rights & Society",
    description: "Policy, equality, and the stories shaping women's lives.",
    matches: ["Rights", "Global", "Society"],
  },
  {
    key: "health",
    title: "Health & Wellbeing",
    description: "Trusted health coverage and wellbeing-focused reporting.",
    matches: ["Health", "Mental wellbeing", "Menstrual health", "Nutrition", "Preventive care", "Pregnancy & postpartum"],
  },
  {
    key: "education-career",
    title: "Education & Career",
    description: "Learning, work, and economic opportunity for women.",
    matches: ["Education", "Careers", "Career"],
  },
  {
    key: "opportunities",
    title: "Opportunities & Initiatives",
    description: "Community programs, initiatives, and ways to get involved.",
    matches: ["Community", "Opportunities", "Initiatives"],
  },
];

function sectionForCategory(category: string): SectionDef | undefined {
  return SECTIONS.find((s) => s.matches.some((m) => m.toLowerCase() === category.toLowerCase()));
}

export default function Dashboard() {
  const { user } = useAuth();
  const { lang, t } = useLang();
  const [searchParams, setSearchParams] = useSearchParams();

  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState<string | null>(null);

  const query = (searchParams.get("q") ?? "").trim();
  const activeSection = (searchParams.get("section") ?? "").trim();
  const firstName = user?.display_name.trim().split(/\s+/)[0] ?? t("common.friend");

  const loadNews = useCallback(() => {
    setNewsLoading(true);
    setNewsError(null);
    api<NewsItem[]>("/news")
      .then(setNews)
      .catch((error: Error) => setNewsError(error.message))
      .finally(() => setNewsLoading(false));
  }, []);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const filtered = useMemo(() => {
    const needle = query.toLowerCase();
    if (!needle) return news;
    return news.filter((item) =>
      [item.title, item.summary, item.publisher, item.category].some((value) =>
        value.toLowerCase().includes(needle),
      ),
    );
  }, [news, query]);

  const featuredItems = useMemo(() => {
    const picks = filtered.filter((i) => i.featured === 1);
    const base = picks.length >= 2 ? picks : filtered.slice(0, Math.min(5, filtered.length));
    return base.slice(0, 5);
  }, [filtered]);

  const sectionBlocks = useMemo(() => {
    return SECTIONS.map((section) => {
      const items = filtered.filter((item) =>
        section.matches.some((m) => m.toLowerCase() === item.category.toLowerCase()),
      );
      return { ...section, items };
    }).filter((s) => s.items.length > 0);
  }, [filtered]);

  const activeBlock = sectionBlocks.find((s) => s.key === activeSection) ?? null;

  const clearQuery = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("q");
    setSearchParams(next);
  };
  const setSection = (key: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (key) next.set("section", key);
    else next.delete("section");
    setSearchParams(next);
  };

  return (
    <>
      <PageHeader
        eyebrow={todayLabel(lang)}
        title={
          <>
            {greeting(lang)}, <em className="font-light italic text-berry">{firstName}.</em>
          </>
        }
        subtitle={t("page.dashboard.subtitle")}
      />

      <div className="space-y-8">
        {newsError ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
            <p className="font-display text-xl">{t("dash.errorTitle")}</p>
            <p className="max-w-sm text-[12.5px] text-ink-soft">{newsError}</p>
            <button onClick={loadNews} className="btn btn-primary btn-sm mt-1">
              <RefreshCw size={13} /> {t("common.tryAgain")}
            </button>
          </div>
        ) : newsLoading ? (
          <>
            <div className="card h-[420px] animate-pulse bg-paper/50" />
            <div className="space-y-4">
              <div className="h-6 w-52 animate-pulse rounded bg-paper/60" />
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2, 3, 4, 5].map((item) => (
                  <div key={item} className="card h-[320px] animate-pulse bg-paper/50" />
                ))}
              </div>
            </div>
          </>
        ) : filtered.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-16 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-blush text-berry">
              <Newspaper size={20} />
            </span>
            <p className="mt-3 font-display text-xl">{t("dash.emptyTitle")}</p>
            <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink-soft">
              {t("dash.emptyDesc")}
            </p>
            <button onClick={() => setSearchParams({})} className="btn btn-soft btn-sm mt-4">
              {t("dash.showAll")}
            </button>
          </div>
        ) : (
          <>
            {query && (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-ink/[0.07] bg-paper/70 px-4 py-2.5 text-[12px]">
                <span className="flex min-w-0 items-center gap-2 text-ink-soft">
                  <Search size={13} className="shrink-0" />
                  <span className="truncate">
                    {t("dash.resultsFor")} <span className="font-semibold text-ink">"{query}"</span>
                  </span>
                </span>
                <button
                  onClick={clearQuery}
                  className="flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-berry transition hover:bg-blush"
                >
                  {t("common.clear")} <X size={12} />
                </button>
              </div>
            )}

            {!query && featuredItems.length > 0 && !activeBlock && (
              <FeaturedCarousel items={featuredItems} />
            )}

            {activeBlock ? (
              <section className="space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <button
                      onClick={() => setSection(null)}
                      className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-berry transition hover:text-berry-dark"
                    >
                      <ArrowLeft size={13} /> Back to all news
                    </button>
                    <p className="eyebrow">Category</p>
                    <h2 className="mt-1 font-display text-[30px] leading-tight text-ink">{activeBlock.title}</h2>
                    <p className="mt-1 text-[12.5px] text-ink-soft">{activeBlock.description}</p>
                  </div>
                  <div className="text-[11px] text-ink-soft">
                    {lang === "my"
                      ? `သတင်း ${formatNum(activeBlock.items.length, lang)} ${t("dash.storyPlural")}`
                      : `${activeBlock.items.length} ${activeBlock.items.length === 1 ? t("dash.storySingular") : t("dash.storyPlural")}`}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {activeBlock.items.map((item, index) => (
                    <NewsCard key={item.id} item={item} index={index} />
                  ))}
                </div>
              </section>
            ) : (
              <div className="space-y-10">
                <div className="flex items-end justify-between gap-4 border-b border-ink/[0.07] pb-3">
                  <div>
                    <p className="eyebrow">News sections</p>
                    <h2 className="mt-1 font-display text-[28px] leading-tight text-ink">Explore by category</h2>
                  </div>
                  <p className="hidden text-[11px] text-ink-soft sm:block">
                    Real stories, attributed to original publishers.
                  </p>
                </div>

                {sectionBlocks.map((section) => (
                  <section key={section.key} className="space-y-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="h-px w-5 bg-berry/50" />
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-berry">{section.title}</p>
                        </div>
                        <p className="mt-1.5 text-[12px] text-ink-soft">{section.description}</p>
                      </div>
                      <button
                        onClick={() => setSection(section.key)}
                        className="inline-flex items-center gap-1.5 self-start text-[11.5px] font-semibold text-berry transition hover:text-berry-dark"
                      >
                        View all <ArrowRight size={13} />
                      </button>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {section.items.slice(0, 3).map((item, index) => (
                        <NewsCard key={item.id} item={item} index={index} />
                      ))}
                    </div>
                  </section>
                ))}

                {sectionBlocks.length === 0 && (
                  <div className="card px-6 py-10 text-center text-[13px] text-ink-soft">
                    No stories found for this view.
                  </div>
                )}
              </div>
            )}

            <p className="flex items-start gap-2 rounded-2xl border border-dashed border-ink/[0.12] px-4 py-3 text-[10.5px] leading-relaxed text-ink-soft/85">
              <Sparkles size={13} className="mt-0.5 shrink-0 text-gold" />
              {t("dash.disclaimer")}
            </p>
          </>
        )}
      </div>
    </>
  );
}

function FeaturedCarousel({ items }: { items: NewsItem[] }) {
  const { lang, t } = useLang();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<number | null>(null);
  const count = items.length;

  const goTo = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    setIndex(0);
  }, [count]);

  useEffect(() => {
    if (paused || count <= 1) return;
    timerRef.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, 3000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [paused, count]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  return (
    <section
      className="card overflow-hidden"
      aria-roledescription="carousel"
      aria-label="Featured news"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="flex items-center justify-between gap-3 border-b border-ink/[0.06] px-5 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Tag tone="berry">
            <Sparkles size={11} /> {t("dash.coverStory")}
          </Tag>
          <span className="truncate text-[11px] text-ink-soft">Top stories from trusted publishers</span>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <button
            onClick={prev}
            aria-label="Previous story"
            className="grid h-8 w-8 place-items-center rounded-full border border-ink/10 bg-paper text-ink-soft transition hover:border-berry/30 hover:text-berry"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            onClick={next}
            aria-label="Next story"
            className="grid h-8 w-8 place-items-center rounded-full border border-ink/10 bg-paper text-ink-soft transition hover:border-berry/30 hover:text-berry"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden">
        <div
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {items.map((item) => (
            <article key={item.id} className="grid min-w-full md:grid-cols-[1.1fr_0.9fr]" aria-roledescription="slide">
              <div className="relative order-first min-h-[240px] md:order-last md:min-h-[430px]">
                <CoverArt
                  category={item.category}
                  src={item.image_url}
                  alt=""
                  className="absolute inset-0 h-full w-full"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent md:bg-gradient-to-l" />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                <div className="flex flex-wrap items-center gap-2">
                  <Tag tone="neutral">{sectionForCategory(item.category)?.title ?? item.category}</Tag>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft/70">
                    {item.category}
                  </span>
                </div>
                <h2 className="mt-4 font-display text-[30px] leading-[1.1] tracking-[-0.01em] text-ink sm:text-[38px]">
                  {item.title}
                </h2>
                <p className="mt-4 max-w-xl text-[14px] leading-[1.8] text-ink-soft">{item.summary}</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-ink-soft">
                  <span className="font-semibold text-ink">{item.publisher}</span>
                  <span className="h-1 w-1 rounded-full bg-ink/25" />
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={12} />
                    {formatDate(item.published_at, lang)}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-ink/25" />
                  <span className="truncate">{hostname(item.source_url)}</span>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={item.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-md"
                  >
                    Read more <ArrowUpRight size={15} />
                  </a>
                  <span className="text-[10.5px] text-ink-soft/70">Source opens in a new tab</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-4 py-4 md:hidden">
          <button
            onClick={prev}
            aria-label="Previous story"
            className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full bg-paper/95 text-ink shadow-soft ring-1 ring-ink/10"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={next}
            aria-label="Next story"
            className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full bg-paper/95 text-ink shadow-soft ring-1 ring-ink/10"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-ink/[0.06] bg-paper/40 px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          {items.map((item, i) => (
            <button
              key={item.id}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}: ${item.title}`}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                i === index ? "w-7 bg-berry" : "w-2 bg-ink/15 hover:bg-ink/30",
              )}
            />
          ))}
        </div>
        <span className="text-[10px] font-semibold tabular-nums text-ink-soft/70">
          {index + 1} / {count}
        </span>
      </div>
    </section>
  );
}

function NewsCard({ item, index }: { item: NewsItem; index: number }) {
  const { lang } = useLang();
  const section = sectionForCategory(item.category);
  return (
    <article
      className="card group flex h-full animate-fade-up flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
      style={{ animationDelay: `${Math.min(index, 5) * 60}ms` }}
    >
      <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="block" aria-label={`Open source: ${item.title}`}>
        <CoverArt
          category={item.category}
          src={item.image_url}
          alt=""
          className="h-[152px] w-full transition duration-500 group-hover:scale-[1.01]"
          compact
        />
      </a>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Tag tone="berry">{section?.title ?? item.category}</Tag>
          {section && section.title.toLowerCase() !== item.category.toLowerCase() && (
            <span className="text-[10px] text-ink-soft/70">{item.category}</span>
          )}
        </div>
        <h3 className="mt-3 font-display text-[20px] leading-[1.22] text-ink transition-colors group-hover:text-berry-dark">
          <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="outline-none focus-visible:underline">
            {item.title}
          </a>
        </h3>
        <p className="mt-2.5 line-clamp-3 text-[12.5px] leading-[1.7] text-ink-soft">{item.summary}</p>
        <div className="mt-auto space-y-3 pt-4">
          <div className="flex items-center justify-between gap-3 text-[11px] text-ink-soft/80">
            <span className="truncate font-medium text-ink/75">{item.publisher}</span>
            <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
              <CalendarDays size={12} />
              {formatDate(item.published_at, lang)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-ink/[0.06] pt-3 text-[11px]">
            <span className="truncate text-ink-soft/65">Source: {hostname(item.source_url)}</span>
            <a
              href={item.source_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Read more: ${item.title} (${item.publisher})`}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-berry transition hover:text-berry-dark"
            >
              Read more <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
