import { useEffect, useRef, useState, type FormEvent } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  Compass,
  Flower2,
  Globe2,
  HeartPulse,
  LogOut,
  Newspaper,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { useToast } from "../context/ToastContext";
import { cn, initials, todayLabel } from "../lib/format";
import { Logo } from "./Logo";

const NAV = [
  {
    to: "/dashboard",
    icon: Newspaper,
    key: "nav.dashboard" as const,
    shortKey: "nav.short.world" as const,
    match: "/dashboard",
  },
  {
    to: "/emotions",
    icon: Flower2,
    key: "nav.emotions" as const,
    shortKey: "nav.short.space" as const,
    match: "/emotions",
  },
  {
    to: "/career",
    icon: Compass,
    key: "nav.career" as const,
    shortKey: "nav.short.career" as const,
    match: "/career",
  },
  {
    to: "/health",
    icon: HeartPulse,
    key: "nav.health" as const,
    shortKey: "nav.short.health" as const,
    match: "/health",
  },
  {
    to: "/community",
    icon: Users,
    key: "nav.community" as const,
    shortKey: "nav.short.community" as const,
    match: "/community",
  },
];

function useClickOutside(onOutside: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onOutside();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onOutside]);
  return ref;
}

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useLang();
  return (
    <nav className="space-y-1" aria-label="Main navigation">
      {NAV.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200",
                isActive
                  ? "bg-white/[0.09] text-cream"
                  : "text-cream/55 hover:bg-white/[0.05] hover:text-cream/90",
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    "absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-rose transition-opacity",
                    isActive ? "opacity-100" : "opacity-0",
                  )}
                />
                <Icon
                  size={17}
                  strokeWidth={1.8}
                  className={cn(
                    "transition-colors",
                    isActive ? "text-rose" : "text-cream/45 group-hover:text-cream/75",
                  )}
                />
                <span>{t(item.key)}</span>
                {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-rose/80" />}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

function Sidebar() {
  const { user, logout } = useAuth();
  const { t } = useLang();
  const { toast } = useToast();

  const trialDays = user?.membership?.expires_at
    ? Math.max(0, Math.ceil((new Date(user.membership.expires_at).getTime() - Date.now()) / 86400000))
    : null;
  const isPlus = user?.plan === "plus";

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col overflow-hidden bg-plum px-5 pb-5 pt-6 lg:flex">
      <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-berry/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-sage/15 blur-3xl" />
      <div className="relative">
        <Logo tone="dark" />
      </div>

      <div className="relative mt-9">
        <p className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[0.24em] text-cream/30">
          {t("nav.space")}
        </p>
        <NavItems />
      </div>

      <div className="relative mt-auto pt-6">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.02] p-4">
          <div className="pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full bg-rose/25 blur-2xl" />
          <div className="relative">
            <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-gold">
              <Sparkles size={11} />
              HER Plus
            </div>
            <p className="mt-2 font-display text-[17px] leading-tight text-cream">
              {isPlus ? "More space to grow" : "A little more room for you"}
            </p>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-cream/45">
              {isPlus && trialDays !== null
                ? `${trialDays} days left in your trial. Keep every reflection, roadmap and workshop together.`
                : "Extended companion time, deeper roadmaps and guided learning — always optional."}
            </p>
            <button
              onClick={() =>
                toast("HER Plus is a simulated membership in this prototype — no payment is taken.", "info")
              }
              className="mt-3 w-full rounded-full bg-cream/95 py-2 text-[10.5px] font-bold text-plum transition hover:bg-white"
            >
              Explore HER Plus
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2.5 rounded-xl px-1 py-1">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-rose to-berry text-[11px] font-bold text-white">
            {user ? initials(user.display_name) : "H"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-semibold text-cream/90">{user?.display_name}</p>
            <p className="truncate text-[10px] text-cream/35">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            aria-label={t("nav.signout")}
            title={t("nav.signout")}
            className="rounded-full p-2 text-cream/40 transition hover:bg-white/10 hover:text-cream"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function Topbar() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLang();
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const menuRef = useClickOutside(() => setMenuOpen(false));
  const alertsRef = useClickOutside(() => setAlertsOpen(false));

  const current = NAV.find((item) => location.pathname.startsWith(item.match));
  const trialDays = user?.membership?.expires_at
    ? Math.max(0, Math.ceil((new Date(user.membership.expires_at).getTime() - Date.now()) / 86400000))
    : null;

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? `/dashboard?q=${encodeURIComponent(term)}` : "/dashboard");
    setQuery("");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-ink/[0.06] bg-cream/80 backdrop-blur-xl">
      <div className="flex h-[68px] items-center gap-3 px-4 sm:px-6 lg:px-10">
        <div className="lg:hidden">
          <Logo compact />
        </div>
        <div className="hidden lg:block">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.22em] text-ink-soft/70">
            {current ? t(current.key) : "HER"}
          </p>
          <p className="mt-0.5 text-[12.5px] text-ink-soft">{todayLabel()}</p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <form onSubmit={onSearch} className="relative hidden md:block">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft/60"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search news, articles, careers…"
              aria-label="Search HER"
              className="h-9 w-[250px] rounded-full border border-ink/10 bg-paper/70 pl-9 pr-4 text-[12px] text-ink placeholder:text-ink-soft/50 transition focus:w-[290px] focus:border-berry/40 focus:bg-paper focus:outline-none focus:ring-4 focus:ring-berry/10"
            />
          </form>

          <button
            onClick={() => setLang(lang === "en" ? "my" : "en")}
            title={t("common.language")}
            className="flex h-9 items-center gap-1.5 rounded-full border border-ink/10 bg-paper/70 px-2.5 text-[11px] font-bold text-ink-soft transition hover:border-ink/20 hover:text-ink"
          >
            <Globe2 size={14} />
            {lang === "en" ? "EN" : "မြန်မာ"}
          </button>

          <div className="relative" ref={alertsRef}>
            <button
              onClick={() => setAlertsOpen((value) => !value)}
              aria-label="Notifications"
              className="relative grid h-9 w-9 place-items-center rounded-full border border-ink/10 bg-paper/70 text-ink-soft transition hover:border-ink/20 hover:text-ink"
            >
              <Bell size={15} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-berry ring-2 ring-cream" />
            </button>
            {alertsOpen && (
              <div className="absolute right-0 top-11 w-[300px] animate-scale-in overflow-hidden rounded-2xl border border-ink/10 bg-paper shadow-lift">
                <div className="border-b border-ink/[0.06] px-4 py-3">
                  <p className="eyebrow">Your HER</p>
                  <p className="mt-0.5 text-[13px] font-semibold">A few gentle reminders</p>
                </div>
                <div className="divide-y divide-ink/[0.05]">
                  <div className="flex gap-3 px-4 py-3">
                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blush text-berry">
                      <Sparkles size={13} />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold">
                        {trialDays !== null && trialDays > 0
                          ? `${trialDays} days left in your HER Plus trial`
                          : "Your HER Plus trial has ended"}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">
                        Memberships are simulated in this prototype.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3 px-4 py-3">
                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sage-soft text-sage">
                      <HeartPulse size={13} />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold">A new wellness check-in is waiting</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">
                        Two quiet minutes to notice how you are, not how you should be.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((value) => !value)}
              className="flex items-center gap-1.5 rounded-full border border-ink/10 bg-paper/70 py-1 pl-1 pr-2 transition hover:border-ink/20"
              aria-label={`Account menu: ${user ? initials(user.display_name) : "H"}`}
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-rose to-berry text-[10px] font-bold text-white">
                {user ? initials(user.display_name) : "H"}
              </span>
              <ChevronDown size={13} className="text-ink-soft" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-11 w-[248px] animate-scale-in overflow-hidden rounded-2xl border border-ink/10 bg-paper shadow-lift">
                <div className="border-b border-ink/[0.06] px-4 py-3.5">
                  <p className="text-[13px] font-semibold text-ink">{user?.display_name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-ink-soft">{user?.email}</p>
                  <span className="chip mt-2 bg-blush text-berry-dark">
                    {user?.plan === "plus" ? "HER Plus · trial" : "Free member"}
                  </span>
                </div>
                <div className="px-2 py-2">
                  <p className="px-2 pb-1.5 pt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-ink-soft/70">
                    {t("common.language")}
                  </p>
                  <div className="flex gap-1.5 px-2 pb-2">
                    {(["en", "my"] as const).map((option) => (
                      <button
                        key={option}
                        onClick={() => setLang(option)}
                        className={cn(
                          "flex-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition",
                          lang === option
                            ? "border-berry/30 bg-blush text-berry-dark"
                            : "border-ink/10 text-ink-soft hover:bg-ink/[0.03]",
                        )}
                      >
                        {option === "en" ? "English" : "မြန်မာ"}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-[12px] font-medium text-ink-soft transition hover:bg-ink/[0.04] hover:text-ink"
                  >
                    <LogOut size={14} />
                    {t("nav.signout")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function MobileNav() {
  const { t } = useLang();
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/[0.07] bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      aria-label="Mobile navigation"
    >
      <div className="grid grid-cols-5">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[9px] font-semibold transition",
                  isActive ? "text-berry" : "text-ink-soft",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      "grid h-8 w-8 place-items-center rounded-full transition",
                      isActive ? "bg-blush" : "bg-transparent",
                    )}
                  >
                    <Icon size={17} strokeWidth={1.9} />
                  </span>
                  <span className="max-w-full truncate px-0.5">{t(item.shortKey)}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

export function Shell() {
  return (
    <div className="min-h-dvh bg-cream">
      <div className="pointer-events-none fixed right-0 top-0 -z-0 h-[420px] w-[420px] rounded-full bg-blush/40 blur-[120px]" />
      <div className="pointer-events-none fixed bottom-0 right-1/4 -z-0 h-[320px] w-[320px] rounded-full bg-sage-soft/50 blur-[120px]" />
      <Sidebar />
      <div className="relative lg:pl-[272px]">
        <Topbar />
        <main className="mx-auto w-full max-w-[1280px] px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-10 lg:pb-16">
          <Outlet />
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
