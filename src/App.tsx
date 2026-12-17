import { useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { Shell } from "./components/Shell";
import { FlowerMark, Logo } from "./components/Logo";
import { useAuth } from "./context/AuthContext";
import { useLang } from "./context/LanguageContext";
import Career from "./pages/Career";
import Community from "./pages/Community";
import Dashboard from "./pages/Dashboard";
import Emotions from "./pages/Emotions";
import Health from "./pages/Health";
import Login from "./pages/Login";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}

function Splash() {
  const { t } = useLang();
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden bg-plum text-cream">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-berry/40 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-sage/25 blur-[100px]" />
      <div className="relative flex flex-col items-center">
        <FlowerMark className="h-20 w-20 animate-breathe text-rose" strokeWidth={0.9} />
        <div className="mt-5">
          <Logo tone="dark" />
        </div>
        <p className="mt-5 text-[10px] uppercase tracking-[0.24em] text-cream/40">
          {t("app.splash")}
        </p>
      </div>
    </div>
  );
}

function Protected() {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  if (!user) return <Navigate to="/" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<Protected />}>
          <Route element={<Shell />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/emotions" element={<Emotions />} />
            <Route path="/career" element={<Career />} />
            <Route path="/health" element={<Health />} />
            <Route path="/community" element={<Community />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
