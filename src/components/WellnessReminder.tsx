import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flower2,
  Heart,
  Leaf,
  Moon,
  Salad,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { useLang, type TranslationKey } from "../context/LanguageContext";
import { cn } from "../lib/format";

type ReminderId = "water" | "food" | "sleep" | "move" | "breath" | "cycle";

type ReminderDef = {
  id: ReminderId;
  icon: LucideIcon;
  /** Icon chip tint — existing design-system colors only. */
  tone: string;
};

/** Dictionary keys are listed explicitly so the compiler proves they exist. */
const TEXT_KEYS: Record<ReminderId, { message: TranslationKey; tip: TranslationKey }> = {
  water: { message: "health.reminder.water", tip: "health.reminder.waterTip" },
  food: { message: "health.reminder.food", tip: "health.reminder.foodTip" },
  sleep: { message: "health.reminder.sleep", tip: "health.reminder.sleepTip" },
  move: { message: "health.reminder.move", tip: "health.reminder.moveTip" },
  breath: { message: "health.reminder.breath", tip: "health.reminder.breathTip" },
  cycle: { message: "health.reminder.cycle", tip: "health.reminder.cycleTip" },
};

const REMINDERS: ReminderDef[] = [
  { id: "water", icon: Droplets, tone: "bg-sage-soft text-sage" },
  { id: "food", icon: Salad, tone: "bg-gold-soft text-[#8a6a2f]" },
  { id: "sleep", icon: Moon, tone: "bg-plum/10 text-plum" },
  { id: "move", icon: Leaf, tone: "bg-sage-soft text-sage" },
  { id: "breath", icon: Heart, tone: "bg-blush text-berry-dark" },
  { id: "cycle", icon: Flower2, tone: "bg-sand text-plum" },
];

/**
 * One featured reminder at a time. A full turn through all six takes ~36
 * minutes, so no reminder comes back on its own more often than that.
 */
const ROTATE_MS = 6 * 60 * 1000;

function shuffledIndexes(length: number): number[] {
  const indexes = Array.from({ length }, (_, i) => i);
  for (let i = indexes.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = indexes[i];
    indexes[i] = indexes[j];
    indexes[j] = swap;
  }
  return indexes;
}

/**
 * Gentle wellness reminder card.
 *
 * Shows one friendly nudge with a small practical suggestion, rotates on its
 * own, and can be stepped through by hand. No questions, no checklists, no
 * habit tracking — just a thoughtful friend tapping you on the shoulder.
 */
export function WellnessReminder() {
  const { t } = useLang();
  const [order] = useState<number[]>(() => shuffledIndexes(REMINDERS.length));
  const [pos, setPos] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const timerRef = useRef<number | null>(null);

  const count = REMINDERS.length;
  const reminder = REMINDERS[order[pos]];

  const goTo = useCallback(
    (next: number) => {
      setPos(((next % count) + count) % count);
    },
    [count],
  );

  const prev = useCallback(() => goTo(pos - 1), [goTo, pos]);
  const next = useCallback(() => goTo(pos + 1), [goTo, pos]);

  // `pos` in the deps means any change — auto or manual — restarts the quiet
  // countdown, so a nudge you just read stays up for the full interval.
  useEffect(() => {
    if (hidden || paused || count <= 1) return;
    timerRef.current = window.setInterval(() => {
      setPos((current) => (current + 1) % count);
    }, ROTATE_MS);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [hidden, paused, count, pos]);

  if (hidden) return null;

  const Icon = reminder.icon;
  const messageKey = TEXT_KEYS[reminder.id].message;
  const tipKey = TEXT_KEYS[reminder.id].tip;

  return (
    <section
      className="card animate-fade-up overflow-hidden"
      aria-roledescription="carousel"
      aria-label={t("health.reminder.eyebrow")}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="relative p-5 sm:p-6">
        <button
          type="button"
          onClick={() => setHidden(true)}
          aria-label={t("health.reminder.dismissSr")}
          title={t("health.reminder.dismiss")}
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-ink/10 bg-paper/70 text-ink-soft transition hover:border-ink/25 hover:text-ink"
        >
          <X size={14} />
        </button>

        <div aria-live="polite">
          <div
            key={pos}
            className="animate-fade-in flex items-start gap-3.5 pr-8 sm:gap-4"
          >
            <span
              className={cn(
                "grid h-11 w-11 shrink-0 place-items-center rounded-full",
                reminder.tone,
              )}
            >
              <Icon size={19} strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <p className="eyebrow">{t("health.reminder.eyebrow")}</p>
              <p className="mt-1.5 font-display text-[18px] leading-[1.35] text-ink sm:text-[20px]">
                {t(messageKey)}
              </p>
              <p className="mt-2 flex items-start gap-1.5 text-[12px] leading-relaxed text-ink-soft">
                <Sparkles size={12} className="mt-[3px] shrink-0 text-gold" />
                <span>
                  <span className="font-semibold text-ink">
                    {t("health.reminder.suggestion")}:
                  </span>{" "}
                  {t(tipKey)}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-ink/[0.06] px-5 py-2.5 sm:px-6">
        <div className="flex items-center gap-1" role="group" aria-label={t("health.reminder.ariaLabel")}>
          {REMINDERS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={t("health.reminder.goTo", { n: i + 1, total: count })}
              aria-current={i === pos ? "true" : undefined}
              className="group grid h-7 place-items-center px-1"
            >
              <span
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === pos
                    ? "w-5 bg-berry"
                    : "w-1.5 bg-ink/20 group-hover:bg-ink/40",
                )}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={prev}
            aria-label={t("health.reminder.prev")}
            title={t("health.reminder.prev")}
            className="grid h-8 w-8 place-items-center rounded-full border border-ink/10 bg-paper/70 text-ink-soft transition hover:border-ink/25 hover:text-ink"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label={t("health.reminder.next")}
            title={t("health.reminder.next")}
            className="grid h-8 w-8 place-items-center rounded-full border border-ink/10 bg-paper/70 text-ink-soft transition hover:border-ink/25 hover:text-ink"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}
