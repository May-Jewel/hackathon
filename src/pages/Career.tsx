import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  Cpu,
  ExternalLink,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  Info,
  Palette,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
  UtensilsCrossed,
  Wrench,
} from "lucide-react";
import { ProgressBar, ScoreRing } from "../components/ScoreRing";
import { PageHeader, Tag } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import {
  BREAK_REASONS,
  EDUCATION_OPTIONS,
  INTEREST_OPTIONS,
  SKILL_OPTIONS,
  WORK_TYPE_OPTIONS,
  descFor,
  labelFor,
} from "../lib/careerOptions";
import { cn } from "../lib/format";
import type {
  CareerProfile,
  CareerResponse,
  CareerResult,
  CareerSuggestion,
  CareerSuggestionsResponse,
} from "../types";

const INTEREST_ICONS = {
  technology: Cpu,
  health: HeartPulse,
  education: GraduationCap,
  creative: Palette,
  business: BriefcaseBusiness,
  "social-impact": HeartHandshake,
  engineering: Wrench,
  hospitality: UtensilsCrossed,
} as const;

const STEPS = [
  { titleKey: "career.step1.title" as const, hintKey: "career.step1.hint" as const },
  { titleKey: "career.step2.title" as const, hintKey: "career.step2.hint" as const },
  { titleKey: "career.step3.title" as const, hintKey: "career.step3.hint" as const },
  { titleKey: "career.step4.title" as const, hintKey: "career.step4.hint" as const },
];

interface FormState {
  education: string;
  previous_experience: string;
  skills: string[];
  career_interests: string[];
  preferred_work_type: string;
  career_break: boolean;
  break_reason: string;
}

const EMPTY_FORM: FormState = {
  education: "",
  previous_experience: "",
  skills: [],
  career_interests: [],
  preferred_work_type: "",
  career_break: false,
  break_reason: "",
};

