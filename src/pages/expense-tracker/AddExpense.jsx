import { useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Trash2, Undo2 } from "lucide-react";
import { useExpenses } from "./context/ExpenseContext";
import { todayISO, toISODate } from "../../lib/dates";
import { currencySymbol } from "../../lib/currencies";
import { chipTint } from "../../lib/categories";
import Keypad from "./components/Keypad";

function sanitizeAmount(prev, key) {
  if (key === "back") {
    const next = prev.slice(0, -1);
    return next === "" ? "0" : next;
  }
  if (key === ".") {
    if (prev.includes(".")) return prev;
    return `${prev}.`;
  }
  // digit
  const [, decimals] = prev.split(".");
  if (decimals && decimals.length >= 2) return prev;
  if (prev === "0") return key;
  return prev + key;
}

const YESTERDAY_ISO = toISODate(new Date(Date.now() - 86400000));

export default function AddExpense() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { categories, expenses, settings, addExpense, updateExpense, deleteExpense } = useExpenses();
  const dateInputRef = useRef(null);

  const editing = useMemo(() => expenses.find((e) => e.id === id), [expenses, id]);
  const isEdit = Boolean(editing);

  const [amountStr, setAmountStr] = useState(editing ? Math.abs(editing.amount).toString() : "0");
  const [categoryId, setCategoryId] = useState(editing?.categoryId || categories[0]?.id || "other");
  const [date, setDate] = useState(editing?.date || todayISO());
  const [note, setNote] = useState(editing?.note || "");
  const [isCredit, setIsCredit] = useState(editing ? editing.amount < 0 : false);

  const symbol = currencySymbol(settings.currency, settings.locale);
  const amount = Number(amountStr) || 0;
  const canSave = amount > 0 && categoryId;
  const isToday = date === todayISO();
  const isYesterday = date === YESTERDAY_ISO;

  function handleKey(key) {
    setAmountStr((prev) => sanitizeAmount(prev, key));
  }

  function handleSave() {
    if (!canSave) return;
    if (isEdit) {
      updateExpense(editing.id, {
        amount: isCredit ? -amount : amount,
        categoryId,
        date,
        note,
      });
    } else {
      addExpense({ amount, categoryId, date, note, isCredit });
    }
    navigate("/app");
  }

  function handleDelete() {
    if (!isEdit) return;
    deleteExpense(editing.id);
    navigate("/app");
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex items-center justify-between px-4 pt-4">
        <button
          onClick={() => navigate(-1)}
          className="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-black/5 dark:hover:bg-white/5"
        >
          <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={2} />
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsCredit((v) => !v)}
            title={isCredit ? "Marked as refund / credit" : "Mark as refund / credit"}
            className={`grid h-9 w-9 place-items-center rounded-full ${
              isCredit ? "bg-emerald-500/10 text-emerald-500" : "text-ink-soft hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            <Undo2 className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
          {isEdit && (
            <button
              type="button"
              onClick={handleDelete}
              className="grid h-9 w-9 place-items-center rounded-full text-red-500 hover:bg-red-500/10"
            >
              <Trash2 className="h-[18px] w-[18px]" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      <div className="px-6 pt-6 text-center">
        <p className="text-sm text-ink-soft">How much?</p>
        <p className="mt-1 text-5xl font-bold tracking-tight text-ink dark:text-white">
          {symbol}
          {amountStr}
        </p>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="What's this for?"
          className="mx-auto mt-3 w-full max-w-[220px] bg-transparent text-center text-sm text-ink-soft outline-none placeholder:text-ink-soft focus:text-ink dark:focus:text-white"
        />
      </div>

      <div className="mt-7 space-y-5 border-t border-line dark:border-line-dark px-5 pb-5 pt-5">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-soft">Category</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((c) => {
              const active = categoryId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoryId(c.id)}
                  className={`flex flex-shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                    active ? "" : "border-transparent bg-surface-muted dark:bg-key-dark text-ink-soft"
                  }`}
                  style={active ? chipTint(c.color) : undefined}
                >
                  <span>{c.emoji}</span>
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-soft">Date</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setDate(todayISO())}
              className={`flex-shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                isToday ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink" : "border-transparent bg-surface-muted dark:bg-key-dark text-ink-soft"
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setDate(YESTERDAY_ISO)}
              className={`flex-shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                isYesterday ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink" : "border-transparent bg-surface-muted dark:bg-key-dark text-ink-soft"
              }`}
            >
              Yesterday
            </button>
            <div className="relative flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  const el = dateInputRef.current;
                  if (!el) return;
                  if (typeof el.showPicker === "function") {
                    try {
                      el.showPicker();
                      return;
                    } catch {
                      // fall through to focus
                    }
                  }
                  el.focus();
                }}
                className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                  !isToday && !isYesterday ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink" : "border-transparent bg-surface-muted dark:bg-key-dark text-ink-soft"
                }`}
              >
                <Calendar className="h-4 w-4" strokeWidth={2} />
                {!isToday && !isYesterday ? date : "Pick date"}
              </button>
              <input
                ref={dateInputRef}
                type="date"
                value={date}
                max={todayISO()}
                onChange={(e) => setDate(e.target.value)}
                tabIndex={-1}
                className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1" />

      <Keypad onKey={handleKey} />

      <div className="px-5 pb-6 pt-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={!canSave}
          className="w-full rounded-2xl bg-ink py-4 text-base font-semibold text-white disabled:opacity-30 dark:bg-white dark:text-ink"
        >
          {isEdit ? "Save changes" : "Save"}
        </button>
      </div>
    </div>
  );
}
