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
import { useLang } from "../context/LanguageContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { cn, countdown, formatDayMonth, formatEventDate } from "../lib/format";
import type { CommunityEvent } from "../types";

const PROGRAMME = [
  {
    month: "Month 1",
    name: "Her Voices",
    theme: "Every woman has a story worth hearing.",
    icon: Mic2,
    color: "#9a3d61",
    tint: "#f6e2e1",
  },
  {
    month: "Month 2",
    name: "Her Health",
    theme: "Knowledge helps women make informed choices.",
    icon: HeartPulse,
    color: "#2f5f68",
    tint: "#e0eef0",
  },
  {
    month: "Month 3",
    name: "Her Future",
    theme: "Her experience still has value.",
    icon: Compass,
    color: "#7f6026",
    tint: "#f7ecd9",
  },
  {
    month: "Month 4",
    name: "Her Together",
    theme: "Stronger communities grow together.",
    icon: UsersRound,
    color: "#45654f",
    tint: "#e4ede6",
  },
];

const CARE_RULES = [
  {
    title: "Consent first",
    text: "Share only your own story. Never someone else's without their permission.",
  },
  {
    title: "Respect privacy",
    text: "What is shared in a circle stays in the circle. No screenshots, no naming others.",
  },
  {
    title: "Speak up safely",
    text: "Harassment is never tolerated. Use a report tool or tell a moderator — you will be believed.",
  },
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
          ? `Registration cancelled for "${event.title}".`
          : `You're registered for "${event.title}". Sample confirmation saved.`,
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update your registration.", "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="HER COMMUNITY"
        title={
          <>
            Her community, <em className="font-light italic text-berry">stronger together.</em>
          </>
        }
        subtitle={t("page.community.subtitle")}
        actions={
          <span className="flex items-center gap-2 rounded-full border border-ink/[0.08] bg-paper/70 px-3.5 py-2 text-[11px] font-semibold text-ink-soft">
            <CalendarDays size={13} className="text-berry" /> {registeredCount} registered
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
                  <Sparkles size={12} /> Her Together · four-month programme
                </p>
                <h2 className="mt-3 font-display text-[28px] font-light leading-[1.08] text-cream sm:text-[36px]">
                  From a quiet screen to a{" "}
                  <em className="italic text-rose">real circle of women.</em>
                </h2>
                <p className="mt-3 max-w-lg text-[12.5px] leading-relaxed text-cream/55">
                  Workshops, honest conversations and community projects — designed to turn
                  digital support into real participation. Registration is free and optional.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PROGRAMME.map((item) => (
                  <span
                    key={item.name}
                    className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold text-cream/80"
                  >
                    {item.name}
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
                  { key: "all", label: `All events · ${events.length}` },
                  { key: "mine", label: `My registrations · ${registeredCount}` },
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
            <p className="text-[10.5px] text-ink-soft/70">Sample listings · no payment required</p>
          </div>

          {error ? (
            <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
              <p className="font-display text-xl">Events couldn't load right now.</p>
              <p className="max-w-sm text-[12.5px] text-ink-soft">{error}</p>
              <button onClick={load} className="btn btn-primary btn-sm mt-1">
                <RefreshCw size={13} /> Try again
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
                {filter === "mine" ? "No registrations yet." : "No events to show yet."}
              </p>
              <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink-soft">
                {filter === "mine"
                  ? "Browse the upcoming gatherings and reserve a seat whenever it feels right."
                  : "New workshops and circles will appear here soon."}
              </p>
              {filter === "mine" && (
                <button onClick={() => setFilter("all")} className="btn btn-soft btn-sm mt-4">
                  Browse all events <ArrowRight size={13} />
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
                              <Check size={10} /> Going
                            </Tag>
                          )}
                          {isPast && <Tag tone="neutral">Past</Tag>}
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
                            <Check size={14} /> You're registered
                          </span>
                          <button
                            onClick={() => toggleRegistration(event)}
                            disabled={busy}
                            className="btn btn-ghost btn-sm"
                          >
                            {busy ? "…" : "Cancel"}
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
                              {isPast ? "Event has passed" : "Register — free seat"}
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
            Prototype events are sample listings for demonstration. Registration is saved to your
            sample account only — no payment is taken and no real venue is booked. Each real
            campaign would name its organizer, partners and safeguarding plan.
          </p>
        </div>

        {/* Right rail */}
        <aside className="space-y-4 xl:self-start">
          <section className="card p-5">
            <p className="eyebrow">The programme</p>
            <h2 className="mt-1.5 font-display text-[21px] leading-tight text-ink">
              Four months, four ways to grow
            </h2>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-soft">
              A proposed roadmap for turning HER into a real community programme.
            </p>
            <div className="relative mt-4 space-y-4 before:absolute before:bottom-4 before:left-[15px] before:top-4 before:w-px before:bg-ink/[0.08]">
              {PROGRAMME.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.name} className="relative flex gap-3">
                    <span
                      className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full ring-4 ring-paper"
                      style={{ backgroundColor: item.tint, color: item.color }}
                    >
                      <Icon size={14} strokeWidth={1.9} />
                    </span>
                    <div className="pt-0.5">
                      <p
                        className="text-[8.5px] font-bold uppercase tracking-[0.18em]"
                        style={{ color: item.color }}
                      >
                        {item.month}
                      </p>
                      <p className="mt-0.5 font-display text-[16px] leading-tight text-ink">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-soft">{item.theme}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 rounded-xl bg-cream/70 px-3 py-2 text-[9.5px] leading-relaxed text-ink-soft/70">
              Proposed activities — not confirmed events. Each campaign would have an organizer,
              partners, budget and measurable objectives.
            </p>
          </section>

          <section className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-sage to-[#45604f] p-5 text-white shadow-soft">
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
            <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">
              <ShieldCheck size={13} /> Community care
            </p>
            <h2 className="mt-2 font-display text-[20px] leading-tight">
              A space that keeps you safe
            </h2>
            <div className="mt-3.5 space-y-3">
              {CARE_RULES.map((rule) => (
                <div key={rule.title} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/50" />
                  <div>
                    <p className="text-[11.5px] font-semibold text-white/90">{rule.title}</p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-white/60">{rule.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 border-t border-white/10 pt-3 text-[9px] leading-relaxed text-white/40">
              Proposed MVP guidelines. Moderation and reporting tools would be tested with real
              communities before launch.
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
