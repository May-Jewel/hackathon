import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Globe2,
  HeartHandshake,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Sprout,
  UserRound,
  UsersRound,
} from "lucide-react";
import { FlowerMark, Logo } from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { cn } from "../lib/format";

type Mode = "login" | "register";

const PILLARS = [
  { icon: HeartHandshake, labelKey: "login.pillar1.label" as const, textKey: "login.pillar1.text" as const },
  { icon: Sprout, labelKey: "login.pillar2.label" as const, textKey: "login.pillar2.text" as const },
  { icon: UsersRound, labelKey: "login.pillar3.label" as const, textKey: "login.pillar3.text" as const },
];

export default function Login() {
  const { user, login, register } = useAuth();
  const { lang, setLang, t } = useLang();
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (mode === "register") {
      if (name.trim().length < 2) {
        setError(t("login.err.name"));
        return;
      }
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
        setError(t("login.err.email"));
        return;
      }
      if (password.length < 6) {
        setError(t("login.err.passwordLength"));
        return;
      }
    } else if (!email.trim() || !password) {
      setError(t("login.err.missingCreds"));
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") await login(email.trim(), password);
      else await register(name.trim(), email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("login.err.generic"));
    } finally {
      setSubmitting(false);
    }
  };

  const enterDemo = async () => {
    setError(null);
    setSubmitting(true);
    setEmail("demo@her.app");
    setPassword("herdemo");
    try {
      await login("demo@her.app", "herdemo");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("login.err.demo"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-cream lg:grid lg:grid-cols-[1.04fr_1fr]">
      {/* Brand panel */}
      <section className="relative hidden overflow-hidden bg-plum lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
        <div className="pointer-events-none absolute -right-28 -top-28 h-[420px] w-[420px] rounded-full bg-berry/40 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-[380px] w-[380px] rounded-full bg-sage/25 blur-[110px]" />
        <div className="pointer-events-none absolute right-[8%] top-1/2 -translate-y-1/2 opacity-[0.07]">
          <FlowerMark className="h-[460px] w-[460px] animate-breathe" strokeWidth={0.6} />
        </div>
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full text-rose/20"
          viewBox="0 0 600 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <circle cx="520" cy="180" r="120" stroke="currentColor" strokeWidth="0.7" />
          <circle cx="520" cy="180" r="170" stroke="currentColor" strokeWidth="0.5" />
          <circle cx="520" cy="180" r="220" stroke="currentColor" strokeWidth="0.35" />
          <path d="M-20 720C120 630 240 790 400 660S620 520 700 600" stroke="currentColor" strokeWidth="0.8" />
          <path d="M-20 780C140 690 260 840 420 720S640 580 720 650" stroke="currentColor" strokeWidth="0.5" />
        </svg>

        <div className="relative">
          <Logo tone="dark" />
        </div>

        <div className="relative max-w-[520px] py-10">
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.26em] text-rose/85">
            <span className="h-px w-6 bg-rose/50" />
            {t("login.brand.eyebrow")}
          </p>
          <h1 className="mt-5 font-display text-[56px] font-light leading-[0.98] tracking-[-0.02em] text-cream xl:text-[72px]">
            {t("login.brand.titleLine1") && (
              <>
                {t("login.brand.titleLine1")}
                <br />
              </>
            )}
            <em className="font-light italic text-rose">{t("login.brand.titleEm")}</em>{" "}
            {t("login.brand.titleEnd")}
          </h1>
          <p className="mt-7 max-w-md text-[14.5px] leading-[1.8] text-cream/55">
            {t("login.brand.desc")}
          </p>

          <div className="mt-9 grid gap-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.labelKey}
                  className="flex items-center gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.04] px-4 py-3 backdrop-blur-sm"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-rose/15 text-rose">
                    <Icon size={16} strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-semibold text-cream/90">{t(pillar.labelKey)}</p>
                    <p className="text-[11px] text-cream/40">{t(pillar.textKey)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative flex items-end justify-between gap-6">
          <p className="max-w-[300px] font-display text-[17px] italic leading-relaxed text-cream/60">
            {t("login.brand.quote")}
          </p>
          <p className="text-right text-[9.5px] uppercase leading-relaxed tracking-[0.2em] text-cream/30">
            {t("login.brand.footerTop")}
            <br />
            {t("login.brand.footerBottom")}
          </p>
        </div>
      </section>

      {/* Form panel */}
      <main className="relative flex min-h-dvh flex-col px-5 py-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-blush/60 blur-[100px]" />

        <div className="relative flex items-center justify-between">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-[10px] font-bold uppercase tracking-[0.2em] text-ink-soft/60 sm:inline">
              {t("common.language")}
            </span>
            <div className="flex rounded-full border border-ink/10 bg-paper/70 p-0.5">
              {(["en", "my"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setLang(option)}
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold transition",
                    lang === option ? "bg-plum text-cream" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {option === "my" && <Globe2 size={11} />}
                  {option === "en" ? "EN" : "မြန်မာ"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          <div className="animate-fade-up">
            <div className="mb-6 inline-flex rounded-full border border-ink/[0.07] bg-paper/80 p-1 shadow-soft">
              {(["login", "register"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => switchMode(option)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-[12px] font-semibold transition-all duration-200",
                    mode === option
                      ? "bg-plum text-cream shadow-sm"
                      : "text-ink-soft hover:text-ink",
                  )}
                >
                  {option === "login" ? t("login.tab.login") : t("login.tab.register")}
                </button>
              ))}
            </div>

            <p className="eyebrow">
              {mode === "login" ? t("login.eyebrow.login") : t("login.eyebrow.register")}
            </p>
            <h2 className="mt-2 font-display text-[36px] leading-[1.05] tracking-[-0.015em] text-ink sm:text-[42px]">
              {mode === "login" ? (
                <>
                  {t("login.heading.login")} <em className="italic text-berry">{t("login.heading.loginEm")}</em>
                </>
              ) : (
                <>
                  {t("login.heading.register")} <em className="italic text-berry">{t("login.heading.registerEm")}</em>
                </>
              )}
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
              {mode === "login" ? t("login.sub.login") : t("login.sub.register")}
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
              {mode === "register" && (
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-[12px] font-semibold text-ink">
                    {t("login.nameLabel")}
                  </label>
                  <div className="relative">
                    <UserRound
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60"
                    />
                    <input
                      id="name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder={t("login.namePlaceholder")}
                      className="input pl-10"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="email" className="mb-1.5 block text-[12px] font-semibold text-ink">
                  {t("login.emailLabel")}
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60"
                  />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={t("login.emailPlaceholder")}
                    className="input pl-10"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="password" className="text-[12px] font-semibold text-ink">
                    {t("login.passwordLabel")}
                  </label>
                  {mode === "register" && (
                    <span className="text-[10.5px] text-ink-soft">{t("login.passwordHint")}</span>
                  )}
                </div>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="••••••••"
                    className="input px-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? t("login.hidePassword") : t("login.showPassword")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-ink-soft/60 transition hover:bg-ink/5 hover:text-ink"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="animate-fade-in rounded-2xl border border-berry/20 bg-blush/60 px-4 py-3 text-[12px] leading-relaxed text-berry-dark"
                >
                  {error}
                </div>
              )}

              <button type="submit" disabled={submitting} className="btn btn-primary btn-lg w-full">
                {submitting ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <>
                    {mode === "login" ? t("login.submit.login") : t("login.submit.register")}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-ink/[0.08]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-soft/55">
                {t("login.or")}
              </span>
              <span className="h-px flex-1 bg-ink/[0.08]" />
            </div>

            <button
              type="button"
              onClick={enterDemo}
              disabled={submitting}
              className="group flex w-full items-center gap-3 rounded-2xl border border-ink/[0.09] bg-paper/80 px-4 py-3 text-left shadow-soft transition hover:border-berry/25 hover:bg-paper"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blush text-berry">
                <Sparkles size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12.5px] font-semibold text-ink">
                  {t("login.demo.title")}
                </span>
                <span className="block truncate text-[10.5px] text-ink-soft">
                  {t("login.demo.desc")}
                </span>
              </span>
              <ArrowRight
                size={15}
                className="shrink-0 text-ink-soft/50 transition group-hover:translate-x-0.5 group-hover:text-berry"
              />
            </button>

            <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-sand/40 px-4 py-3">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-sage" />
              <p className="text-[11px] leading-relaxed text-ink-soft">
                {t("login.notice")}
              </p>
            </div>
          </div>
        </div>

        <p className="relative pb-2 text-center text-[10px] uppercase tracking-[0.22em] text-ink-soft/50">
          {t("login.footer")}
        </p>
      </main>
    </div>
  );
}
