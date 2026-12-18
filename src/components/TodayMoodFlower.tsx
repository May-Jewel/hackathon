import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LanguageContext";
import { api } from "../lib/api";
import { sameLocalDay } from "../lib/format";
import { MOOD_UPDATED_EVENT, moodByValue, moodLabel } from "../lib/moods";
import type { MoodCheckin } from "../types";
import { MoodFlower } from "./MoodFlower";

/**
 * Today's mood flower, rendered in the page header line on the right,
 * opposite the greeting/title. It reads the latest check-in from
 * /api/moods and updates live when a check-in is saved on the Emotions page
 * (MOOD_UPDATED_EVENT). No caption or card — the link's accessible
 * name and hover tooltip describe the current state.
 */
export function TodayMoodFlower() {
  const { lang, t } = useLang();
  const [latestMood, setLatestMood] = useState<MoodCheckin | null>(null);

  useEffect(() => {
    let active = true;

    api<MoodCheckin[]>("/moods?limit=5")
      .then((list) => {
        if (!active) return;
        const fetched = list[0] ?? null;
        if (!fetched) return;
        setLatestMood((current) => {
          if (!current) return fetched;
          return new Date(current.created_at).getTime() > new Date(fetched.created_at).getTime()
            ? current
            : fetched;
        });
      })
      .catch(() => undefined);

    const onUpdated = (event: Event) => {
      const detail = (event as CustomEvent<MoodCheckin>).detail;
      if (detail?.created_at) setLatestMood(detail);
    };
    window.addEventListener(MOOD_UPDATED_EVENT, onUpdated);

    return () => {
      active = false;
      window.removeEventListener(MOOD_UPDATED_EVENT, onUpdated);
    };
  }, []);

  const todayMood = latestMood && sameLocalDay(latestMood.created_at) ? latestMood : null;
  const mood = todayMood ? moodByValue(todayMood.mood_value) : null;
  const label = mood
    ? t("flower.checkedIn", {
        mood: lang === "my" ? moodLabel(mood, "my") : mood.label.toLowerCase(),
      })
    : t("flower.empty");

  return (
    <Link
      to="/emotions"
      aria-label={label}
      title={label}
      className="group grid h-24 w-24 shrink-0 place-items-center rounded-full transition hover:bg-blush/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-berry"
    >
      <MoodFlower
        value={todayMood ? todayMood.mood_value : null}
        className="h-full w-full transition-transform duration-300 group-hover:scale-105"
      />
    </Link>
  );
}