function readRoadmapProgress(storageKey: string): Record<string, boolean> {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) ?? "{}") as Record<string, boolean>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export default function Career() {
  const { user } = useAuth();
  const { t } = useLang();
  const { toast } = useToast();

  const [profile, setProfile] = useState<CareerProfile | null>(null);
  const [result, setResult] = useState<CareerResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const loadProfile = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await api<CareerResponse>("/career/profile");
      if (data.profile) {
        setProfile(data.profile);
        setForm({
          education: data.profile.education ?? "",
          previous_experience: data.profile.previous_experience ?? "",
          skills: data.profile.skills ?? [],
          career_interests: data.profile.career_interests ?? [],
          preferred_work_type: data.profile.preferred_work_type ?? "",
          career_break: data.profile.career_break,
          break_reason: data.profile.break_reason ?? "",
        });
      }
      setResult(data.result);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : t("career.loadError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProfile();
  }, []);

  const toggleInterest = (key: string) => {
    setForm((current) => {
      if (current.career_interests.includes(key)) {
        return { ...current, career_interests: current.career_interests.filter((item) => item !== key) };
      }
      if (current.career_interests.length >= 3) {
        toast(t("career.maxInterests"), "info");
        return current;
      }
      return { ...current, career_interests: [...current.career_interests, key] };
    });
  };

  const toggleSkill = (key: string) => {
    setForm((current) => {
      if (current.skills.includes(key)) {
        return { ...current, skills: current.skills.filter((item) => item !== key) };
      }
      if (current.skills.length >= 4) {
        toast(t("career.maxSkills"), "info");
        return current;
      }
      return { ...current, skills: [...current.skills, key] };
    });
  };

  const nextStep = () => {
    if (step === 0 && form.career_interests.length === 0) {
      toast(t("career.minInterests"), "info");
      return;
    }
    if (step === 1 && form.skills.length === 0) {
      toast(t("career.minSkills"), "info");
      return;
    }
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
  };

  const submit = async () => {
    if (!form.preferred_work_type) {
      toast(t("career.needWorkType"), "info");
      return;
    }
    setSubmitting(true);
    try {
      const data = await api<CareerResponse>("/career/assessment", {
        method: "POST",
        body: {
          ...form,
          break_reason: form.career_break ? form.break_reason || "Not specified" : null,
        },
      });
      setProfile(data.profile);
      setResult(data.result);
      window.scrollTo({ top: 0, behavior: "smooth" });
      toast(t("career.toastReady"));
    } catch (error) {
      toast(error instanceof Error ? error.message : t("career.toastError"), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const retake = () => {
    setResult(null);
    setStep(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <PageHeader
        eyebrow={t("page.career.eyebrow")}
        title={
          <>
            {t("page.career.title")},{" "}
            <em className="font-light italic text-berry">{t("page.career.titleAccent")}</em>
          </>
        }
        subtitle={t("page.career.subtitle")}
        actions={
          result ? (
            <button onClick={retake} className="btn btn-ghost btn-md">
              <RotateCcw size={14} /> {t("career.retake")}
            </button>
          ) : (
            <span className="flex items-center gap-2 rounded-full border border-ink/[0.08] bg-paper/70 px-3.5 py-2 text-[11px] font-semibold text-ink-soft">
              <Sparkles size={13} className="text-gold" /> {t("career.timePill")}
            </span>
          )
        }
      />

      {loadError ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
          <p className="font-display text-xl">{t("career.loadErrorTitle")}</p>
          <p className="max-w-sm text-[12.5px] text-ink-soft">{loadError}</p>
          <button onClick={() => void loadProfile()} className="btn btn-primary btn-sm mt-1">
            <RefreshCw size={13} /> {t("common.tryAgain")}
          </button>
        </div>
      ) : loading ? (
        <div className="space-y-4">
          <div className="card h-[440px] animate-pulse bg-paper/50" />
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="card h-36 animate-pulse bg-paper/50" />
            ))}
          </div>
        </div>
      ) : result && profile ? (
        <Results
          result={result}
          profile={profile}
          userId={user?.id ?? 0}
          onRetake={retake}
        />
      ) : (
        <Assessment
          form={form}
          setForm={setForm}
          step={step}
          setStep={setStep}
          onNext={nextStep}
          onSubmit={submit}
          submitting={submitting}
          toggleInterest={toggleInterest}
          toggleSkill={toggleSkill}
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */

function Assessment({
  form,
  setForm,
  step,
  setStep,
  onNext,
  onSubmit,
  submitting,
  toggleInterest,
  toggleSkill,
}: {
  form: FormState;
  setForm: Dispatch<SetStateAction<FormState>>;
  step: number;
  setStep: Dispatch<SetStateAction<number>>;
  onNext: () => void;
  onSubmit: () => void;
  submitting: boolean;
  toggleInterest: (key: string) => void;
  toggleSkill: (key: string) => void;
}) {
  const { t, lang } = useLang();
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <section className="card animate-fade-up overflow-hidden">
      <div className="grid lg:grid-cols-[292px_minmax(0,1fr)]">
        {/* Left rail */}
        <div className="relative overflow-hidden bg-plum p-6 text-cream sm:p-7">
          <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-berry/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-sage/20 blur-3xl" />
          <div className="relative">
            <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-rose/75">
              {t("career.rail.eyebrow")}
            </p>
            <h2 className="mt-3 font-display text-[26px] font-light leading-[1.1] text-cream">
              {t("career.rail.title")}
            </h2>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-cream/50">
              {t("career.rail.desc")}
            </p>

            <div className="mt-7 space-y-4">
              {STEPS.map((item, index) => {
                const complete = index < step;
                const active = index === step;
                return (
                  <div key={t(item.titleKey)} className="flex gap-3">
                    <span
                      className={cn(
                        "grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[10px] font-bold transition",
                        complete
                          ? "border-rose bg-rose text-plum"
                          : active
                            ? "border-rose text-rose"
                            : "border-white/20 text-cream/35",
                      )}
                    >
                      {complete ? <Check size={12} /> : String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="transition">
                      <p
                        className={cn(
                          "text-[12px] font-semibold leading-tight",
                          active ? "text-cream" : complete ? "text-cream/80" : "text-cream/60",
                        )}
                      >
                        {t(item.titleKey)}
                      </p>
                      <p
                        className={cn(
                          "mt-0.5 text-[10px] leading-tight",
                          active ? "text-cream/75" : complete ? "text-cream/60" : "text-cream/55",
                        )}
                      >
                        {t(item.hintKey)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-cream/50">
                <HeartHandshake size={12} className="text-rose" /> {t("career.rail.noteEyebrow")}
              </p>
              <p className="mt-1.5 font-display text-[13px] italic leading-relaxed text-cream/70">
                {t("career.rail.noteQuote")}
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="flex flex-col p-5 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex-1">
              <ProgressBar value={progress} height={4} label={t("career.progressAria")} />
            </div>
            <span className="text-[10px] font-bold tabular-nums text-ink-soft">
              {step + 1}/{STEPS.length}
            </span>
          </div>

          <div className="flex-1">
            {step === 0 && (
              <div className="animate-fade-in">
                <StepHeading
                  eyebrow={t("career.s1.eyebrow")}
                  title={t("career.s1.title")}
                  description={t("career.s1.desc")}
                />
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {INTEREST_OPTIONS.map((option) => {
                    const Icon = INTEREST_ICONS[option.key as keyof typeof INTEREST_ICONS] ?? Compass;
                    const active = form.career_interests.includes(option.key);
                    return (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() => toggleInterest(option.key)}
                        aria-pressed={active}
                        className={cn(
                          "group flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-200",
                          active
                            ? "border-berry/35 bg-blush/50 shadow-soft"
                            : "border-ink/[0.08] bg-paper/60 hover:border-ink/20 hover:bg-paper",
                        )}
                      >
                        <span
                          className={cn(
                            "grid h-9 w-9 shrink-0 place-items-center rounded-xl transition",
                            active ? "bg-berry text-white" : "bg-cream text-ink-soft group-hover:text-berry",
                          )}
                        >
                          <Icon size={16} strokeWidth={1.8} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[12.5px] font-semibold text-ink">
                            {lang === "my" ? option.labelMy : option.label}
                          </span>
                          <span className="mt-0.5 block text-[10.5px] leading-snug text-ink-soft">
                            {lang === "my" ? option.descriptionMy : option.description}
                          </span>
                        </span>
                        {active && <CheckCircle2 size={15} className="ml-auto mt-0.5 shrink-0 text-berry" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="animate-fade-in">
                <StepHeading
                  eyebrow={t("career.s2.eyebrow")}
                  title={t("career.s2.title")}
                  description={t("career.s2.desc")}
                />
                <div className="mt-5 flex flex-wrap gap-2">
                  {SKILL_OPTIONS.map((option) => {
                    const active = form.skills.includes(option.key);
                    return (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() => toggleSkill(option.key)}
                        aria-pressed={active}
                        title={lang === "my" ? option.descriptionMy : option.description}
                        className={cn(
                          "flex items-center gap-2 rounded-full border px-3.5 py-2 text-[11.5px] font-semibold transition-all duration-200",
                          active
                            ? "border-berry bg-berry text-white shadow-berry"
                            : "border-ink/10 bg-paper/70 text-ink-soft hover:border-berry/30 hover:text-ink",
                        )}
                      >
                        {active ? <Check size={12} /> : <span className="h-1 w-1 rounded-full bg-ink/25" />}
                        {lang === "my" ? option.labelMy : option.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-sage-soft/50 px-3.5 py-2.5 text-[10.5px] leading-relaxed text-ink-soft">
                  <Info size={12} className="mt-0.5 shrink-0 text-sage" />
                  {t("career.s2.tip")}
                </p>
              </div>
            )}

            {step === 2 && (
              <div className="animate-fade-in">
                <StepHeading
                  eyebrow={t("career.s3.eyebrow")}
                  title={t("career.s3.title")}
                  description={t("career.s3.desc")}
                />
                <div className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="education" className="mb-1.5 block text-[12px] font-semibold text-ink">
                      {t("career.s3.eduLabel")}
                    </label>
                    <div className="relative">
                      <select
                        id="education"
                        value={form.education}
                        onChange={(event) => setForm((current) => ({ ...current, education: event.target.value }))}
                        className="input appearance-none pr-10"
                      >
                        <option value="">{t("career.s3.eduSelect")}</option>
                        {EDUCATION_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {lang === "my" ? option.labelMy : option.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={15}
                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-soft"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="experience"
                      className="mb-1.5 block text-[12px] font-semibold text-ink"
                    >
                      {t("career.s3.expLabel")}
                      <span className="ml-1.5 font-normal text-ink-soft">{t("common.optional")}</span>
                    </label>
                    <textarea
                      id="experience"
                      rows={3}
                      value={form.previous_experience}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, previous_experience: event.target.value }))
                      }
                      placeholder={t("career.s3.expPlaceholder")}
                      className="input resize-none text-[12.5px]"
                    />
                  </div>

                  <div className="rounded-2xl border border-ink/[0.08] bg-cream/50 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[12px] font-semibold text-ink">
                          {t("career.s3.breakTitle")}
                        </p>
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-soft">
                          {t("career.s3.breakDesc")}
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={form.career_break}
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            career_break: !current.career_break,
                            break_reason: !current.career_break ? current.break_reason : "",
                          }))
                        }
                        className={cn(
                          "relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition",
                          form.career_break ? "bg-berry" : "bg-ink/15",
                        )}
                      >
                        <span
                          className={cn(
                            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all",
                            form.career_break ? "left-[22px]" : "left-0.5",
                          )}
                        />
                      </button>
                    </div>
                    {form.career_break && (
                      <div className="mt-3 animate-fade-in">
                        <label
                          htmlFor="break-reason"
                          className="mb-1.5 block text-[10.5px] font-semibold text-ink-soft"
                        >
                          {t("career.s3.breakReason")} <span className="font-normal">{t("common.optional")}</span>
                        </label>
                        <div className="relative">
                          <select
                            id="break-reason"
                            value={form.break_reason}
                            onChange={(event) =>
                              setForm((current) => ({ ...current, break_reason: event.target.value }))
                            }
                            className="input appearance-none bg-paper pr-10 text-[12px]"
                          >
                            <option value="">{t("career.s3.preferNot")}</option>
                            {BREAK_REASONS.map((reason) => (
                              <option key={reason.value} value={reason.value}>
                                {lang === "my" ? reason.labelMy : reason.label}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={14}
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-soft"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="animate-fade-in">
                <StepHeading
                  eyebrow={t("career.s4.eyebrow")}
                  title={t("career.s4.title")}
                  description={t("career.s4.desc")}
                />
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {WORK_TYPE_OPTIONS.map((option) => {
                    const active = form.preferred_work_type === option.key;
                    return (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() =>
                          setForm((current) => ({ ...current, preferred_work_type: option.key }))
                        }
                        aria-pressed={active}
                        className={cn(
                          "rounded-2xl border px-4 py-3.5 text-left transition-all duration-200",
                          active
                            ? "border-berry/35 bg-blush/50 shadow-soft"
                            : "border-ink/[0.08] bg-paper/60 hover:border-ink/20 hover:bg-paper",
                        )}
                      >
                        <span className="flex items-center justify-between">
                          <span className="text-[12.5px] font-semibold text-ink">
                            {lang === "my" ? option.labelMy : option.label}
                          </span>
                          <span
                            className={cn(
                              "grid h-4 w-4 place-items-center rounded-full border",
                              active ? "border-berry bg-berry text-white" : "border-ink/20",
                            )}
                          >
                            {active && <Check size={9} />}
                          </span>
                        </span>
                        <span className="mt-1 block text-[10.5px] text-ink-soft">
                          {descFor(WORK_TYPE_OPTIONS, option.key, lang)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 rounded-2xl border border-ink/[0.07] bg-cream/50 p-4">
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
                    {t("career.s4.summaryTitle")}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {form.career_interests.map((key) => (
                      <Tag key={key} tone="berry">
                        {labelFor(INTEREST_OPTIONS, key, lang)}
                      </Tag>
                    ))}
                    {form.skills.map((key) => (
                      <Tag key={key} tone="sage">
                        {labelFor(SKILL_OPTIONS, key, lang)}
                      </Tag>
                    ))}
                    {form.preferred_work_type && (
                      <Tag tone="gold">{labelFor(WORK_TYPE_OPTIONS, form.preferred_work_type, lang)}</Tag>
                    )}
                  </div>
                  {form.career_break && (
                    <p className="mt-2.5 text-[10.5px] leading-relaxed text-ink-soft">
                      {t("career.s4.breakNote")}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-ink/[0.07] pt-4">
            <button
              type="button"
              onClick={() => setStep((current) => Math.max(current - 1, 0))}
              disabled={step === 0}
              className="btn btn-ghost btn-sm disabled:invisible"
            >
              <ArrowLeft size={13} />{t("common.back")}
            </button>
            {step < STEPS.length - 1 ? (
              <button type="button" onClick={onNext} className="btn btn-primary btn-md">
                {t("common.continue")} <ArrowRight size={14} />
              </button>
            ) : (
              <button onClick={onSubmit} disabled={submitting} className="btn btn-primary btn-md">
                {submitting ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    {t("career.building")}
                  </>
                ) : (
                  <>
                    {t("career.buildBtn")} <Sparkles size={14} />
                  </>
                )}
              </button>
            )}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[9.5px] text-ink-soft/60">
            <Info size={10} /> {t("career.disclaimer")}
          </p>
        </div>
      </div>
    </section>
  );
}

function StepHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h3 className="mt-1.5 font-display text-[24px] leading-tight text-ink sm:text-[27px]">{title}</h3>
      <p className="mt-1.5 max-w-lg text-[12px] leading-relaxed text-ink-soft">{description}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Results({
  result,
  profile,
  userId,
  onRetake,
}: {
  result: CareerResult;
  profile: CareerProfile;
  userId: number;
  onRetake: () => void;
}) {
  const { t, lang } = useLang();
  const { toast } = useToast();
  // Progress belongs to one assessment, not just one career label. A retake gets a fresh roadmap.
  const assessmentId = profile.updated_at || result.primary.key;
  const storageKey = `her_roadmap_${userId}_${assessmentId}`;
  const [done, setDone] = useState<Record<string, boolean>>(() => readRoadmapProgress(storageKey));
  const [suggestions, setSuggestions] = useState<CareerSuggestion[]>([]);
  const [suggestionsSource, setSuggestionsSource] = useState<"ai" | "local">("local");
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null);
  const suggestionRun = useRef(0);

  useEffect(() => {
    setDone(readRoadmapProgress(storageKey));
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(done));
    } catch {
      /* ignore */
    }
  }, [done, storageKey]);

  const loadSuggestions = useCallback(
    async (fresh = false) => {
      const run = ++suggestionRun.current;
      setSuggestionsLoading(true);
      setSuggestionsError(null);
      try {
        const data = await api<CareerSuggestionsResponse>(
          `/career/suggestions${fresh ? "?fresh=true" : ""}`,
        );
        if (run !== suggestionRun.current) return;
        setSuggestions(data.suggestions);
        setSuggestionsSource(data.source);
      } catch (error) {
        if (run !== suggestionRun.current) return;
        setSuggestionsError(error instanceof Error ? error.message : t("career.res.moreError"));
      } finally {
        if (run === suggestionRun.current) setSuggestionsLoading(false);
      }
    },
    [t],
  );

  useEffect(() => {
    void loadSuggestions();
  }, [loadSuggestions, userId, profile.updated_at, lang]);

  const taskKeys = useMemo(
    () =>
      result.roadmap.flatMap((phase) =>
        phase.tasks.map((_, taskIndex) => `${phase.phase}-${taskIndex}`),
      ),
    [result.roadmap],
  );
  const totalTasks = taskKeys.length;
  const completed = taskKeys.filter((key) => done[key]).length;
  const progress = totalTasks ? (completed / totalTasks) * 100 : 0;
  const primary = result.matches[0];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative animate-fade-up overflow-hidden rounded-[28px] bg-plum p-6 text-cream shadow-soft sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-berry/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/4 h-64 w-64 rounded-full bg-sage/20 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div>
            <p className="flex items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.24em] text-rose/80">
              <Compass size={13} /> {t("career.res.eyebrow")}
            </p>
            <h2 className="mt-3 max-w-2xl font-display text-[32px] font-light leading-[1.08] tracking-[-0.01em] text-cream sm:text-[40px]">
              {t("career.res.title")}
            </h2>
            <p className="mt-3 max-w-xl text-[12.5px] leading-relaxed text-cream/55">{result.note}</p>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {profile.career_interests.map((key) => (
                <span
                  key={key}
                  className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold text-cream/80"
                >
                  {labelFor(INTEREST_OPTIONS, key, lang)}
                </span>
              ))}
              {profile.preferred_work_type && (
                <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold text-cream/80">
                  {labelFor(WORK_TYPE_OPTIONS, profile.preferred_work_type, lang)}
                </span>
              )}
              {profile.career_break && (
                <span className="rounded-full border border-rose/30 bg-rose/15 px-2.5 py-1 text-[10px] font-semibold text-rose">
                  {t("career.res.returnerTag")}
                </span>
              )}
            </div>

            <button
              onClick={onRetake}
              className="mt-5 inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-cream/50 transition hover:text-cream"
            >
              <RotateCcw size={11} /> {t("career.res.updateBtn")}
            </button>
          </div>

          <div className="flex items-center gap-5 lg:flex-col lg:items-center lg:gap-2">
            <ScoreRing
              value={primary.fit}
              size={148}
              stroke={9}
              color="#e7a9ba"
              track="rgba(255,255,255,0.12)"
              label={
                <span className="text-cream">
                  {primary.fit}
                  <span className="ml-0.5 text-sm text-cream/50">%</span>
                </span>
              }
            />
            <div className="lg:text-center">
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-cream/40">{t("career.res.bestFit")}</p>
              <p className="mt-1 max-w-[170px] font-display text-[15px] leading-snug text-cream/90">
                {primary.title}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Matches */}
      <section>
        <div className="mb-3.5 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">{t("career.res.pathsEyebrow")}</p>
            <h2 className="mt-1 font-display text-[23px] text-ink">{t("career.res.pathsTitle")}</h2>
          </div>
          <Tag tone="outline">{t("career.res.notTest")}</Tag>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {result.matches.map((match, index) => (
            <article
              key={match.key}
              className={cn(
                "relative flex animate-fade-up flex-col overflow-hidden rounded-[24px] border p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift",
                index === 0
                  ? "border-berry/20 bg-gradient-to-br from-blush/60 via-paper to-paper shadow-soft"
                  : "border-ink/[0.07] bg-paper/85 shadow-soft",
              )}
              style={{ animationDelay: `${index * 70}ms` }}
            >
              {index === 0 && (
                <span className="absolute right-4 top-4 chip bg-berry text-white">
                  <Sparkles size={10} />{t("career.res.bestFit")}</span>
              )}
              <div className="flex items-center gap-3">
                <ScoreRing
                  value={match.fit}
                  size={54}
                  stroke={5}
                  color={index === 0 ? "#9a3d61" : "#5e7f69"}
                  label={<span className="text-[15px]">{match.fit}%</span>}
                />
                <div className="min-w-0 pr-10">
                  <h3 className="font-display text-[19px] leading-tight text-ink">{match.title}</h3>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-ink-soft">{match.tagline}</p>
                </div>
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-ink-soft">{match.why}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {match.skills.slice(0, 3).map((skill) => (
                  <span key={skill} className="chip bg-cream text-ink-soft">
                    {skill}
                  </span>
                ))}
                {match.skills.length > 3 && (
                  <span className="chip bg-cream text-ink-soft">+{match.skills.length - 3}</span>
                )}
              </div>
              <div className="mt-auto pt-4">
                <p className="flex items-start gap-1.5 border-t border-ink/[0.06] pt-3 text-[10.5px] leading-relaxed text-ink-soft">
                  <Target size={12} className="mt-0.5 shrink-0 text-gold" />
                  {match.growth}
                </p>
                {match.note && (
                  <p className="mt-2 flex items-start gap-1.5 text-[9.5px] leading-relaxed text-ink-soft/70">
                    <Info size={10} className="mt-0.5 shrink-0" />
                    {match.note}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Roadmap + rail */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="card overflow-hidden">
          <div className="border-b border-ink/[0.06] p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">{t("career.res.roadmapEyebrow")}</p>
                <h2 className="mt-1.5 font-display text-[24px] leading-tight text-ink">
                  {t("career.res.roadmapTitle")}
                </h2>
                <p className="mt-1 text-[11.5px] text-ink-soft">
                  {t("career.res.roadmapDesc")}
                </p>
              </div>
              <div className="min-w-[130px]">
                <div className="flex items-baseline justify-between">
                  <span className="text-[10px] font-semibold text-ink-soft">{t("career.res.progress")}</span>
                  <span className="font-display text-[18px] text-berry">{Math.round(progress)}%</span>
                </div>
                <ProgressBar value={progress} height={5} className="mt-1.5" label={t("career.res.progressAria")} />
                <p className="mt-1 text-right text-[9.5px] text-ink-soft/60">
                  {t("career.res.stepsOf", { done: completed, total: totalTasks })}
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <ol className="relative space-y-6 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-px before:bg-ink/[0.09]">
              {result.roadmap.map((phase) => (
                <li key={phase.phase} className="relative pl-11">
                  <span className="absolute left-0 top-0 grid h-[31px] w-[31px] place-items-center rounded-full border border-berry/20 bg-blush text-[10px] font-bold text-berry">
                    {phase.phase}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-[18px] leading-tight text-ink">{phase.title}</h3>
                    <span className="chip bg-cream text-ink-soft">{phase.timeframe}</span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-ink-soft">{phase.description}</p>
                  <div className="mt-2.5 space-y-1.5">
                    {phase.tasks.map((task, taskIndex) => {
                      const key = `${phase.phase}-${taskIndex}`;
                      const checked = Boolean(done[key]);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setDone((current) => ({ ...current, [key]: !current[key] }))}
                          className="group flex w-full items-start gap-2.5 rounded-lg px-1 py-0.5 text-left"
                        >
                          <span
                            className={cn(
                              "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border transition",
                              checked
                                ? "border-sage bg-sage text-white"
                                : "border-ink/20 bg-paper text-transparent group-hover:border-berry/40",
                            )}
                          >
                            <Check size={9} strokeWidth={3} />
                          </span>
                          <span
                            className={cn(
                              "text-[11.5px] leading-relaxed transition",
                              checked ? "text-ink-soft/45 line-through" : "text-ink-soft",
                            )}
                          >
                            {task}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ol>

            {completed > 0 && (
              <button
                onClick={() => setDone({})}
                className="mt-5 inline-flex items-center gap-1 text-[10px] font-semibold text-ink-soft/60 transition hover:text-berry"
              >
                <RotateCcw size={10} /> {t("career.res.reset")}
              </button>
            )}
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow flex items-center gap-1.5">
                <Sparkles size={12} className="text-gold" /> {t("career.res.moreEyebrow")}
              </p>
              <h2 className="mt-1.5 font-display text-[22px] leading-tight text-ink">
                {t("career.res.moreTitle")}
              </h2>
              <p className="mt-1 text-[11.5px] leading-relaxed text-ink-soft">
                {t("career.res.moreDesc")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {suggestions.length > 0 && !suggestionsLoading && (
                <Tag tone={suggestionsSource === "ai" ? "gold" : "outline"}>
                  {suggestionsSource === "ai" ? t("career.res.aiTag") : t("career.res.localTag")}
                </Tag>
              )}
              <button
                onClick={() => void loadSuggestions(true)}
                disabled={suggestionsLoading}
                className="btn btn-ghost btn-sm disabled:opacity-60"
              >
                <RefreshCw size={12} className={suggestionsLoading ? "animate-spin" : ""} />
                {suggestionsLoading ? t("career.res.moreLoading") : t("career.res.moreButton")}
              </button>
            </div>
          </div>

          {suggestionsError ? (
            <p className="mt-4 rounded-xl border border-ink/[0.06] bg-cream/40 px-3.5 py-3 text-[11px] leading-relaxed text-ink-soft">
              {suggestionsError}
            </p>
          ) : suggestionsLoading && suggestions.length === 0 ? (
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="h-20 animate-pulse rounded-xl bg-cream/60" />
              ))}
            </div>
          ) : (
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {suggestions.map((idea, index) => (
                <div
                  key={`${idea.title}-${index}`}
                  className="rounded-xl border border-ink/[0.06] bg-cream/40 px-3.5 py-3"
                >
                  <p className="text-[11.5px] font-semibold leading-snug text-ink">{idea.title}</p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-ink-soft">{idea.detail}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-4 xl:self-start">
          {/* Skill gaps */}
          <section className="card p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-gold-soft text-gold">
                <Target size={15} />
              </span>
              <div>
                <p className="eyebrow">{t("career.res.gapsEyebrow")}</p>
                <h3 className="font-display text-[18px] leading-tight text-ink">{t("career.res.gapsTitle")}</h3>
              </div>
            </div>
            <div className="mt-3.5 space-y-2.5">
              {result.gaps.map((gap) => (
                <div key={gap.skill} className="rounded-xl border border-ink/[0.06] bg-cream/40 px-3.5 py-2.5">
                  <p className="text-[11.5px] font-semibold text-ink">{gap.skill}</p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-ink-soft">{gap.why}</p>
                  <a
                    href={gap.resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-berry hover:text-berry-dark"
                  >
                    {gap.resource.title} <ArrowUpRight size={10} />
                  </a>
                </div>
              ))}
            </div>
          </section>

          {/* Resources */}
          <section className="card p-5">
            <p className="eyebrow">{t("career.res.learnEyebrow")}</p>
            <h3 className="mt-1 font-display text-[18px] leading-tight text-ink">
              {t("career.res.learnTitle")}
            </h3>
            <div className="mt-3 space-y-1.5">
              {result.primary.resources.map((resource) => (
                <a
                  key={resource.url}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2.5 rounded-xl px-2 py-2 transition hover:bg-cream/70"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blush text-berry">
                    <ExternalLink size={12} />
                  </span>
                  <span className="flex-1 text-[10.5px] font-medium leading-snug text-ink-soft group-hover:text-ink">
                    {resource.title}
                  </span>
                  <ArrowUpRight size={11} className="shrink-0 text-ink-soft/40 group-hover:text-berry" />
                </a>
              ))}
            </div>
            <p className="mt-3 border-t border-ink/[0.06] pt-2.5 text-[9px] leading-relaxed text-ink-soft/60">
              {t("career.res.learnDisclaimer")}
            </p>
          </section>

          {profile.career_break ? (
            <section className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-sage to-[#486353] p-5 text-white shadow-soft">
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
              <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">
                <HeartHandshake size={13} /> {t("career.res.returnerEyebrow")}
              </p>
              <h3 className="mt-2 font-display text-[20px] leading-tight">{t("career.res.returnerTitle")}</h3>
              <p className="mt-2 text-[11px] leading-relaxed text-white/70">
                {t("career.res.returnerP1")}
              </p>
              <p className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-[10px] leading-relaxed text-white/75">
                {t("career.res.returnerP2")}
              </p>
            </section>
          ) : null}

          <button
            onClick={() => toast(t("career.res.oppToast"), "info")}
            className="flex w-full items-center gap-2.5 rounded-2xl border border-dashed border-ink/15 px-4 py-3 text-left transition hover:border-berry/30 hover:bg-paper/60"
          >
            <BriefcaseBusiness size={15} className="shrink-0 text-ink-soft/50" />
            <span className="flex-1 text-[10.5px] leading-snug text-ink-soft">
              {t("career.res.oppText")}
            </span>
            <ArrowRight size={12} className="shrink-0 text-ink-soft/40" />
          </button>
        </aside>
      </div>
    </div>
  );
}
