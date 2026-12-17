import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  Flower2,
  Newspaper,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { CoverArt } from "../components/CoverArt";
import { PageHeader, Tag } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useLang, type TranslationKey } from "../context/LanguageContext";
import { api } from "../lib/api";
import { cn, formatDate, formatNum, greeting, hostname, todayLabel } from "../lib/format";
import type { NewsItem } from "../types";

const NOTE_KEYS: TranslationKey[] = [
  "dash.note.0",
  "dash.note.1",
  "dash.note.2",
  "dash.note.3",
  "dash.note.4",
];

export default function Dashboard() {
  const { user } = useAuth();
  const { lang, t } = useLang();
  const [searchParams, setSearchParams] = useSearchParams();

  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [category, setCategory] = useState("All");

  const query = (searchParams.get("q") ?? "").trim();
  const firstName = user?.display_name.trim().split(/\s+/)[0] ?? t("common.friend");

  // News category values come from the API and stay in their original language.
  const displayCategory = (cat: string) => (cat === "All" ? t("common.all") : cat);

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

  const categories = useMemo(() => {
    const unique = Array.from(new Set(news.map((item) => item.category)));
    return ["All", ...unique];
  }, [news]);

  const filtered = useMemo(() => {
    const needle = query.toLowerCase();
    return news.filter((item) => {
      const inCategory = category === "All" || item.category === category;
      const inQuery =
        !needle ||
        [item.title, item.summary, item.publisher, item.category].some((value) =>
          value.toLowerCase().includes(needle),
        );
      return inCategory && inQuery;
    });
  }, [news, category, query]);

  const featured = filtered.find((item) => item.featured === 1);
  const rest = filtered.filter((item) => item !== featured);

  const note = t(NOTE_KEYS[Math.floor(new Date().getDate()) % NOTE_KEYS.length]);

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

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_316px]">
        {/* Main news column */}
        <div className="min-w-0 space-y-6">
          {newsError ? (
            <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
              <p className="font-display text-xl">{t("dash.errorTitle")}</p>
              <p className="max-w-sm text-[12.5px] text-ink-soft">{newsError}</p>
              <button onClick={loadNews} className="btn btn-primary btn-sm mt-1">
                <RefreshCw size={13} /> {t("common.tryAgain")}
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                  {categories.map((item) => (
                    <button
                      key={item}
                      onClick={() => setCategory(item)}
                      aria-pressed={category === item}
                      className={cn(
                        "shrink-0 rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition-all duration-200",
                        category === item
                          ? "border-plum bg-plum text-cream shadow-soft"
                          : "border-ink/[0.09] bg-paper/70 text-ink-soft hover:border-ink/20 hover:text-ink",
                      )}
                    >
                      {displayCategory(item)}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-ink-soft">
                  <Newspaper size={13} />
                  <span>
                    {lang === "my"
                      ? `သတင်း ${formatNum(filtered.length, lang)} ${t("dash.storyPlural")}`
                      : `${filtered.length} ${filtered.length === 1 ? t("dash.storySingular") : t("dash.storyPlural")}`}
                  </span>
                </div>
              </div>

              {query && (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-ink/[0.07] bg-paper/70 px-4 py-2.5 text-[12px]">
                  <span className="flex min-w-0 items-center gap-2 text-ink-soft">
                    <Search size={13} className="shrink-0" />
                    <span className="truncate">
                      {t("dash.resultsFor")} <span className="font-semibold text-ink">"{query}"</span>
                    </span>
                  </span>
                  <button
                    onClick={() => setSearchParams({})}
                    className="flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-berry transition hover:bg-blush"
                  >
                    {t("common.clear")} <X size={12} />
                  </button>
                </div>
              )}

              {newsLoading ? (
                <>
                  <div className="card h-[360px] animate-pulse bg-paper/50" />
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[0, 1, 2, 3].map((item) => (
                      <div key={item} className="card h-[300px] animate-pulse bg-paper/50" />
                    ))}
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
                  <button
                    onClick={() => {
                      setCategory("All");
                      setSearchParams({});
                    }}
                    className="btn btn-soft btn-sm mt-4"
                  >
                    {t("dash.showAll")}
                  </button>
                </div>
              ) : (
                <>
                  {featured && <FeaturedStory item={featured} categoryLabel={displayCategory(featured.category)} />}

                  {rest.length > 0 && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {rest.map((item, index) => (
                        <NewsCard
                          key={item.id}
                          item={item}
                          index={index}
                          categoryLabel={displayCategory(item.category)}
                        />
                      ))}
                    </div>
                  )}

                  <p className="flex items-start gap-2 rounded-2xl border border-dashed border-ink/[0.12] px-4 py-3 text-[10.5px] leading-relaxed text-ink-soft/85">
                    <Sparkles size={13} className="mt-0.5 shrink-0 text-gold" />
                    {t("dash.disclaimer")}
                  </p>
                </>
              )}
            </>
          )}
        </div>

        {/* Right rail */}
        <aside className="space-y-4 xl:self-start">
          {/* Quote */}
          <section className="relative overflow-hidden rounded-[24px] bg-plum p-5 text-cream shadow-soft">
            <div className="pointer-events-none absolute -bottom-10 -right-8 h-32 w-32 rounded-full bg-berry/40 blur-2xl" />
            <Flower2 size={86} strokeWidth={0.7} className="absolute -right-3 -top-3 text-white/[0.07]" />
            <p className="relative text-[9px] font-bold uppercase tracking-[0.2em] text-rose/75">
              {t("dash.noteEyebrow")}
            </p>
            <p className="relative mt-3 font-display text-[22px] font-light italic leading-snug text-cream/95">
              "{note}"
            </p>
            <div className="relative mt-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-cream/35">
              <span className="h-px w-5 bg-cream/25" />
              {t("dash.noteFooter")}
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}

