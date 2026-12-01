import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Search } from "lucide-react";
import { useExpenses } from "./context/ExpenseContext";
import { formatDateLabel, getCycleRange, getWeekRange, monthKey, todayISO } from "../../lib/dates";
import { filterByDateRange, sumAmount } from "../../lib/analytics";
import { formatAmount } from "../../lib/currencies";
import ExpenseRow from "./components/ExpenseRow";
import AddExpense from "./AddExpense";

const RANGES = [
  { id: "today", label: "Today" },
  { id: "week", label: "This Week" },
  { id: "month", label: "This Month" },
  { id: "all", label: "All" },
];

export default function History() {
  const { expenses, settings } = useExpenses();
  const location = useLocation();
  const [range, setRange] = useState("all");
  const [query, setQuery] = useState("");

  const formMode = location.pathname === "/app/add" || location.pathname.startsWith("/app/edit/");

  const { start: cycleStart, end: cycleEnd } = getCycleRange(settings.budgetStartDay || 1);
  const cycleTotal = sumAmount(filterByDateRange(expenses, cycleStart, cycleEnd));
  const hasBudget = Number(settings.budgetAmount) > 0;
  const budgetPct = hasBudget ? Math.min(100, Math.round((cycleTotal / settings.budgetAmount) * 100)) : 0;
  const overBudget = hasBudget && cycleTotal > settings.budgetAmount;

  const filtered = useMemo(() => {
    const today = todayISO();
    const weekStart = getWeekRange().start;
    const thisMonthKey = monthKey(today);
    return expenses.filter((e) => {
      if (range === "today" && e.date !== today) return false;
      if (range === "week" && (e.date < weekStart || e.date > today)) return false;
      if (range === "month" && monthKey(e.date) !== thisMonthKey) return false;
      if (query.trim() && !e.note.toLowerCase().includes(query.trim().toLowerCase())) return false;
      return true;
    });
  }, [expenses, range, query]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const e of filtered) {
      if (!map.has(e.date)) map.set(e.date, []);
      map.get(e.date).push(e);
    }
    return [...map.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [filtered]);

  return (
    <div className="space-y-6 px-5 py-5 lg:px-0">
      {formMode && (
        <div className="fixed inset-0 z-20 flex flex-col bg-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] dark:bg-black lg:static lg:z-auto lg:mb-2 lg:flex-none lg:rounded-2xl lg:border lg:border-line lg:p-0 lg:shadow-sm lg:dark:border-line-dark">
          <AddExpense />
        </div>
      )}

      <div className={formMode ? "hidden" : "space-y-6"}>
        <div className="hidden rounded-2xl border border-line bg-surface-muted/60 p-5 dark:border-line-dark dark:bg-key-dark/40 lg:block">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-ink-soft">This cycle</p>
              <p className="mt-1 text-2xl font-bold text-ink dark:text-white">
                {formatAmount(cycleTotal, settings.currency, settings.locale)}
              </p>
            </div>
            {hasBudget && (
              <div className="text-right">
                <p className="text-xs font-medium text-ink-soft">Budget</p>
                <p className="mt-1 text-sm font-semibold text-ink dark:text-white">
                  {formatAmount(settings.budgetAmount, settings.currency, settings.locale)}
                </p>
              </div>
            )}
          </div>
          {hasBudget && (
            <>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white dark:bg-black/30">
                <div
                  className={`h-full rounded-full ${overBudget ? "bg-red-500" : "bg-ink dark:bg-white"}`}
                  style={{ width: `${budgetPct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-ink-soft">
                {overBudget
                  ? `${formatAmount(cycleTotal - settings.budgetAmount, settings.currency, settings.locale)} over budget`
                  : `${formatAmount(settings.budgetAmount - cycleTotal, settings.currency, settings.locale)} left this cycle`}
              </p>
            </>
          )}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" strokeWidth={2} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes"
            className="w-full rounded-xl bg-surface-muted dark:bg-key-dark py-2.5 pl-10 pr-4 text-sm text-ink dark:text-white outline-none placeholder:text-ink-soft"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {RANGES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className={`flex-shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                range === r.id ? "bg-ink text-white dark:bg-white dark:text-ink" : "bg-surface-muted dark:bg-key-dark text-ink-soft"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {groups.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-ink-soft">
              {expenses.length === 0 ? "No expenses yet. Tap + to log your first one." : "No expenses match."}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {groups.map(([date, items]) => {
              const dayTotal = items.reduce((t, e) => t + e.amount, 0);
              return (
                <div key={date}>
                  <div className="mb-1 flex items-center justify-between px-0.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">{formatDateLabel(date)}</p>
                    <p className="text-xs font-semibold text-ink-soft">
                      {formatAmount(dayTotal, settings.currency, settings.locale)}
                    </p>
                  </div>
                  <div className="divide-y divide-line dark:divide-line-dark">
                    {items.map((e) => (
                      <ExpenseRow key={e.id} expense={e} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
