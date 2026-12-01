import { lazy, Suspense, useEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ExpenseProvider, useExpenses } from "./context/ExpenseContext";
import { SyncProvider } from "./context/SyncContext";
import { getCycleRange } from "../../lib/dates";
import { filterByDateRange, sumAmount } from "../../lib/analytics";
import { formatAmount } from "../../lib/currencies";
import TopBar, { DesktopNav } from "./components/TopBar";
import BottomNav from "./components/BottomNav";
import IOSInstallHint from "./components/IOSInstallHint";
import Onboarding from "./onboarding/Onboarding";
import History from "./History";
import Settings from "./Settings";
import Sync from "./Sync";

const Analytics = lazy(() => import("./Analytics"));

// Main app chrome: a mobile phone-card below the lg breakpoint, a full-width
// desktop window (no card chrome — AppChrome supplies its own top nav) above it.
function Frame({ children }) {
  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-black lg:dark:bg-black">
      <div className="relative mx-auto flex h-screen max-w-md flex-col overflow-hidden bg-white pt-[env(safe-area-inset-top)] dark:bg-black sm:my-6 sm:h-[calc(100vh-3rem)] sm:rounded-[28px] sm:border sm:border-line sm:pt-0 sm:dark:border-line-dark lg:my-0 lg:h-screen lg:max-w-none lg:rounded-none lg:border-0">
        {children}
      </div>
    </div>
  );
}

// Onboarding: the same phone-card on mobile, a full-bleed two-column window on
// desktop (brand panel + step form) instead of a floating dialog.
function OnboardingFrame({ children }) {
  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-black">
      <div className="relative mx-auto flex h-screen max-w-md flex-col overflow-hidden bg-white pt-[env(safe-area-inset-top)] dark:bg-black sm:my-6 sm:h-[calc(100vh-3rem)] sm:rounded-[28px] sm:border sm:border-line sm:pt-0 sm:dark:border-line-dark lg:my-0 lg:h-screen lg:max-w-none lg:flex-row lg:rounded-none lg:border-0">
        {children}
      </div>
    </div>
  );
}

function TotalSpendBar() {
  const { expenses, settings } = useExpenses();
  const { start, end } = getCycleRange(settings.budgetStartDay || 1);
  const total = sumAmount(filterByDateRange(expenses, start, end));
  const hasBudget = Number(settings.budgetAmount) > 0;
  const budgetPct = hasBudget ? Math.min(100, Math.round((total / settings.budgetAmount) * 100)) : 0;
  const overBudget = hasBudget && total > settings.budgetAmount;

  return (
    <div className="absolute inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 border-t border-line bg-white/95 px-5 py-2.5 backdrop-blur dark:border-line-dark dark:bg-black/95 lg:hidden">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-medium text-ink-soft">This cycle</span>
        <span className="text-sm font-bold text-ink dark:text-white">
          {formatAmount(total, settings.currency, settings.locale)}
          {hasBudget && (
            <span className="ml-1 text-xs font-medium text-ink-soft">
              of {formatAmount(settings.budgetAmount, settings.currency, settings.locale)}
            </span>
          )}
        </span>
      </div>
      {hasBudget && (
        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-surface-muted dark:bg-key-dark">
          <div
            className={`h-full rounded-full ${overBudget ? "bg-red-500" : "bg-ink dark:bg-white"}`}
            style={{ width: `${budgetPct}%` }}
          />
        </div>
      )}
    </div>
  );
}

function AppChrome() {
  const location = useLocation();
  const showTotalBar = location.pathname === "/app";
  const scrollRef = useRef(null);

  // The scroll container is shared across routes (only its children swap), so
  // without this, switching tabs keeps whatever scroll offset the previous
  // page was left at — e.g. opening Analytics after scrolling partway down
  // the expense list lands already scrolled past its own header content.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <Frame>
      <TopBar />
      <DesktopNav />
      <IOSInstallHint />
      <div
        ref={scrollRef}
        className={`flex-1 overflow-y-auto ${
          showTotalBar ? "pb-[calc(10rem+env(safe-area-inset-bottom))]" : "pb-[calc(6rem+env(safe-area-inset-bottom))]"
        } lg:pb-10`}
      >
        <div className="lg:mx-auto lg:w-full lg:max-w-3xl lg:px-8 lg:py-6">
          <Routes>
            <Route index element={<History />} />
            <Route path="add" element={<History />} />
            <Route path="edit/:id" element={<History />} />
            <Route
              path="analytics"
              element={
                <Suspense fallback={null}>
                  <Analytics />
                </Suspense>
              }
            />
            <Route path="settings" element={<Settings />} />
            <Route path="sync" element={<Sync />} />
            <Route path="*" element={<Navigate to="." replace />} />
          </Routes>
        </div>
      </div>
      {showTotalBar && <TotalSpendBar />}
      <BottomNav />
    </Frame>
  );
}

function Shell() {
  const { settings } = useExpenses();
  const guard = (el) => (settings.onboarded ? el : <Navigate to="/app/onboarding" replace />);

  return (
    <Routes>
      <Route path="onboarding" element={<OnboardingFrame><Onboarding /></OnboardingFrame>} />
      <Route path="*" element={guard(<AppChrome />)} />
    </Routes>
  );
}

export default function ExpenseTrackerApp() {
  return (
    <ExpenseProvider>
      <SyncProvider>
        <Shell />
      </SyncProvider>
    </ExpenseProvider>
  );
}
