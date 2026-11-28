import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useExpenses } from "./context/ExpenseContext";
import { formatMonthLabel } from "../../lib/dates";
import { groupByCategory, groupByMonth, lastNMonthKeys, sumAmount, sumSpendOnly } from "../../lib/analytics";
import { formatAmount } from "../../lib/currencies";
import ExpenseRow from "./components/ExpenseRow";

function monthKeyOf(date) {
  return date.slice(0, 7);
}

function CategoryBarRow({ row, total, currency, locale }) {
  const pct = total > 0 ? Math.round((row.total / total) * 100) : 0;
  return (
    <div className="py-2.5">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="min-w-0 flex-1 truncate font-medium text-ink dark:text-white">
          {row.category?.emoji} {row.category?.name || "Other"}
        </span>
        <span className="flex-shrink-0 font-semibold text-ink dark:text-white">
          {formatAmount(row.total, currency, locale)}
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white dark:bg-black/40">
          <div
            className="h-full rounded-full"
            style={{ width: `${pct}%`, backgroundColor: row.category?.color || "#94a3b8" }}
          />
        </div>
        <span className="w-8 flex-shrink-0 text-right text-xs text-ink-soft">{pct}%</span>
      </div>
    </div>
  );
}

export default function Analytics() {
  const { expenses, categories, categoryById, settings } = useExpenses();
  const [tab, setTab] = useState("month");
  const [selectedMonth, setSelectedMonth] = useState(() => monthKeyOf(new Date().toISOString()));
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  const monthExpenses = useMemo(
    () => expenses.filter((e) => monthKeyOf(e.date) === selectedMonth),
    [expenses, selectedMonth]
  );

  const monthKeys = useMemo(() => lastNMonthKeys(12), []);
  const monthTotals = useMemo(() => groupByMonth(expenses, monthKeys), [expenses, monthKeys]);
  const yearChartData = monthKeys.map((key) => ({
    key,
    label: formatMonthLabel(key).split(" ")[0],
    total: monthTotals.get(key) || 0,
    isSelected: key === selectedMonth,
  }));

  const yearExpenses = useMemo(() => {
    const keySet = new Set(monthKeys);
    return expenses.filter((e) => keySet.has(monthKeyOf(e.date)));
  }, [expenses, monthKeys]);
  const yearSpendTotal = useMemo(() => sumSpendOnly(yearExpenses), [yearExpenses]);
  const yearCategoryBreakdown = useMemo(() => {
    const totals = groupByCategory(yearExpenses);
    return [...totals.entries()]
      .map(([id, total]) => ({ id, total, category: categoryById(id) }))
      .sort((a, b) => b.total - a.total);
  }, [yearExpenses, categoryById]);

  const categoryTotals = useMemo(() => groupByCategory(monthExpenses), [monthExpenses]);
  const categoryBreakdown = [...categoryTotals.entries()]
    .map(([id, total]) => ({ id, total, category: categoryById(id) }))
    .sort((a, b) => b.total - a.total);
  const spendTotal = sumSpendOnly(monthExpenses);
  const netTotal = sumAmount(monthExpenses);

  const daysSoFar = new Date().getMonth() + 1 === Number(selectedMonth.split("-")[1]) &&
    new Date().getFullYear() === Number(selectedMonth.split("-")[0])
    ? new Date().getDate()
    : new Date(Number(selectedMonth.split("-")[0]), Number(selectedMonth.split("-")[1]), 0).getDate();
  const daysInMonth = new Date(Number(selectedMonth.split("-")[0]), Number(selectedMonth.split("-")[1]), 0).getDate();
  const dailyAvg = spendTotal / Math.max(1, daysSoFar);
  const projected = dailyAvg * daysInMonth;

  const pieData = categoryBreakdown.map((row) => ({
    name: row.category?.name || "Other",
    value: row.total,
    color: row.category?.color || "#94a3b8",
  }));

  function shiftMonth(delta) {
    const [y, m] = selectedMonth.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    setSelectedCategoryId(null);
  }

  const selectedCategoryExpenses = selectedCategoryId
    ? monthExpenses.filter((e) => (e.categoryId || "other") === selectedCategoryId)
    : [];

  return (
    <div className="space-y-5 px-5 py-5">
      <div className="flex gap-1 rounded-full bg-surface-muted dark:bg-key-dark p-1">
        {["month", "year"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-full py-2 text-sm font-semibold capitalize transition-colors ${
              tab === t ? "bg-white dark:bg-card-dark text-ink dark:text-white" : "text-ink-soft"
            }`}
          >
            {t === "month" ? "This month" : "This year"}
          </button>
        ))}
      </div>

      {tab === "month" && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <button onClick={() => shiftMonth(-1)} className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-black/5 dark:hover:bg-white/10">
              <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={2} />
            </button>
            <p className="text-sm font-semibold text-ink dark:text-white">{formatMonthLabel(selectedMonth)}</p>
            <button onClick={() => shiftMonth(1)} className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-black/5 dark:hover:bg-white/10">
              <ChevronRight className="h-[18px] w-[18px]" strokeWidth={2} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-surface-muted dark:bg-key-dark p-4 text-center">
            <div>
              <p className="text-[11px] text-ink-soft">Spent</p>
              <p className="text-sm font-bold text-ink dark:text-white">
                {formatAmount(netTotal, settings.currency, settings.locale)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-ink-soft">Daily avg</p>
              <p className="text-sm font-bold text-ink dark:text-white">
                {formatAmount(dailyAvg, settings.currency, settings.locale)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-ink-soft">Projected</p>
              <p className="text-sm font-bold text-ink dark:text-white">
                {formatAmount(projected, settings.currency, settings.locale)}
              </p>
            </div>
          </div>

          {!selectedCategoryId ? (
            <>
              {pieData.length > 0 ? (
                <div className="rounded-2xl bg-surface-muted dark:bg-key-dark p-4">
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius="55%"
                          outerRadius="90%"
                          paddingAngle={2}
                        >
                          {pieData.map((entry, i) => (
                            <Cell key={i} fill={entry.color} stroke="none" />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => formatAmount(value, settings.currency, settings.locale)}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="mt-3 space-y-1">
                    {categoryBreakdown.map((row) => {
                      const pct = spendTotal > 0 ? Math.round((row.total / spendTotal) * 100) : 0;
                      return (
                        <button
                          key={row.id}
                          onClick={() => setSelectedCategoryId(row.id)}
                          className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left hover:bg-white/60 dark:hover:bg-white/5"
                        >
                          <span
                            className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                            style={{ backgroundColor: row.category?.color || "#94a3b8" }}
                          />
                          <span className="flex-1 truncate text-sm text-ink dark:text-white">
                            {row.category?.emoji} {row.category?.name || "Other"}
                          </span>
                          <span className="text-xs text-ink-soft">{pct}%</span>
                          <span className="text-sm font-semibold text-ink dark:text-white">
                            {formatAmount(row.total, settings.currency, settings.locale)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-line dark:border-line-dark p-8 text-center">
                  <p className="text-sm text-ink-soft">No expenses logged this month.</p>
                </div>
              )}
            </>
          ) : (
            <div>
              <button
                onClick={() => setSelectedCategoryId(null)}
                className="mb-3 inline-flex items-center gap-1 text-xs font-semibold text-ink-soft"
              >
                <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2} /> All categories
              </button>
              <p className="mb-2 text-sm font-semibold text-ink dark:text-white">
                {categoryById(selectedCategoryId)?.emoji} {categoryById(selectedCategoryId)?.name}
              </p>
              <div className="space-y-0.5">
                {selectedCategoryExpenses.map((e) => (
                  <ExpenseRow key={e.id} expense={e} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "year" && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-surface-muted dark:bg-key-dark p-4 text-center">
            <p className="text-[11px] text-ink-soft">Spent in the last 12 months</p>
            <p className="mt-1 text-2xl font-bold text-ink dark:text-white">
              {formatAmount(yearSpendTotal, settings.currency, settings.locale)}
            </p>
          </div>

          <div className="rounded-2xl bg-surface-muted dark:bg-key-dark p-4">
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearChartData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                    tick={{ fontSize: 10 }}
                    className="text-ink-soft"
                    dy={6}
                  />
                  <Tooltip
                    cursor={{ fill: "currentColor", opacity: 0.06, className: "text-ink dark:text-white" }}
                    contentStyle={{ fontSize: 12 }}
                    formatter={(value) => formatAmount(value, settings.currency, settings.locale)}
                    labelFormatter={(_, payload) => payload?.[0]?.payload ? formatMonthLabel(payload[0].payload.key) : ""}
                  />
                  <Bar
                    dataKey="total"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={18}
                    onClick={(data) => {
                      setSelectedMonth(data.key);
                      setSelectedCategoryId(null);
                      setTab("month");
                    }}
                    cursor="pointer"
                  >
                    {yearChartData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill="currentColor"
                        className="text-ink dark:text-white"
                        opacity={entry.isSelected ? 1 : 0.25}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <p className="-mt-3 text-center text-xs text-ink-soft">Tap a bar to see that month's breakdown.</p>

          {yearCategoryBreakdown.length > 0 && (
            <div className="rounded-2xl bg-surface-muted dark:bg-key-dark p-4">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-soft">By category</p>
              <div className="divide-y divide-line dark:divide-line-dark">
                {yearCategoryBreakdown.map((row) => (
                  <CategoryBarRow
                    key={row.id}
                    row={row}
                    total={yearSpendTotal}
                    currency={settings.currency}
                    locale={settings.locale}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {categories.length === 0 && (
        <p className="text-center text-xs text-ink-soft">Add categories in Settings to see a breakdown.</p>
      )}
    </div>
  );
}