function FeaturedStory({ item, categoryLabel }: { item: NewsItem; categoryLabel: string }) {
  const { lang, t } = useLang();
  return (
    <article className="card group relative grid animate-fade-up overflow-hidden md:grid-cols-[1.12fr_0.88fr]">
      <CoverArt category={item.category} className="order-first h-48 w-full md:order-last md:h-full md:min-h-[340px]" />
      <div className="flex flex-col justify-center p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Tag tone="berry">
            <Sparkles size={11} /> {t("dash.coverStory")}
          </Tag>
          <Tag tone="neutral">{categoryLabel}</Tag>
        </div>
        <h2 className="mt-4 font-display text-[28px] leading-[1.12] tracking-[-0.01em] text-ink sm:text-[34px]">
          {item.title}
        </h2>
        <p className="mt-3.5 max-w-xl text-[13.5px] leading-[1.75] text-ink-soft">{item.summary}</p>
        <div className="mt-5 flex items-center gap-2 text-[11px] text-ink-soft">
          <span className="font-semibold text-ink">{item.publisher}</span>
          <span className="h-1 w-1 rounded-full bg-ink/25" />
          <span>{formatDate(item.published_at, lang)}</span>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a
            href={item.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-md"
          >
            {t("dash.readTheOriginal")} <ArrowUpRight size={15} />
          </a>
          <span className="text-[10.5px] text-ink-soft/70">{hostname(item.source_url)}</span>
        </div>
      </div>
    </article>
  );
}

function NewsCard({
  item,
  index,
  categoryLabel,
}: {
  item: NewsItem;
  index: number;
  categoryLabel: string;
}) {
  const { lang, t } = useLang();
  return (
    <article
      className="card group flex animate-fade-up flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
      style={{ animationDelay: `${Math.min(index, 5) * 60}ms` }}
    >
      <CoverArt category={item.category} className="h-[132px] w-full" compact />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2">
          <Tag tone="berry">{categoryLabel}</Tag>
          <span className="truncate text-[10.5px] text-ink-soft/80">{item.publisher}</span>
        </div>
        <h3 className="mt-3 font-display text-[20px] leading-[1.22] text-ink transition-colors group-hover:text-berry-dark">
          {item.title}
        </h3>
        <p className="mt-2.5 line-clamp-3 text-[12.5px] leading-[1.7] text-ink-soft">{item.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink/[0.06] pt-3.5 text-[11px]">
          <span className="flex items-center gap-1.5 whitespace-nowrap text-ink-soft/80">
            <CalendarDays size={12} />
            {formatDate(item.published_at, lang)}
          </span>
          <a
            href={item.source_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("dash.readOriginalAria", { title: item.title, publisher: item.publisher })}
            className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-berry transition hover:text-berry-dark"
          >
            {t("dash.readOriginal")} <ArrowUpRight size={13} />
          </a>
        </div>
      </div>
    </article>
  );
}
