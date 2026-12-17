import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Clock3,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { CoverArt } from "../components/CoverArt";
import { Modal } from "../components/Modal";
import { PageHeader, SectionHeading, Tag } from "../components/ui";
import { useLang } from "../context/LanguageContext";
import { api } from "../lib/api";
import { cn, formatDate } from "../lib/format";
import type { HealthArticle } from "../types";

export default function Health() {
  const { t } = useLang();

  const [articles, setArticles] = useState<HealthArticle[]>([]);
  const [articlesLoading, setArticlesLoading] = useState(true);
  const [articlesError, setArticlesError] = useState<string | null>(null);
  const [category, setCategory] = useState("All");
  const [reading, setReading] = useState<HealthArticle | null>(null);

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
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(articles.map((article) => article.category)))],
    [articles],
  );

  const filteredArticles = useMemo(
    () => articles.filter((article) => category === "All" || article.category === category),
    [articles, category],
  );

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
