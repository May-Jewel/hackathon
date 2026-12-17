import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Compass,
  HeartPulse,
  MapPin,
  Mic2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { PageHeader, Tag } from "../components/ui";
import { useLang, type TranslationKey } from "../context/LanguageContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { cn, countdown, formatDayMonth, formatEventDate } from "../lib/format";
import type { CommunityEvent } from "../types";

const PROGRAMME: Array<{
  monthKey: TranslationKey;
  nameKey: TranslationKey;
  themeKey: TranslationKey;
  icon: typeof Mic2;
  color: string;
  tint: string;
}> = [
  { monthKey: "comm.month1", nameKey: "comm.prog.1", themeKey: "comm.prog.1.theme", icon: Mic2, color: "#9a3d61", tint: "#f6e2e1" },
  { monthKey: "comm.month2", nameKey: "comm.prog.2", themeKey: "comm.prog.2.theme", icon: HeartPulse, color: "#2f5f68", tint: "#e0eef0" },
  { monthKey: "comm.month3", nameKey: "comm.prog.3", themeKey: "comm.prog.3.theme", icon: Compass, color: "#7f6026", tint: "#f7ecd9" },
  { monthKey: "comm.month4", nameKey: "comm.prog.4", themeKey: "comm.prog.4.theme", icon: UsersRound, color: "#45654f", tint: "#e4ede6" },
];

const CARE_RULES: Array<{ titleKey: TranslationKey; textKey: TranslationKey }> = [
  { titleKey: "comm.care.r1.title", textKey: "comm.care.r1.text" },
  { titleKey: "comm.care.r2.title", textKey: "comm.care.r2.text" },
  { titleKey: "comm.care.r3.title", textKey: "comm.care.r3.text" },
];

