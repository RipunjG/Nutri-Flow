import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Home, TrendingUp, Plus, FlaskConical, User, Sun, Moon } from "lucide-react";
import { useLenis } from "lenis/react";
import { getMe } from "./api/auth";
import { useAuthStore } from "./store/authStore";
import { useTheme } from "./context/ThemeContext";
import Cursor from "./components/ui/Cursor";
import Preloader from "./components/ui/Preloader";
import SmoothScroll from "./components/ui/SmoothScroll";
import Orbs from "./components/ui/Orbs";
import MealProcessingToast from "./components/ui/MealProcessingToast";

const LoginPage       = lazy(() => import("./pages/LoginPage"));
const RegisterPage    = lazy(() => import("./pages/RegisterPage"));
const DashboardPage   = lazy(() => import("./pages/DashboardPage"));
const DailyDetailPage = lazy(() => import("./pages/DailyDetailPage"));
const LogMealPage     = lazy(() => import("./pages/LogMealPage"));
const OverridesPage   = lazy(() => import("./pages/OverridesPage"));
const ProfilePage     = lazy(() => import("./pages/ProfilePage"));

function ScrollToTop() {
  const { pathname } = useLocation();
  const lenis = useLenis();
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true });
  }, [pathname, lenis]);
  return null;
}

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { token, user, setAuth, logout } = useAuthStore();
  const nav = useNavigate();

  useEffect(() => {
    if (!token) { nav("/login"); return; }
    if (!user) {
      getMe().then((u) => setAuth(token, u)).catch(() => { logout(); nav("/login"); });
    }
  }, [token]);

  if (!token) return null;
  return <>{children}</>;
}

function NavBar() {
  const loc   = useLocation();
  const nav   = useNavigate();
  const today = new Date().toISOString().split("T")[0];

  if (["/login", "/register"].includes(loc.pathname)) return null;

  const links = [
    { path: "/",              Icon: Home,        label: "Home",    match: (p: string) => p === "/" },
    { path: `/daily/${today}`,Icon: TrendingUp,  label: "Today",   match: (p: string) => p.startsWith("/daily/") },
    { path: "/log",           Icon: Plus,        label: "Log",     match: (p: string) => p === "/log", center: true },
    { path: "/overrides",     Icon: FlaskConical,label: "Labs",    match: (p: string) => p === "/overrides" },
    { path: "/profile",       Icon: User,        label: "Profile", match: (p: string) => p === "/profile" },
  ];

  return (
    <nav className="bottom-nav">
      {links.map(({ path, Icon, label, match, center }) => {
        const active = match(loc.pathname);
        if (center) {
          return (
            <button
              key={path}
              onClick={() => nav(path)}
              aria-label="Log meal"
              className={`nav-cta${active ? " active" : ""}`}
            >
              <Icon size={20} color="white" strokeWidth={2.5} />
            </button>
          );
        }
        return (
          <button
            key={path}
            onClick={() => nav(path)}
            aria-label={label}
            className={`nav-btn${active ? " active" : ""}`}
          >
            <div className="nav-btn__dot" />
            <Icon size={18} strokeWidth={active ? 2.5 : 1.8} />
            <span className="nav-btn__label">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function ThemeToggle() {
  const loc = useLocation();
  const { theme, toggle } = useTheme();
  if (["/login", "/register"].includes(loc.pathname)) return null;
  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="theme-toggle"
    >
      {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

const pageVariants = {
  initial: { opacity: 0, y: 12, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0,  filter: "blur(0px)" },
  exit:    { opacity: 0, y: -8, filter: "blur(2px)" },
};
const pageTransition = {
  duration: 0.3,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

function AnimatedRoutes() {
  const loc = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={loc.pathname}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={pageTransition}
        style={{ minHeight: "100dvh" }}
      >
        <Suspense fallback={null}>
          <Routes location={loc}>
            <Route path="/login"       element={<LoginPage />} />
            <Route path="/register"    element={<RegisterPage />} />
            <Route path="/"            element={<AuthGuard><DashboardPage /></AuthGuard>} />
            <Route path="/daily/:date" element={<AuthGuard><DailyDetailPage /></AuthGuard>} />
            <Route path="/log"         element={<AuthGuard><LogMealPage /></AuthGuard>} />
            <Route path="/overrides"   element={<AuthGuard><OverridesPage /></AuthGuard>} />
            <Route path="/profile"     element={<AuthGuard><ProfilePage /></AuthGuard>} />
            <Route path="*"            element={<Navigate to="/" />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

function AppShell() {
  const [showPreloader, setShowPreloader] = useState(() => {
    return !sessionStorage.getItem("nf-loaded");
  });

  const handlePreloaderDone = () => {
    setShowPreloader(false);
    sessionStorage.setItem("nf-loaded", "1");
  };

  return (
    <>
      {/* Reset scroll position on every route change */}
      <ScrollToTop />

      {/* Custom cursor — desktop only */}
      <Cursor />

      {/* First-visit preloader */}
      {showPreloader && <Preloader onDone={handlePreloaderDone} />}

      {/* Global ambient background */}
      <div style={{
        position: "fixed", inset: 0, zIndex: -2,
        background: "var(--bg-base)",
        transition: "background 0.3s ease",
      }} />
      <Orbs />

      {/* Theme toggle + Nav */}
      <ThemeToggle />
      <NavBar />

      {/* Background meal processing toasts */}
      <MealProcessingToast />

      {/* Page content */}
      <main className="page-container">
        <AnimatedRoutes />
      </main>
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <SmoothScroll>
          <AppShell />
        </SmoothScroll>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