export default function Community() {
  const { t } = useLang();
  const { toast } = useToast();

  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "mine">("all");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    api<CommunityEvent[]>("/community/events")
      .then(setEvents)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const registeredCount = useMemo(() => events.filter((event) => event.registered).length, [events]);
  const visible = useMemo(
    () => (filter === "mine" ? events.filter((event) => event.registered) : events),
    [events, filter],
  );

  const toggleRegistration = async (event: CommunityEvent) => {
    if (busyId !== null) return;
    setBusyId(event.id);
    try {
      if (event.registered) {
        await api(`/community/events/${event.id}/register`, { method: "DELETE" });
      } else {
        await api(`/community/events/${event.id}/register`, { method: "POST" });
      }
      setEvents((current) =>
        current.map((item) =>
          item.id === event.id ? { ...item, registered: !event.registered } : item,
        ),
      );
      toast(
        event.registered
          ? t("comm.toast.cancelled", { title: event.title })
          : t("comm.toast.registered", { title: event.title }),
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : t("comm.toast.error"), "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow={t("page.community.eyebrow")}
        title={
          <>
            {t("page.community.title")}{" "}
            <em className="font-light italic text-berry">{t("page.community.titleAccent")}</em>
          </>
        }
        subtitle={t("page.community.subtitle")}
        actions={
          <span className="flex items-center gap-2 rounded-full border border-ink/[0.08] bg-paper/70 px-3.5 py-2 text-[11px] font-semibold text-ink-soft">
            <CalendarDays size={13} className="text-berry" /> {t("comm.registeredBadge", { n: registeredCount })}
          </span>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_332px]">
        <div className="min-w-0">
          {/* Intro banner */}
          <section className="relative mb-5 animate-fade-up overflow-hidden rounded-[26px] bg-plum p-6 text-cream shadow-soft sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-berry/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-sage/20 blur-3xl" />
            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-xl">
                <p className="flex items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.22em] text-rose/80">
                  <Sparkles size={12} /> {t("comm.banner.eyebrow")}
                </p>
                <h2 className="mt-3 font-display text-[28px] font-light leading-[1.08] text-cream sm:text-[36px]">
                  {t("comm.banner.title")}{" "}
                  <em className="italic text-rose">{t("comm.banner.titleEm")}</em>
                </h2>
                <p className="mt-3 max-w-lg text-[12.5px] leading-relaxed text-cream/55">
                  {t("comm.banner.desc")}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PROGRAMME.map((item) => (
                  <span
                    key={item.nameKey}
                    className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold text-cream/80"
                  >
                    {t(item.nameKey)}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Filters */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex rounded-full border border-ink/[0.08] bg-paper/70 p-0.5">
              {(
                [
                  { key: "all", label: t("comm.filter.all", { n: events.length }) },
                  { key: "mine", label: t("comm.filter.mine", { n: registeredCount }) },
                ] as const
              ).map((option) => (
                <button
                  key={option.key}
                  onClick={() => setFilter(option.key)}
                  aria-pressed={filter === option.key}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition",
                    filter === option.key
                      ? "bg-plum text-cream shadow-sm"
                      : "text-ink-soft hover:text-ink",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <p className="text-[10.5px] text-ink-soft/70">{t("comm.sampleListing")}</p>
          </div>

          {error ? (
            <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
              <p className="font-display text-xl">{t("comm.errorTitle")}</p>
              <p className="max-w-sm text-[12.5px] text-ink-soft">{error}</p>
              <button onClick={load} className="btn btn-primary btn-sm mt-1">
                <RefreshCw size={13} /> {t("common.tryAgain")}
              </button>
            </div>
          ) : loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="card h-[280px] animate-pulse bg-paper/50" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="card flex flex-col items-center px-6 py-14 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-blush text-berry">
                <CalendarDays size={20} />
              </span>
              <p className="mt-3 font-display text-xl">
                {filter === "mine" ? t("comm.emptyMineTitle") : t("comm.emptyAllTitle")}
              </p>
              <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink-soft">
                {filter === "mine"
                  ? t("comm.emptyMineDesc")
                  : t("comm.emptyAllDesc")}
              </p>
              {filter === "mine" && (
                <button onClick={() => setFilter("all")} className="btn btn-soft btn-sm mt-4">
                  {t("comm.browseAll")} <ArrowRight size={13} />
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {visible.map((event, index) => {
                const date = formatDayMonth(event.event_date);
                const isPast = new Date(event.event_date).getTime() < Date.now();
                const busy = busyId === event.id;
                return (
                  <article
                    key={event.id}
                    className={cn(
                      "card group flex animate-fade-up flex-col p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift",
                      event.registered && "border-berry/25 bg-gradient-to-br from-blush/40 to-paper",
                    )}
                    style={{ animationDelay: `${Math.min(index, 5) * 55}ms` }}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          "grid h-[62px] w-[58px] shrink-0 place-items-center rounded-2xl",
                          event.registered ? "bg-berry text-white" : "bg-plum text-cream",
                        )}
                      >
                        <div className="text-center leading-none">
                          <div className="font-display text-[24px]">{date.day}</div>
                          <div className="mt-1 text-[8.5px] font-bold tracking-[0.18em] text-rose">
                            {date.month}
                          </div>
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Tag tone="sage">{event.event_type}</Tag>
                          {event.registered && (
                            <Tag tone="berry">
                              <Check size={10} /> {t("comm.going")}
                            </Tag>
                          )}
                          {isPast && <Tag tone="neutral">{t("comm.past")}</Tag>}
                        </div>
                        <h3 className="mt-2 font-display text-[21px] leading-[1.18] text-ink">
                          {event.title}
                        </h3>
                      </div>
                    </div>

                    <p className="mt-3.5 text-[12px] leading-[1.72] text-ink-soft">{event.description}</p>

                    <div className="mt-4 space-y-1.5 border-t border-ink/[0.06] pt-3.5 text-[11px] text-ink-soft">
                      <p className="flex items-start gap-2">
                        <Clock3 size={13} className="mt-0.5 shrink-0 text-ink-soft/50" />
                        <span>
                          {formatEventDate(event.event_date)}
                          {!isPast && (
                            <span className="ml-1.5 font-semibold text-berry">
                              · {countdown(event.event_date)}
                            </span>
                          )}
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <MapPin size={13} className="mt-0.5 shrink-0 text-ink-soft/50" />
                        <span>{event.location_or_online_link}</span>
                      </p>
                    </div>

                    <div className="mt-auto pt-4">
                      {event.registered ? (
                        <div className="flex items-center gap-2">
                          <span className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-sage-soft py-2.5 text-[11.5px] font-semibold text-sage">
                            <Check size={14} /> {t("comm.registered")}
                          </span>
                          <button
                            onClick={() => toggleRegistration(event)}
                            disabled={busy}
                            className="btn btn-ghost btn-sm"
                          >
                            {busy ? "…" : t("common.cancel")}
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => toggleRegistration(event)}
                          disabled={busy || isPast}
                          className="btn btn-primary btn-md w-full"
                        >
                          {busy ? (
                            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          ) : (
                            <>
                              {isPast ? t("comm.eventPassed") : t("comm.registerSeat")}
                              {!isPast && <ArrowRight size={14} />}
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <p className="mt-4 flex items-start gap-2 rounded-2xl border border-dashed border-ink/[0.12] px-4 py-3 text-[10.5px] leading-relaxed text-ink-soft/85">
            <ShieldCheck size={13} className="mt-0.5 shrink-0 text-sage" />
            {t("comm.notice")}
          </p>
        </div>

        {/* Right rail */}
        <aside className="space-y-4 xl:self-start">
          <section className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-sage to-[#45604f] p-5 text-white shadow-soft">
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
            <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">
              <ShieldCheck size={13} /> {t("comm.care.eyebrow")}
            </p>
            <h2 className="mt-2 font-display text-[20px] leading-tight">
              {t("comm.care.title")}
            </h2>
            <div className="mt-3.5 space-y-3">
              {CARE_RULES.map((rule) => (
                <div key={rule.titleKey} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/50" />
                  <div>
                    <p className="text-[11.5px] font-semibold text-white/90">{t(rule.titleKey)}</p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-white/60">{t(rule.textKey)}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 border-t border-white/10 pt-3 text-[9px] leading-relaxed text-white/40">
              {t("comm.care.footer")}
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
